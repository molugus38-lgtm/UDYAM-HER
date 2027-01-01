import test from 'node:test'
import assert from 'node:assert/strict'
import { buildFeasibility, feasibilityInputsFromIdea } from '../shared/feasibility.js'
import { generateAiGuidance, resolveAiConfig } from '../server/aiGuidance.js'
import { buildFeasibilityReportHtml } from '../src/feasibilityReport.js'

const input = feasibilityInputsFromIdea({
  name: 'Test Millet Kitchen',
  category: 'Food & D2C',
  city: 'Pune',
  startingCapital: 180000,
  monthlyFixedCosts: 28000,
  averageOrderValue: 500,
  unitCost: 180,
  monthlyOrders: 200,
})

const config = {
  AI_PROVIDER: 'openai-compatible',
  AI_API_KEY: 'test-only-key',
  AI_BASE_URL: 'https://provider.example/v1',
  AI_MODEL: 'test-model',
}

function providerResponse(content, status = 200) {
  return new Response(JSON.stringify({
    choices: [{ message: { content: typeof content === 'string' ? content : JSON.stringify(content) } }],
  }), { status, headers: { 'Content-Type': 'application/json' } })
}

test('OpenAI-compatible guidance changes narrative only and preserves backend arithmetic', async () => {
  const result = buildFeasibility(input)
  const deterministicRisk = result.analysis.risks[0]
  const deterministicSuggestion = result.analysis.costSuggestions[0]
  let request
  const analysis = await generateAiGuidance(result, {
    env: config,
    fetchImpl: async (url, options) => {
      request = { url, options }
      return providerResponse({
        summary: 'Provider-written financial overview.',
        risks: [{
          id: deterministicRisk.id,
          title: 'Provider-written risk title',
          message: 'Provider-written risk explanation.',
          severity: 'low',
          monthlySavings: 999999,
        }],
        costSuggestions: [{
          id: deterministicSuggestion.id,
          title: 'Provider-written cost title',
          description: 'Provider-written cost explanation.',
          annualSavings: 999999,
        }],
        initialInvestment: 1,
      })
    },
  })

  assert.equal(request.url, 'https://provider.example/v1/chat/completions')
  assert.equal(request.options.headers.Authorization, 'Bearer test-only-key')
  assert.equal(JSON.parse(request.options.body).model, 'test-model')
  assert.equal(analysis.guidance.source, 'ai')
  assert.equal(analysis.guidance.status, 'generated')
  assert.equal(analysis.guidance.model, 'test-model')
  assert.equal(analysis.summary, 'Provider-written financial overview.')
  assert.equal(analysis.risks[0].title, 'Provider-written risk title')
  assert.equal(analysis.risks[0].severity, deterministicRisk.severity)
  assert.equal(analysis.costSuggestions[0].title, 'Provider-written cost title')
  assert.equal(analysis.costSuggestions[0].monthlySavings, deterministicSuggestion.monthlySavings)
  assert.equal(analysis.costSuggestions[0].annualSavings, deterministicSuggestion.annualSavings)
  assert.equal(result.initialInvestment, 180000)
  assert.equal(result.monthly.profitLoss, 36000)
  assert.ok(!JSON.stringify(analysis).includes('test-only-key'))
  const report = buildFeasibilityReportHtml({ ...result, analysis })
  assert.ok(report.includes('Provider-written financial overview.'))
  assert.ok(report.includes('AI-generated narrative'))
})

test('missing provider configuration returns a visible deterministic fallback without a request', async () => {
  const result = buildFeasibility(input)
  let called = false
  const analysis = await generateAiGuidance(result, {
    env: {},
    fetchImpl: async () => { called = true; throw new Error('should not be called') },
  })
  assert.equal(called, false)
  assert.equal(analysis.guidance.source, 'deterministic-fallback')
  assert.equal(analysis.guidance.status, 'not_configured')
  assert.match(analysis.guidance.message, /not configured/i)
  assert.equal(analysis.summary, result.analysis.summary)
  assert.equal(analysis.costSuggestions[0].monthlySavings, result.analysis.costSuggestions[0].monthlySavings)
})

test('ordinary previews do not call the provider', async () => {
  const result = buildFeasibility(input)
  let called = false
  const analysis = await generateAiGuidance(result, {
    env: config,
    requestGuidance: false,
    fetchImpl: async () => { called = true; throw new Error('should not be called') },
  })
  assert.equal(called, false)
  assert.equal(analysis.guidance.status, 'not_requested')
  assert.equal(analysis.guidance.source, 'deterministic-fallback')
})

test('provider HTTP failures preserve the complete deterministic analysis', async () => {
  const result = buildFeasibility(input)
  const analysis = await generateAiGuidance(result, {
    env: config,
    fetchImpl: async () => providerResponse({ error: 'unavailable' }, 503),
  })
  assert.equal(analysis.guidance.source, 'deterministic-fallback')
  assert.equal(analysis.guidance.status, 'provider_error')
  assert.deepEqual(analysis.risks, result.analysis.risks)
  assert.deepEqual(analysis.costSuggestions, result.analysis.costSuggestions)
  assert.equal(analysis.summary, result.analysis.summary)
})

test('provider narrative cannot introduce financial numbers', async () => {
  const result = buildFeasibility(input)
  const suggestion = result.analysis.costSuggestions[0]
  const analysis = await generateAiGuidance(result, {
    env: config,
    fetchImpl: async () => providerResponse({
      summary: 'The provider incorrectly claims a saving of ₹1,400.',
      risks: [],
      costSuggestions: [{ id: suggestion.id, title: 'Qualitative cost review', description: 'Review recurring overhead.' }],
    }),
  })
  assert.equal(analysis.guidance.status, 'invalid_response')
  assert.equal(analysis.summary, result.analysis.summary)
  assert.equal(analysis.costSuggestions[0].monthlySavings, suggestion.monthlySavings)
})

test('invalid provider output falls back instead of exposing malformed guidance', async () => {
  const result = buildFeasibility(input)
  const analysis = await generateAiGuidance(result, {
    env: config,
    fetchImpl: async () => providerResponse('not valid JSON'),
  })
  assert.equal(analysis.guidance.source, 'deterministic-fallback')
  assert.equal(analysis.guidance.status, 'invalid_response')
  assert.equal(analysis.summary, result.analysis.summary)
  assert.equal(resolveAiConfig({ AI_API_KEY: 'x', AI_MODEL: 'y' }).configured, true)
  assert.equal(resolveAiConfig({ AI_PROVIDER: 'unsupported' }).configured, false)
})
