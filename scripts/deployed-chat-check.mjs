import { SAMPLE_IDEAS } from '../shared/data.js'

const baseUrl = process.env.DEPLOYED_URL || 'https://udyam-her.vercel.app'
const idea = SAMPLE_IDEAS[0]
const context = {
  ...idea,
  ...idea.report,
  demand: idea.report.barDemand,
  margin: idea.report.barMargin,
  competition: idea.report.barComp,
  demandLabel: idea.report.demand,
}
const questions = [
  { text: 'How can I reduce costs?', topic: /cost|expense|fixed|variable|budget|price|spend/i },
  { text: 'Which funding options should I check?', topic: /fund|grant|scheme|loan|eligib|document/i },
  { text: 'What should I validate next?', topic: /valid|customer|pilot|assumption|checklist|next/i },
  { text: 'Is my business financially viable?', topic: /profit|loss|revenue|break|cash|viab|financial/i },
]

async function request(path, options = {}) {
  const response = await fetch(`${baseUrl}${path}`, {
    ...options,
    signal: AbortSignal.timeout(60000),
    headers: { 'Content-Type': 'application/json', ...options.headers },
  })
  const body = await response.json().catch(() => null)
  return { status: response.status, body }
}

const status = await request('/api/validation/chat/status')
console.log(JSON.stringify({ check: 'status', ...status }, null, 2))
const results = []
for (const question of questions) {
  try {
    const response = await request('/api/validation/chat', {
      method: 'POST',
      body: JSON.stringify({ question: question.text, language: 'en', context, history: [] }),
    })
    const result = {
      question: question.text,
      httpStatus: response.status,
      source: response.body?.source,
      status: response.body?.status,
      message: response.body?.message,
      diagnostic: response.body?.diagnostic,
    }
    results.push(result)
    console.log(JSON.stringify(result, null, 2))
  } catch (error) {
    results.push({ question: question.text, error: error.message })
    console.log(JSON.stringify(results.at(-1), null, 2))
  }
}

const failures = []
if (status.status !== 200 || status.body?.configured !== true) failures.push('Provider is not configured')
if (results.length !== questions.length) failures.push('Not every question received a response')
const messages = results.map((result) => result.message).filter(Boolean)
if (new Set(messages).size !== questions.length) failures.push('Responses are not distinct')
for (const result of results) {
  const question = questions.find((item) => item.text === result.question)
  if (result.error || result.httpStatus !== 200) failures.push(`${result.question}: request failed`)
  else if (result.source !== 'ai' || result.status !== 'generated') failures.push(`${result.question}: ${result.status || result.source}`)
  else if (!question.topic.test(result.message || '')) failures.push(`${result.question}: response may not address the question`)
}
console.log(JSON.stringify({ failures }, null, 2))
if (failures.length) process.exitCode = 1
