import test from 'node:test'
import assert from 'node:assert/strict'
import request from 'supertest'
import { SAMPLE_IDEAS } from '../shared/data.js'
import { createApp } from '../server/app.js'
import { createDatabase } from '../server/db.js'
import { deterministicMessage, generateValidationChat, hasOnlySuppliedNumbers, normalizeValidationContext, topicFor } from '../server/validationChat.js'

const providerConfig = {
  AI_PROVIDER: 'openai-compatible', AI_API_KEY: 'test-only-key',
  AI_BASE_URL: 'https://provider.example/v1', AI_MODEL: 'test-model',
}

const idea = SAMPLE_IDEAS[0]
const context = {
  ...idea,
  ...idea.report,
  demand: idea.report.barDemand,
  margin: idea.report.barMargin,
  competition: idea.report.barComp,
  demandLabel: idea.report.demand,
}

function providerResponse(content, status = 200) {
  return new Response(JSON.stringify({ choices: [{ message: { content } }] }), {
    status, headers: { 'Content-Type': 'application/json' },
  })
}

test('Validation chat sends canonical financial, market, business, and previous-message context', async () => {
  let requestBody
  const result = await generateValidationChat('What is my month-one profit?', context, {
    env: providerConfig,
    history: [{ role: 'user', text: 'My budget is tight' }, { role: 'assistant', text: 'We should protect the cash buffer.' }],
    fetchImpl: async (url, options) => {
      assert.equal(url, 'https://provider.example/v1/chat/completions')
      requestBody = JSON.parse(options.body)
      return providerResponse('Your calculated month-one profit is ₹34,720.')
    },
  })

  assert.equal(result.source, 'ai')
  assert.equal(result.status, 'generated')
  assert.ok(!JSON.stringify(result).includes('test-only-key'))
  const payload = JSON.parse(requestBody.messages[1].content)
  assert.equal(payload.question, 'What is my month-one profit?')
  assert.equal(payload.topic, 'financial')
  assert.equal(payload.context.name, 'Millet Cloud Kitchen')
  assert.equal(payload.context.description, idea.description)
  assert.equal(payload.context.targetCustomer, idea.targetCustomer)
  assert.equal(payload.context.financial.monthOne.revenue, 98000)
  assert.equal(payload.context.financial.monthOne.totalExpenses, 63280)
  assert.equal(payload.context.financial.monthOne.profitLoss, 34720)
  assert.equal(payload.context.financial.monthly.breakEvenOrders, 88)
  assert.equal(payload.context.financial.monthly.recommendedCashBuffer, 84000)
  assert.ok(payload.context.marketAnalysis.length > 0)
  assert.equal(payload.context.marketAnalysis[0].verified, false)
  assert.equal(payload.previousMessages.length, 2)
  assert.equal(payload.previousMessages[0].text, 'My budget is tight')
  assert.match(requestBody.messages[0].content, /English/)
})

test('Validation chat rejects provider answers that invent financial figures', async () => {
  const result = await generateValidationChat('What is my profit?', context, {
    env: providerConfig,
    fetchImpl: async () => providerResponse('Your profit is ₹999,999.'),
  })
  assert.equal(result.source, 'deterministic-fallback')
  assert.equal(result.status, 'invalid_response')
  assert.match(result.message, /63,280/)
  assert.match(result.message, /34,720/)
})

test('Validation chat rejects a supplied revenue figure mislabeled as profit', async () => {
  const result = await generateValidationChat('What is my profit?', context, {
    env: providerConfig,
    fetchImpl: async () => providerResponse('Your profit is ₹98,000.'),
  })
  assert.equal(result.source, 'deterministic-fallback')
  assert.equal(result.status, 'invalid_response')
})

test('Validation financial safeguards accept valid facts and check multilingual labels', () => {
  const normalized = normalizeValidationContext(context)
  assert.equal(hasOnlySuppliedNumbers('Revenue ₹98,000; expenses ₹63,280; profit/loss ₹34,720.', normalized), true)
  assert.equal(hasOnlySuppliedNumbers('Operating break-even is 88 orders / ₹43,750.', normalized), true)
  assert.equal(hasOnlySuppliedNumbers('लाभ ₹34,720 है', normalized), true)
  assert.equal(hasOnlySuppliedNumbers('लाभ ₹98,000 है', normalized), false)
  assert.equal(hasOnlySuppliedNumbers('लाभ ₹३४,७२० है', normalized), true)
  assert.equal(hasOnlySuppliedNumbers('लाभ ₹९८,००० है', normalized), false)
  assert.equal(hasOnlySuppliedNumbers('లాభం ₹34,720', normalized), true)
  assert.equal(hasOnlySuppliedNumbers('లాభం ₹98,000', normalized), false)
  const lossContext = normalizeValidationContext({ ...context, averageOrderValue: 100, unitCost: 500 })
  assert.equal(hasOnlySuppliedNumbers('Your loss is ₹1,06,400.', lossContext), true)
  assert.equal(hasOnlySuppliedNumbers('Your profit is ₹1,06,400.', lossContext), false)
})

test('Validation chat also rejects written-out invented currency amounts', async () => {
  const result = await generateValidationChat('What is my profit?', context, {
    env: providerConfig,
    fetchImpl: async () => providerResponse('Your profit is one lakh rupees.'),
  })
  assert.equal(result.source, 'deterministic-fallback')
  assert.equal(result.status, 'invalid_response')
})

test('Validation fallback is question-specific and localized with calculated facts', () => {
  const cost = deterministicMessage('How can I reduce costs?', context, 'en')
  const funding = deterministicMessage('Which funding options should I check?', context, 'en')
  assert.notEqual(cost, funding)
  assert.match(cost, /Review fixed and variable costs/)
  assert.match(funding, /funding schemes/)
  assert.match(cost, /63,280/)
  assert.match(cost, /34,720/)
  assert.match(deterministicMessage('How can I reduce costs?', context, 'hi'), /नियम-आधारित/)
  assert.match(deterministicMessage('How can I reduce costs?', context, 'te'), /నియమ/)
})

test('Validation fallback recognizes Hindi and Telugu financial and funding questions', async () => {
  assert.equal(topicFor('फंडिंग कैसे मिलेगी?'), 'funding')
  assert.equal(topicFor('मेरा लाभ कितना है?'), 'financial')
  assert.equal(topicFor('ఫండింగ్ ఎలా పొందాలి?'), 'funding')
  assert.equal(topicFor('నా లాభం ఎంత?'), 'financial')
  const hindiFunding = await generateValidationChat('फंडिंग कैसे मिलेगी?', {}, { language: 'hi' })
  const hindiFinancial = await generateValidationChat('मेरा लाभ कितना है?', context, { language: 'hi' })
  const teluguFunding = await generateValidationChat('ఫండింగ్ ఎలా పొందాలి?', {}, { language: 'te' })
  const teluguFinancial = await generateValidationChat('నా లాభం ఎంత?', context, { language: 'te' })
  assert.match(hindiFunding.message, /सरकारी/)
  assert.match(hindiFinancial.message, /₹34,720/)
  assert.match(teluguFunding.message, /government/)
  assert.match(teluguFinancial.message, /₹34,720/)
  assert.notEqual(hindiFinancial.message, teluguFinancial.message)
})

test('Validation financial context preserves an explicit working-capital reserve', () => {
  const normalized = normalizeValidationContext({ ...context, startingCapital: 180000, workingCapitalReserve: 90000 })
  assert.equal(normalized.financial.inputs.startingCapital, 180000)
  assert.equal(normalized.financial.inputs.workingCapitalReserve, 90000)
  assert.equal(normalized.financial.initialInvestment, 90000)
  assert.equal(normalized.financial.monthOne.profitLoss, 34720)
})

test('Validation context does not invent missing optional pillar values', () => {
  const normalized = normalizeValidationContext({ score: 80, demand: 70, margin: 60 })
  assert.equal(normalized.competition, undefined)
  assert.equal(normalized.readiness, undefined)
  assert.equal(normalized.financial, undefined)
})

test('Validation chat status exposes configuration state without secret material', async (t) => {
  const db = createDatabase(':memory:')
  const app = createApp({ db, staticDir: null, production: false, aiEnv: providerConfig })
  t.after(() => db.close())
  const response = await request(app).get('/api/validation/chat/status')
  assert.equal(response.status, 200)
  assert.equal(response.body.configured, true)
  assert.equal(response.body.status, 'configured')
  assert.equal(response.body.provider, 'openai-compatible')
  assert.equal(response.body.apiKeyConfigured, true)
  assert.equal(response.body.baseUrl, 'https://provider.example/v1')
  assert.ok(!Object.hasOwn(response.body, 'apiKey'))
  assert.ok(!JSON.stringify(response.body).includes('test-only-key'))
})
