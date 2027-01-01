import test from 'node:test'
import assert from 'node:assert/strict'
import request from 'supertest'
import { createApp } from '../server/app.js'
import { createDatabase } from '../server/db.js'
import { buildFeasibility, feasibilityInputsFromIdea } from '../shared/feasibility.js'
import { buildFeasibilityCsv, buildFeasibilityReportHtml } from '../src/feasibilityReport.js'

const idea = {
  name: 'Test Millet Kitchen', category: 'Food & D2C', city: 'Pune',
  targetCustomer: 'Working professionals', startingCapital: 180000,
  monthlyFixedCosts: 28000, averageOrderValue: 500, unitCost: 180, monthlyOrders: 200,
}
const input = feasibilityInputsFromIdea(idea)

function setup(t) {
  const db = createDatabase(':memory:')
  const app = createApp({ db, staticDir: null, production: false })
  t.after(() => db.close())
  return request(app)
}

test('feasibility engine calculates investment, monthly P&L and operating break-even accurately', () => {
  const result = buildFeasibility(input)
  assert.equal(result.initialInvestment, 180000)
  assert.equal(result.monthly.revenue, 100000)
  assert.equal(result.monthly.fixedCosts, 28000)
  assert.equal(result.monthly.variableCosts, 36000)
  assert.equal(result.monthly.totalExpenses, 64000)
  assert.equal(result.monthly.profitLoss, 36000)
  assert.equal(result.monthly.breakEvenOrders, 88)
  assert.equal(result.monthly.breakEvenRevenue, 43750)
  assert.equal(result.scenarios.length, 3)
  assert.deepEqual(result.scenarios.map((scenario) => scenario.id), ['conservative', 'expected', 'optimistic'])
  assert.equal(result.scenarios[0].months[0].orders, 150)
  assert.equal(result.scenarios[0].months[0].profitLoss, 20000)
  assert.equal(result.scenarios[1].months[0].profitLoss, 36000)
  assert.equal(result.scenarios[2].months[0].orders, 250)
  assert.equal(result.scenarios[2].months[0].profitLoss, 52000)
  for (const scenario of result.scenarios) {
    assert.equal(scenario.months.length, 12)
    assert.equal(scenario.roi, Number(((scenario.totals.profitLoss - result.initialInvestment) / result.initialInvestment * 100).toFixed(1)))
    assert.equal(scenario.endingCashPosition, scenario.months.at(-1).cumulativeCashPosition)
  }
  assert.ok(result.scenarios[1].recoveryPeriod > 0)
  assert.ok(result.analysis.costSuggestions.length >= 2)
  assert.ok(result.analysis.costSuggestions.every((suggestion) => suggestion.monthlySavings >= 0))
})

test('idea prepopulation retains itemized startup investment fields', () => {
  const input = feasibilityInputsFromIdea({
    ...idea,
    equipmentCost: 50000,
    inventoryCost: 30000,
    licenseCost: 10000,
    marketingCost: 10000,
  })
  assert.equal(input.equipmentCost, 50000)
  assert.equal(input.inventoryCost, 30000)
  assert.equal(input.licenseCost, 10000)
  assert.equal(input.marketingCost, 10000)
})

test('feasibility engine handles itemized investment and loss-making ideas without false break-even', () => {
  const itemized = buildFeasibility({ ...input, equipmentCost: 50000, inventoryCost: 30000, licenseCost: 10000, marketingCost: 10000, workingCapitalReserve: 80000 })
  assert.equal(itemized.initialInvestment, 180000)
  const loss = buildFeasibility({ ...input, averageOrderValue: 100, unitCost: 180, monthlyOrders: 100 })
  assert.equal(loss.monthly.profitLoss, -36000)
  assert.equal(loss.monthly.breakEvenOrders, null)
  assert.equal(loss.monthly.breakEvenRevenue, null)
  assert.equal(loss.scenarios[1].recoveryPeriod, null)
  assert.equal(loss.analysis.overallRisk, 'High')
  assert.ok(loss.analysis.risks.some((risk) => risk.id === 'unit-economics'))
})

test('feasibility API validates inputs and returns backend-generated analysis', async (t) => {
  const agent = setup(t)
  const response = await agent.post('/api/financial/feasibility').send(input)
  assert.equal(response.status, 200)
  assert.equal(response.body.result.initialInvestment, 180000)
  assert.equal(response.body.result.monthly.revenue, 100000)
  assert.equal(response.body.result.scenarios.length, 3)
  assert.ok(response.body.result.generatedAt)
  assert.equal(response.body.result.analysis.generatedBy, 'UDYAM HER AI-assisted financial review')
  assert.match(response.body.result.analysis.arithmetic, /backend/)
  const invalid = await agent.post('/api/financial/feasibility').send({ ...input, equipmentCost: 0, inventoryCost: 0, licenseCost: 0, marketingCost: 0, workingCapitalReserve: 0 })
  assert.equal(invalid.status, 400)
  assert.ok(invalid.body.fields.some((field) => field.path.includes('workingCapitalReserve')))
  assert.equal((await agent.post('/api/financial/feasibility').send({ ...input, monthlyFixedCosts: -1 })).status, 400)
  assert.equal((await agent.post('/api/financial/feasibility').send({ ...input, category: 'Unsupported' })).status, 400)
})

test('feasibility report includes all sections and escapes business text', () => {
  const result = buildFeasibility({ ...input, name: 'Test <Kitchen> & Co.' })
  result.generatedAt = '2026-12-27T00:00:00.000Z'
  const html = buildFeasibilityReportHtml(result)
  assert.ok(html.includes('Test &lt;Kitchen&gt; &amp; Co.'))
  assert.ok(!html.includes('Test <Kitchen>'))
  for (const label of ['Initial investment estimation', 'Monthly revenue, expenses &amp; profit/loss', 'Financial scenarios', 'AI-assisted financial risk analysis', 'Cost-reduction suggestions', 'Expected monthly projection']) assert.ok(html.includes(label), label)
  for (const scenario of ['Conservative', 'Expected', 'Optimistic']) assert.ok(html.includes(scenario))
  const csv = buildFeasibilityCsv(result)
  assert.equal(csv.split('\n').length, 1 + 3 * 12)
  assert.ok(csv.includes('Cumulative cash position'))
})
