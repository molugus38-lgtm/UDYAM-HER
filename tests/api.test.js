import test from 'node:test'
import assert from 'node:assert/strict'
import request from 'supertest'
import { createApp } from '../server/app.js'
import { createDatabase } from '../server/db.js'
import { DEMO_ADMIN_EMAIL, DEMO_ADMIN_PASSWORD } from '../server/auth.js'
import { DEFAULT_PROJECTION } from '../shared/projections.js'

const validIdea = {
  name: 'Test Millet Kitchen', tagline: 'Healthy weekly lunches', category: 'Food & D2C', city: 'Pune',
  description: 'A subscription tiffin service for busy professionals in Pune.',
  targetCustomer: 'Working professionals and health-conscious families',
  startingCapital: 180000, monthlyFixedCosts: 28000, averageOrderValue: 500, unitCost: 180, monthlyOrders: 200,
}

function setup(t) {
  const db = createDatabase(':memory:')
  const app = createApp({ db, staticDir: null, production: false })
  t.after(() => db.close())
  return { app, db, agent: request.agent(app) }
}

test('health, samples and market filters are public', async (t) => {
  const { agent } = setup(t)
  const health = await agent.get('/api/health')
  assert.equal(health.status, 200)
  assert.equal(health.body.database, 'connected')
  const samples = await agent.get('/api/validations/samples')
  assert.equal(samples.status, 200)
  assert.equal(samples.body.ideas.length, 3)
  assert.equal(samples.headers['set-cookie'], undefined)
  const allMarket = await agent.get('/api/market-insights?sector=all')
  assert.equal(allMarket.status, 200)
  assert.equal(allMarket.body.insights.length, 8)
  for (const sector of ['d2c', 'services', 'crafts', 'wellness', 'b2b', 'other']) {
    const market = await agent.get(`/api/market-insights?sector=${sector}`)
    assert.equal(market.status, 200)
    assert.ok(market.body.insights.length > 0, `${sector} should have at least one illustrative signal`)
    assert.ok(market.body.insights.every((insight) => insight.sector === sector))
    assert.ok(market.body.insights.every((insight) => insight.cities.length > 0 && insight.priceRange && insight.capex && insight.targetCustomer && insight.action))
  }
  assert.equal((await agent.get('/api/market-insights?sector=nope')).status, 400)
})

test('guest validation workspace supports CRUD and checklist persistence', async (t) => {
  const { agent } = setup(t)
  const created = await agent.post('/api/validations').send(validIdea)
  assert.equal(created.status, 201)
  const idea = created.body.idea
  assert.ok(idea.id)
  assert.equal(idea.report.title, validIdea.name)
  assert.equal(idea.report.financial.monthlySurplus, 36000)
  assert.equal(idea.report.financial.breakevenMonths, 5)
  assert.equal(idea.checklist.length, 3)
  const listed = await agent.get('/api/ideas')
  assert.equal(listed.body.ideas.length, 1)
  const checked = await agent.patch(`/api/ideas/${idea.id}/checklist`).send({ checklist: [{ id: 'task-1', completed: true }] })
  assert.equal(checked.status, 200)
  assert.equal(checked.body.idea.checklist[0].completed, true)
  const updated = await agent.patch(`/api/ideas/${idea.id}`).send({ ...validIdea, name: 'Updated Kitchen', monthlyOrders: 250 })
  assert.equal(updated.status, 200)
  assert.equal(updated.body.idea.name, 'Updated Kitchen')
  assert.equal(updated.body.idea.checklist[0].completed, true)
  assert.equal((await agent.delete(`/api/ideas/${idea.id}`)).status, 204)
  assert.equal((await agent.get(`/api/ideas/${idea.id}`)).status, 404)
})

test('idea ownership is isolated between browser sessions', async (t) => {
  const db = createDatabase(':memory:')
  const app = createApp({ db, staticDir: null, production: false })
  t.after(() => db.close())
  const one = request.agent(app)
  const two = request.agent(app)
  const created = await one.post('/api/validations').send(validIdea)
  const id = created.body.idea.id
  assert.equal((await two.get(`/api/ideas/${id}`)).status, 404)
  assert.equal((await two.patch(`/api/ideas/${id}/checklist`).send({ checklist: [] })).status, 404)
  assert.equal((await two.delete(`/api/ideas/${id}`)).status, 404)
  assert.equal((await one.get(`/api/ideas/${id}`)).status, 200)
})

test('registration claims guest ideas and login restores account ownership', async (t) => {
  const { agent } = setup(t)
  const created = await agent.post('/api/validations').send(validIdea)
  const id = created.body.idea.id
  const registered = await agent.post('/api/auth/register').send({ name: 'Founder Test', email: 'FOUNDER@example.com', password: 'password123' })
  assert.equal(registered.status, 201)
  assert.equal(registered.body.user.email, 'founder@example.com')
  assert.equal((await agent.get(`/api/ideas/${id}`)).status, 200)
  assert.equal((await agent.get('/api/auth/me')).body.user.name, 'Founder Test')
  assert.equal((await agent.post('/api/auth/logout')).status, 200)
  assert.equal((await agent.get('/api/auth/me')).body.user, null)
  assert.equal((await agent.get('/api/ideas')).body.ideas.length, 0)
  assert.equal((await agent.post('/api/auth/login').send({ email: 'founder@example.com', password: 'wrong' })).status, 401)
  assert.equal((await agent.post('/api/auth/login').send({ email: 'founder@example.com', password: 'password123' })).status, 200)
  assert.equal((await agent.get(`/api/ideas/${id}`)).status, 200)
  assert.equal((await agent.post('/api/auth/register').send({ name: 'Duplicate', email: 'founder@example.com', password: 'password123' })).status, 409)
})

test('financial engine handles profit, loss and invalid input', async (t) => {
  const { agent } = setup(t)
  const profitable = await agent.post('/api/financial/simulate').send({ startingCapital: 180000, monthlyFixedCosts: 28000, profitPerOrder: 320, monthlyOrders: 200 })
  assert.equal(profitable.status, 200)
  assert.equal(profitable.body.result.monthlySurplus, 36000)
  assert.equal(profitable.body.result.recommendedBuffer, 84000)
  assert.equal(profitable.body.result.breakevenMonths, 5)
  const loss = await agent.post('/api/financial/simulate').send({ startingCapital: 180000, monthlyFixedCosts: 28000, profitPerOrder: 100, monthlyOrders: 200 })
  assert.equal(loss.body.result.monthlySurplus, -8000)
  assert.equal(loss.body.result.breakevenMonths, null)
  assert.equal(loss.body.result.status, 'not_profitable')
  assert.equal((await agent.post('/api/financial/simulate').send({ startingCapital: -1 })).status, 400)
})

test('newsletter subscriptions are normalized and idempotent', async (t) => {
  const { agent } = setup(t)
  const first = await agent.post('/api/newsletter/subscribe').send({ email: ' FOUNDER@EXAMPLE.COM ' })
  assert.equal(first.status, 201)
  const second = await agent.post('/api/newsletter/subscribe').send({ email: 'founder@example.com' })
  assert.equal(second.status, 200)
  assert.equal(second.body.alreadySubscribed, true)
  assert.equal((await agent.post('/api/newsletter/subscribe').send({ email: 'not-an-email' })).status, 400)
})

test('validation rejects incomplete ideas with field errors', async (t) => {
  const { agent } = setup(t)
  const response = await agent.post('/api/validations').send({ name: 'x' })
  assert.equal(response.status, 400)
  assert.ok(response.body.fields.length > 0)
})

test('admin login is role protected and exposes the platform overview', async (t) => {
  const { agent } = setup(t)
  assert.equal((await agent.get('/api/auth/config')).body.adminDemo, true)
  assert.equal((await agent.get('/api/admin/overview')).status, 403)
  assert.equal((await agent.post('/api/auth/admin/login').send({ email: DEMO_ADMIN_EMAIL, password: 'wrong' })).status, 401)
  const login = await agent.post('/api/auth/admin/login').send({ email: DEMO_ADMIN_EMAIL, password: DEMO_ADMIN_PASSWORD, remember: false })
  assert.equal(login.status, 200)
  assert.equal(login.body.user.role, 'admin')
  const overview = await agent.get('/api/admin/overview')
  assert.equal(overview.status, 200)
  assert.ok(overview.body.stats.founders >= 0)
  assert.ok(overview.body.stats.admins >= 1)
  assert.ok(Array.isArray(overview.body.recentIdeas))
  await agent.post('/api/auth/logout')
  const founder = await agent.post('/api/auth/register').send({ name: 'Founder Test', email: 'founder-admin-test@example.com', password: 'password123' })
  assert.equal(founder.body.user.role, 'founder')
  assert.equal((await agent.get('/api/admin/overview')).status, 403)
})

test('production app disables the development admin fallback', async (t) => {
  const db = createDatabase(':memory:')
  const app = createApp({ db, staticDir: null, production: true })
  t.after(() => db.close())
  const agent = request.agent(app)
  assert.equal((await agent.get('/api/auth/config')).body.adminDemo, false)
  assert.equal((await agent.post('/api/auth/admin/login').send({ email: DEMO_ADMIN_EMAIL, password: DEMO_ADMIN_PASSWORD })).status, 401)
})

test('configured admin credentials work without the development demo fallback', async (t) => {
  const db = createDatabase(':memory:')
  const app = createApp({
    db,
    staticDir: null,
    production: true,
    adminCredentials: { email: 'admin@example.com', password: 'StrongAdmin@123', name: 'Test Admin', demo: false },
  })
  t.after(() => db.close())
  const agent = request.agent(app)
  assert.equal((await agent.get('/api/auth/config')).body.adminDemo, false)
  const login = await agent.post('/api/auth/admin/login').send({ email: 'admin@example.com', password: 'StrongAdmin@123' })
  assert.equal(login.status, 200)
  assert.equal(login.body.user.role, 'admin')
  assert.equal((await agent.get('/api/admin/overview')).status, 200)
})

test('financial projections return monthly cash flow and validate assumptions', async (t) => {
  const { agent } = setup(t)
  const response = await agent.post('/api/financial/projections').send(DEFAULT_PROJECTION)
  assert.equal(response.status, 200)
  assert.equal(response.body.result.months.length, 12)
  assert.equal(response.body.result.months[0].netCashFlow, 36000)
  assert.equal(response.body.result.breakEvenMonth, 5)
  assert.equal(response.body.result.endingCashPosition, response.body.result.months.at(-1).cumulativeCashFlow)
  const sixMonths = await agent.post('/api/financial/projections').send({ ...DEFAULT_PROJECTION, projectionMonths: 6, monthlyGrowth: 0, monthlyCostInflation: 0 })
  assert.equal(sixMonths.status, 200)
  assert.equal(sixMonths.body.result.months.length, 6)
  assert.equal((await agent.post('/api/financial/projections').send({ ...DEFAULT_PROJECTION, projectionMonths: 2 })).status, 400)
  assert.equal((await agent.post('/api/financial/projections').send({ ...DEFAULT_PROJECTION, monthlyGrowth: 101 })).status, 400)
})
