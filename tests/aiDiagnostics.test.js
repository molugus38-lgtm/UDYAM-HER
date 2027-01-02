import test from 'node:test'
import assert from 'node:assert/strict'
import { requestAiCompletion, resolveAiConfig } from '../server/aiGuidance.js'
import { generateValidationChat } from '../server/validationChat.js'

const secret = 'sk-test-secret-123456'
const env = {
  AI_PROVIDER: 'openai-compatible',
  AI_API_KEY: secret,
  AI_BASE_URL: 'https://provider.example/v1',
  AI_MODEL: 'test-model',
}

function captureLogger() {
  const lines = []
  return {
    lines,
    logger: {
      log: (line) => lines.push(line),
      error: (line) => lines.push(line),
    },
  }
}

const messages = [{ role: 'user', content: 'private prompt' }]

test('provider diagnostics redact secrets and report HTTP and parsing details', async () => {
  const { lines, logger } = captureLogger()
  let requestBody
  const result = await generateValidationChat('What is my profit?', { score: 86 }, {
    env,
    logger,
    fetchImpl: async (url, options) => {
      requestBody = JSON.parse(options.body)
      return new Response(JSON.stringify({
        error: {
          message: `Invalid API key ${secret}; authorization=Bearer ${secret}; https://example.com/?key=${secret}`,
          code: 'invalid_api_key',
        },
      }), { status: 401, headers: { 'Content-Type': 'application/json' } })
    },
  })

  assert.equal(result.source, 'deterministic-fallback')
  assert.equal(result.status, 'provider_error')
  assert.equal(result.diagnostic.httpStatus, 401)
  assert.equal(result.diagnostic.errorCode, 'invalid_api_key')
  assert.ok(!JSON.stringify(result.diagnostic).includes(secret))
  const output = lines.join('\n')
  assert.ok(!output.includes(secret))
  assert.ok(!output.includes('What is my profit?'))
  assert.ok(!JSON.stringify(result).includes(secret))
  assert.ok(output.includes('"AI_API_KEY_configured":true'))
  assert.ok(output.includes('"provider":"openai-compatible"'))
  assert.ok(output.includes('"model":"test-model"'))
  assert.ok(output.includes('"status":401'))
  assert.ok(output.includes('"responseParsed":true'))
  assert.ok(output.includes('"errorCode":"invalid_api_key"'))
  assert.ok(output.includes('[redacted]'))
  assert.equal(requestBody.model, 'test-model')
  assert.ok(output.includes('"payloadValid":true'))
  assert.ok(output.includes('"messageCount":2'))
})

test('provider diagnostics report invalid JSON without exposing the body', async () => {
  const { lines, logger } = captureLogger()
  const result = await requestAiCompletion({
    config: resolveAiConfig(env), env, logger, messages,
    fetchImpl: async () => new Response('private non-JSON body', { status: 200 }),
  })
  assert.equal(result.error, 'invalid_response')
  const output = lines.join('\n')
  assert.ok(!output.includes('private non-JSON body'))
  assert.ok(output.includes('"status":200'))
  assert.ok(output.includes('"responseParsed":false'))
  assert.ok(output.includes('"errorCode":"invalid_json"'))
})

test('provider diagnostics redact network errors and report missing HTTP status', async () => {
  const { lines, logger } = captureLogger()
  const result = await requestAiCompletion({
    config: resolveAiConfig(env), env, logger, messages,
    fetchImpl: async () => { throw new Error(`socket failed for ${secret}`) },
  })
  assert.equal(result.error, 'provider_error')
  const output = lines.join('\n')
  assert.ok(!output.includes(secret))
  assert.ok(output.includes('"status":null'))
  assert.ok(output.includes('"responseParsed":false'))
  assert.ok(output.includes('[redacted]'))
})

test('provider diagnostics report an error embedded in a 2xx response', async () => {
  const { lines, logger } = captureLogger()
  const result = await requestAiCompletion({
    config: resolveAiConfig(env), env, logger, messages,
    fetchImpl: async () => new Response(JSON.stringify({
      error: { message: `Provider rejected ${secret}`, code: 'bad_request' },
    }), { status: 200, headers: { 'Content-Type': 'application/json' } }),
  })
  assert.equal(result.error, 'provider_error')
  const output = lines.join('\n')
  assert.ok(!output.includes(secret))
  assert.ok(output.includes('"status":200'))
  assert.ok(output.includes('"responseParsed":true'))
  assert.ok(output.includes('"errorCode":"bad_request"'))
  assert.ok(output.includes('[redacted]'))
})

test('provider diagnostics reject a success payload without choices', async () => {
  const { lines, logger } = captureLogger()
  const result = await requestAiCompletion({
    config: resolveAiConfig(env), env, logger, messages,
    fetchImpl: async () => new Response(JSON.stringify({ unexpected: true }), { status: 200 }),
  })
  assert.equal(result.error, 'invalid_response')
  const output = lines.join('\n')
  assert.ok(output.includes('"responseParsed":true'))
  assert.ok(output.includes('"errorCode":"invalid_payload_shape"'))
})

test('provider diagnostics reject malformed payloads before transport', async () => {
  const { lines, logger } = captureLogger()
  let called = false
  const result = await requestAiCompletion({
    config: resolveAiConfig(env), env, logger,
    messages: [{ role: 'user', content: 1n }],
    fetchImpl: async () => { called = true },
  })
  assert.equal(result.error, 'provider_error')
  assert.equal(called, false)
  const output = lines.join('\n')
  assert.ok(output.includes('"payloadValid":false'))
  assert.ok(output.includes('"errorCode":"invalid_payload"'))
  assert.ok(!output.includes('private'))
})

test('provider base URLs reject credentials and fragments but safely handle query strings', async () => {
  assert.equal(resolveAiConfig({ ...env, AI_BASE_URL: 'https://user:password@provider.example/v1' }).reason, 'invalid_base_url')
  assert.equal(resolveAiConfig({ ...env, AI_BASE_URL: 'https://provider.example/v1#secret' }).reason, 'invalid_base_url')

  const { lines, logger } = captureLogger()
  let requestedUrl
  const result = await requestAiCompletion({
    config: resolveAiConfig({ ...env, AI_BASE_URL: `https://provider.example/v1?api_key=${secret}` }),
    env, logger, messages,
    fetchImpl: async (url) => {
      requestedUrl = url
      return new Response(JSON.stringify({ choices: [{ message: { content: 'ok' } }] }), { status: 200 })
    },
  })
  assert.equal(result.error, undefined)
  assert.equal(requestedUrl, `https://provider.example/v1/chat/completions?api_key=${secret}`)
  assert.ok(!lines.join('\n').includes(secret))
  assert.ok(lines.join('\n').includes('https://provider.example/v1/chat/completions'))
})

test('provider diagnostics expose sanitized quota failure metadata', async () => {
  const { lines, logger } = captureLogger()
  const result = await requestAiCompletion({
    config: resolveAiConfig(env), env, logger, messages,
    fetchImpl: async () => new Response(JSON.stringify({
      error: {
        message: 'You have no credits remaining. Add credits to continue.',
        type: 'insufficient_quota', code: 'credit_balance_exhausted',
      },
    }), { status: 429, headers: { 'Content-Type': 'application/json' } }),
  })

  assert.equal(result.error, 'provider_error')
  assert.equal(result.diagnostic.httpStatus, 429)
  assert.equal(result.diagnostic.errorCode, 'credit_balance_exhausted')
  assert.match(result.diagnostic.errorMessage, /no credits remaining/)
  assert.ok(!lines.join('\n').includes(secret))
  assert.ok(!JSON.stringify(result).includes(secret))
})

test('provider diagnostics redact escaped secrets and sensitive endpoint paths', async () => {
  const { lines, logger } = captureLogger()
  const quotedSecret = 'sk-test-"quoted"-123456'
  const escapedSecret = JSON.stringify(quotedSecret).slice(1, -1)
  const config = resolveAiConfig({
    ...env,
    AI_API_KEY: quotedSecret,
    AI_BASE_URL: `https://provider.example/v1/${quotedSecret}`,
  })
  const result = await requestAiCompletion({
    config, env: { ...env, AI_API_KEY: quotedSecret }, logger, messages,
    fetchImpl: async () => new Response(JSON.stringify({
      error: { message: `Provider rejected ${escapedSecret}`, code: 'bad_request' },
    }), { status: 401 }),
  })

  assert.equal(result.error, 'provider_error')
  const output = lines.join('\n')
  assert.ok(!output.includes(quotedSecret))
  assert.ok(!output.includes(escapedSecret))
  assert.ok(!output.includes(encodeURIComponent(quotedSecret)))
  assert.ok(!output.includes('quoted'))
  assert.ok(output.includes('[redacted]'))
})
