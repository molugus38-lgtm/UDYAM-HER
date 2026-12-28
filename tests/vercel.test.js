import test from 'node:test'
import assert from 'node:assert/strict'
import { createServer } from 'node:http'
import handler from '../server/vercel-proxy.js'
import vercelHandler from '../api/index.js'

function mockResponse() {
  return {
    statusCode: 200,
    headers: {},
    body: undefined,
    status(code) { this.statusCode = code; return this },
    setHeader(name, value) { this.headers[name.toLowerCase()] = value },
    json(payload) { this.headers['content-type'] = 'application/json'; this.body = JSON.stringify(payload); return this },
    send(payload) { this.body = payload; return this },
    end(payload) { this.body = payload; return this },
  }
}

function restoreEnvironment(key, value) {
  if (value === undefined) delete process.env[key]
  else process.env[key] = value
}

test('Vercel proxy forwards API requests and session cookies', async (t) => {
  const server = createServer((req, res) => {
    let raw = ''
    req.on('data', (chunk) => { raw += chunk })
    req.on('end', () => {
      res.setHeader('content-type', 'application/json')
      res.setHeader('set-cookie', 'udyam_session=abc; HttpOnly; Path=/')
      res.end(JSON.stringify({
        url: req.url,
        method: req.method,
        cookie: req.headers.cookie,
        body: raw ? JSON.parse(raw) : null,
      }))
    })
  })
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))
  t.after(() => new Promise((resolve) => server.close(resolve)))
  const previousTarget = process.env.API_PROXY_TARGET
  process.env.API_PROXY_TARGET = `http://127.0.0.1:${server.address().port}`
  t.after(() => restoreEnvironment('API_PROXY_TARGET', previousTarget))

  const res = mockResponse()
  await handler({
    method: 'POST',
    url: '/api/example?source=vercel',
    headers: { 'content-type': 'application/json', cookie: 'session=abc' },
    body: { hello: 'world' },
  }, res)

  assert.equal(res.statusCode, 200)
  const payload = JSON.parse(res.body.toString())
  assert.equal(payload.url, '/api/example?source=vercel')
  assert.equal(payload.method, 'POST')
  assert.equal(payload.cookie, 'session=abc')
  assert.deepEqual(payload.body, { hello: 'world' })
  assert.match(res.headers['content-type'], /application\/json/)
  assert.match(res.headers['set-cookie'][0], /udyam_session=abc/)
})

test('Vercel proxy returns a clear error when the backend is not configured', async (t) => {
  const previousTarget = process.env.API_PROXY_TARGET
  delete process.env.API_PROXY_TARGET
  t.after(() => restoreEnvironment('API_PROXY_TARGET', previousTarget))
  const res = mockResponse()
  await handler({ method: 'GET', url: '/api/health', headers: {} }, res)
  assert.equal(res.statusCode, 503)
  assert.match(res.body, /API_PROXY_TARGET/)
})

test('Vercel Express handler serves health and nested API routes', async (t) => {
  const previousPath = process.env.DATABASE_PATH
  const previousEnvironment = process.env.NODE_ENV
  process.env.DATABASE_PATH = ':memory:'
  process.env.NODE_ENV = 'test'
  t.after(() => {
    restoreEnvironment('DATABASE_PATH', previousPath)
    restoreEnvironment('NODE_ENV', previousEnvironment)
  })

  const server = createServer(vercelHandler)
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))
  t.after(() => new Promise((resolve) => server.close(resolve)))
  const origin = `http://127.0.0.1:${server.address().port}`

  const health = await fetch(`${origin}/api/health`)
  assert.equal(health.status, 200)
  assert.equal((await health.json()).database, 'connected')

  const nested = await fetch(`${origin}/api/not-a-route`)
  assert.equal(nested.status, 404)
  assert.match(nested.headers.get('content-type'), /application\/json/)
  assert.deepEqual(await nested.json(), { message: 'API route not found.' })
})
