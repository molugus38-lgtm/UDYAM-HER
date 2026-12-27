import test from 'node:test'
import assert from 'node:assert/strict'
import { SAMPLE_IDEAS } from '../shared/data.js'
import { buildValidation, calculateFinancial } from '../server/validation.js'

const input = {
  name: 'Engine Test', tagline: 'A useful offer', category: 'Food & D2C', city: 'Pune',
  description: 'A detailed subscription food business for busy city professionals.',
  targetCustomer: 'Working professionals', startingCapital: 180000, monthlyFixedCosts: 28000,
  averageOrderValue: 500, unitCost: 180, monthlyOrders: 200,
}

test('sample scenarios reconcile with the financial engine', () => {
  for (const idea of SAMPLE_IDEAS) {
    const result = calculateFinancial({
      startingCapital: idea.startingCapital,
      monthlyFixedCosts: idea.monthlyFixedCosts,
      profitPerOrder: idea.averageOrderValue - idea.unitCost,
      monthlyOrders: idea.monthlyOrders,
    })
    assert.equal(result.monthlySurplus, idea.report.financial.monthlySurplus, idea.name)
    assert.equal(result.recommendedBuffer, idea.report.financial.recommendedBuffer, idea.name)
    assert.equal(result.breakevenMonths, Number(idea.report.breakeven.replace(' mo', '')), idea.name)
  }
})

test('validation engine returns bounded scores and actionable report data', () => {
  const result = buildValidation(input)
  assert.ok(result.report.score >= 0 && result.report.score <= 100)
  assert.ok(result.report.barDemand >= 0 && result.report.barDemand <= 100)
  assert.equal(result.report.financial.monthlySurplus, 36000)
  assert.equal(result.checklist.length, 3)
  assert.ok(result.report.recommendation.length > 20)
  assert.ok(result.report.compliance.length > 0)
})
