import test from 'node:test'
import assert from 'node:assert/strict'
import request from 'supertest'
import { createApp } from '../server/app.js'
import { createDatabase } from '../server/db.js'
import { generateValidationChat } from '../server/validationChat.js'
import { COLLABORATORS, CONNECTIONS, DEFAULT_LAUNCH_PLAN, OPPORTUNITIES, progressFor } from '../shared/growth.js'

function setup(t) {
  const db = createDatabase(':memory:')
  const app = createApp({ db, staticDir: null, production: false, aiEnv: {} })
  t.after(() => db.close())
  return { app, db, agent: request.agent(app) }
}

const providerConfig = {
  AI_PROVIDER: 'openai-compatible', AI_API_KEY: 'test-only-key',
  AI_BASE_URL: 'https://provider.example/v1', AI_MODEL: 'test-model',
}

function providerResponse(content, status = 200) {
  return new Response(JSON.stringify({ choices: [{ message: { content } }] }), {
    status, headers: { 'Content-Type': 'application/json' },
  })
}

test('growth directories are explicitly unverified demos with integration-ready shapes', () => {
  for (const record of [...CONNECTIONS, ...COLLABORATORS, ...OPPORTUNITIES]) {
    assert.equal(record.verificationStatus, 'unverified-demo')
    assert.equal(record.integrationReady, true)
    assert.equal(record.contact, null)
    assert.ok(record.name || record.title)
  }
  assert.ok(CONNECTIONS.some((record) => record.category === 'government'))
  assert.ok(CONNECTIONS.some((record) => record.category === 'partners'))
  assert.ok(CONNECTIONS.some((record) => record.category === 'suppliers'))
  assert.ok(CONNECTIONS.some((record) => record.category === 'contacts'))
  assert.ok(COLLABORATORS.some((record) => record.kind === 'influencer'))
  assert.ok(COLLABORATORS.some((record) => record.kind === 'brand'))
  assert.ok(OPPORTUNITIES.every((record) => record.skills.length > 0))
  assert.equal(progressFor(DEFAULT_LAUNCH_PLAN).totalTasks, 5)
  assert.equal(progressFor({ tasks: [{ completed: true }], milestones: [] }).progress, 100)
  assert.equal(progressFor({ tasks: [{ completed: true }], milestones: [{ completed: false }] }).progress, 50)
  assert.equal(progressFor({ tasks: [], milestones: [{ completed: true }] }).milestoneProgress, 100)
})

test('Launch Tracker persists per guest and rejects malformed plans', async (t) => {
  const { agent, app } = setup(t)
  const other = request.agent(app)
  const initial = await agent.get('/api/launch-tracker')
  assert.equal(initial.status, 200)
  assert.equal(initial.body.persisted, false)
  const plan = { ...initial.body.plan, title: 'My verified launch', tasks: [{ id: 'task-1', title: 'Call customers', completed: true }], milestones: [] }
  const saved = await agent.put('/api/launch-tracker').send({ plan })
  assert.equal(saved.status, 200)
  assert.equal(saved.body.progress.progress, 100)
  const loaded = await agent.get('/api/launch-tracker')
  assert.equal(loaded.body.plan.title, 'My verified launch')
  assert.equal(loaded.body.plan.tasks[0].completed, true)
  const otherLoaded = await other.get('/api/launch-tracker')
  assert.equal(otherLoaded.body.plan.title, 'My launch plan')
  assert.equal(otherLoaded.body.persisted, false)
  const invalid = await agent.put('/api/launch-tracker').send({ plan: { title: '', tasks: [], milestones: [] } })
  assert.equal(invalid.status, 400)
})

test('Launch Tracker guest plans become account-owned without leaking to another guest', async (t) => {
  const db = createDatabase(':memory:')
  const app = createApp({ db, staticDir: null, production: false, aiEnv: {} })
  t.after(() => db.close())
  const founder = request.agent(app)
  const other = request.agent(app)
  const initial = await founder.get('/api/launch-tracker')
  await founder.put('/api/launch-tracker').send({ plan: { ...initial.body.plan, title: 'Founder plan' } })
  const registered = await founder.post('/api/auth/register').send({ name: 'Tracker Founder', email: 'tracker-founded@example.com', password: 'password123' })
  assert.equal(registered.status, 201)
  assert.equal((await founder.get('/api/launch-tracker')).body.plan.title, 'Founder plan')
  const otherPlan = await other.get('/api/launch-tracker')
  assert.equal(otherPlan.body.plan.title, 'My launch plan')
  assert.equal(otherPlan.body.persisted, false)
})

test('Validation chat returns visible deterministic guidance when no provider is configured', async () => {
  let called = false
  const result = await generateValidationChat('How can I reduce costs?', { score: 78, demand: 81, margin: 72 }, {
    env: {}, language: 'hi', fetchImpl: async () => { called = true; throw new Error('should not call') },
  })
  assert.equal(called, false)
  assert.equal(result.source, 'deterministic-fallback')
  assert.equal(result.status, 'not_configured')
  assert.equal(result.language, 'hi')
  assert.match(result.message, /नियम-आधारित/)
})

test('Validation chat reuses the provider and falls back on provider failures', async () => {
  let requestBody
  const success = await generateValidationChat('What next?', { score: 86 }, {
    env: providerConfig, language: 'ta',
    fetchImpl: async (url, options) => {
      assert.equal(url, 'https://provider.example/v1/chat/completions')
      assert.equal(options.headers.Authorization, 'Bearer test-only-key')
      requestBody = JSON.parse(options.body)
      return providerResponse('தமிழ் வழிகாட்டுதல்')
    },
  })
  assert.equal(success.source, 'ai')
  assert.equal(success.message, 'தமிழ் வழிகாட்டுதல்')
  assert.match(requestBody.messages[0].content, /Tamil/)
  assert.ok(!JSON.stringify(success).includes('test-only-key'))

  const failure = await generateValidationChat('What next?', { score: 86 }, {
    env: providerConfig, fetchImpl: async () => providerResponse({ error: 'unavailable' }, 503),
  })
  assert.equal(failure.source, 'deterministic-fallback')
  assert.equal(failure.status, 'provider_error')
})

test('Validation chat API validates questions and returns the fallback contract', async (t) => {
  const { agent } = setup(t)
  const invalid = await agent.post('/api/validation/chat').send({ question: '' })
  assert.equal(invalid.status, 400)
  const response = await agent.post('/api/validation/chat').send({ question: 'What should I validate next?', language: 'en', context: { score: 86 } })
  assert.equal(response.status, 200)
  assert.equal(response.body.source, 'deterministic-fallback')
  assert.equal(response.body.status, 'not_configured')
  assert.match(response.body.message, /Deterministic guidance/)
})
