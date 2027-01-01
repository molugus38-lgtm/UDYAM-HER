import { formatFeasibilityINR } from '../shared/feasibility.js'

const escapeHtml = (value) => String(value ?? '')
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;')
  .replace(/'/g, '&#039;')

const money = (value) => formatFeasibilityINR(value)
const percent = (value) => value === null || value === undefined ? 'Not available' : `${value}%`
const recovery = (scenario) => scenario.recoveryPeriod === null ? 'Not within 12 months' : `Month ${scenario.recoveryMonth} · ${scenario.recoveryPeriod} months`
const monthLabel = (month) => month === null ? 'Not in 12 months' : `Month ${month}`

function rows(values) {
  return values.map((value) => `<tr>${value.map((cell) => `<td>${cell}</td>`).join('')}</tr>`).join('')
}

/** A portable, self-contained report that can be opened, printed, or saved as PDF. */
export function buildFeasibilityReportHtml(result) {
  const input = result.inputs
  const expected = result.scenarios.find((scenario) => scenario.id === 'expected')
  const firstMonth = expected.months[0]
  const investmentRows = [
    ['Equipment &amp; setup', money(result.investment.equipmentCost)],
    ['Opening inventory', money(result.investment.inventoryCost)],
    ['Licences &amp; compliance', money(result.investment.licenseCost)],
    ['Launch marketing', money(result.investment.marketingCost)],
    ['Working capital reserve', money(result.investment.workingCapitalReserve)],
    ['<strong>Estimated initial investment</strong>', `<strong>${money(result.initialInvestment)}</strong>`],
  ]
  const scenarioRows = result.scenarios.map((scenario) => [
    `<strong>${escapeHtml(scenario.name)}</strong>`,
    money(scenario.months[0].revenue),
    money(scenario.months[0].profitLoss),
    money(scenario.totals.profitLoss),
    money(scenario.endingCashPosition),
    percent(scenario.roi),
    recovery(scenario),
    monthLabel(scenario.breakEvenMonth),
  ])
  const monthlyRows = expected.months.map((month) => [
    escapeHtml(month.label), month.orders.toLocaleString('en-IN'), money(month.revenue),
    money(month.fixedCosts), money(month.variableCosts), money(month.totalExpenses),
    money(month.profitLoss), money(month.cumulativeCashPosition),
  ])
  const riskRows = result.analysis.risks.map((risk) => `<li><strong>${escapeHtml(risk.title)}</strong> <span class="severity">${escapeHtml(risk.severity)}</span><br>${escapeHtml(risk.message)}</li>`).join('')
  const suggestionRows = result.analysis.costSuggestions.map((suggestion) => [
    `<strong>${escapeHtml(suggestion.title)}</strong><br><span class="muted">${escapeHtml(suggestion.description)}</span>`,
    money(suggestion.monthlySavings), money(suggestion.annualSavings), money(suggestion.revisedMonthlyProfit),
  ])
  const generated = result.generatedAt ? new Date(result.generatedAt).toLocaleString('en-IN') : 'Financial feasibility review'
  const guidance = result.analysis.guidance || {
    source: 'deterministic-fallback',
    status: 'not_requested',
    message: 'Deterministic rule-based guidance; all financial values and quantified savings are calculated by the backend.',
  }
  const guidanceSource = guidance.source === 'ai'
    ? `AI-generated narrative${guidance.provider ? ` by ${guidance.provider}` : ''}${guidance.model ? ` (${guidance.model})` : ''}`
    : 'Deterministic rule-based fallback'

  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escapeHtml(input.name)} · UDYAM HER Financial Feasibility Report</title>
<style>
  :root{color-scheme:light}body{margin:0;background:#faf5f0;color:#21191f;font:14px/1.55 Raleway,Arial,sans-serif}main{max-width:1100px;margin:auto;padding:36px 24px}header{background:#521b41;color:#fff;padding:28px;border-radius:20px}header h1{font:28px Georgia,serif;margin:8px 0}header p{margin:4px 0;color:#f7edff}.brand{font-weight:700;letter-spacing:.08em}.meta{color:#50434a;margin:20px 0}.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:12px;margin:18px 0}.card,.panel{background:#fff;border:1px solid #d4c2ca;border-radius:14px;padding:18px}.card span,.muted{color:#50434a}.card strong{display:block;font-size:20px;color:#521b41;margin-top:5px}h2{font:22px Georgia,serif;color:#521b41;margin:28px 0 12px}h3{font-size:16px;margin:0 0 8px}.panel{margin:14px 0}table{border-collapse:collapse;width:100%;margin-top:10px}th,td{text-align:left;padding:9px 8px;border-bottom:1px solid #e6e2dd;vertical-align:top}th{background:#f5f0eb;color:#50434a;font-size:12px}.num{white-space:nowrap}.severity{display:inline-block;border-radius:20px;background:#ffedf0;color:#930009;padding:2px 8px;font-size:11px;text-transform:uppercase}ul{padding-left:20px}li{margin:9px 0}.note{border-left:4px solid #9f4031;background:#ffedf0;padding:14px;border-radius:6px}.footer{margin-top:28px;color:#50434a;font-size:12px}@media print{body{background:#fff}main{max-width:none;padding:0}header{border-radius:0}.panel,.card{break-inside:avoid}button{display:none}}@media(max-width:600px){main{padding:18px 12px}header{padding:20px}table{font-size:12px}th,td{padding:7px 4px}}
</style></head><body><main>
<header><div class="brand">UDYAM HER</div><h1>AI Financial Feasibility Report</h1><p>${escapeHtml(input.name)}</p><p>${escapeHtml(input.category)} · ${escapeHtml(input.city)}${input.targetCustomer ? ` · For ${escapeHtml(input.targetCustomer)}` : ''}</p></header>
<p class="meta">Generated ${escapeHtml(generated)} · Educational estimate in Indian rupees</p>
<div class="grid"><div class="card"><span>Initial investment</span><strong>${money(result.initialInvestment)}</strong></div><div class="card"><span>Expected month-one profit/loss</span><strong>${money(firstMonth.profitLoss)}</strong></div><div class="card"><span>Expected 12-month ROI</span><strong>${percent(expected.roi)}</strong></div><div class="card"><span>Investment recovery</span><strong>${recovery(expected)}</strong></div></div>
<section class="panel"><h2>1. Initial investment estimation</h2><table><tbody>${rows(investmentRows)}</tbody></table><p class="muted">Existing idea capital is preloaded as working capital. Add one-time setup costs to refine the estimate.</p></section>
<section class="panel"><h2>2. Monthly revenue, expenses &amp; profit/loss</h2><table><tbody>${rows([['Revenue', money(firstMonth.revenue)], ['Fixed expenses', money(firstMonth.fixedCosts)], ['Variable expenses', money(firstMonth.variableCosts)], ['Total monthly expenses', money(firstMonth.totalExpenses)], ['<strong>Estimated profit/loss</strong>', `<strong>${money(firstMonth.profitLoss)}</strong>`], ['Operating break-even orders', result.monthly.breakEvenOrders === null ? 'Not available with non-positive contribution' : result.monthly.breakEvenOrders.toLocaleString('en-IN')], ['Operating break-even revenue', result.monthly.breakEvenRevenue === null ? 'Not available' : money(result.monthly.breakEvenRevenue)]])}</tbody></table></section>
<section class="panel"><h2>3. Financial scenarios</h2><table><thead><tr><th>Scenario</th><th>Month 1 revenue</th><th>Month 1 P&amp;L</th><th>12-month P&amp;L</th><th>Ending cash</th><th>12-month ROI</th><th>Investment recovery</th><th>Operating break-even</th></tr></thead><tbody>${rows(scenarioRows)}</tbody></table><p class="muted">Conservative: 75% starting orders, −2% monthly order growth, 6% monthly cost inflation. Expected: current orders, +4% growth, 3% inflation. Optimistic: 125% starting orders, +8% growth, 2% inflation.</p></section>
<section class="panel"><h2>4. AI-assisted financial risk analysis</h2><p class="muted">Guidance source: ${escapeHtml(guidanceSource)}</p><p>${escapeHtml(result.analysis.summary)}</p><p class="muted">${escapeHtml(guidance.message)}</p>${riskRows ? `<ul>${riskRows}</ul>` : '<p>No major financial red flags were detected in these assumptions.</p>'}${result.analysis.positiveSignals.length ? `<h3>Positive signals</h3><ul>${result.analysis.positiveSignals.map((signal) => `<li>${escapeHtml(signal)}</li>`).join('')}</ul>` : ''}</section>
<section class="panel"><h2>5. Cost-reduction suggestions</h2><p class="muted">Guidance source: ${escapeHtml(guidanceSource)}</p><table><thead><tr><th>Suggestion</th><th>Monthly saving</th><th>Annual saving</th><th>Revised month-one P&amp;L</th></tr></thead><tbody>${rows(suggestionRows)}</tbody></table><h3 style="margin-top:18px">Pilot actions for ${escapeHtml(input.category)}</h3><ul>${result.analysis.nextSteps.map((step) => `<li>${escapeHtml(step)}</li>`).join('')}</ul></section>
<section class="panel"><h2>6. Expected monthly projection</h2><table><thead><tr><th>Month</th><th>Orders</th><th>Revenue</th><th>Fixed costs</th><th>Variable costs</th><th>Total expenses</th><th>Profit/loss</th><th>Cumulative cash</th></tr></thead><tbody>${rows(monthlyRows)}</tbody></table></section>
<section class="panel note"><h3>Methodology &amp; disclaimer</h3><p>${escapeHtml(result.methodology)}</p><p>${escapeHtml(result.analysis.arithmetic)}</p><p>This report is an educational planning tool, not guaranteed financial, tax, legal, or investment advice. Verify assumptions with a qualified professional before investing.</p></section>
<p class="footer">UDYAM HER · Help women entrepreneurs test their ideas before investing.</p>
</main></body></html>`
}

export function buildFeasibilityCsv(result) {
  const escape = (value) => `"${String(value ?? '').replace(/"/g, '""')}"`
  const header = ['Business', 'Scenario', 'Month', 'Orders', 'Revenue (INR)', 'Fixed costs (INR)', 'Variable costs (INR)', 'Total expenses (INR)', 'Profit/loss (INR)', 'Cumulative cash position (INR)']
  const data = result.scenarios.flatMap((scenario) => scenario.months.map((month) => [
    result.inputs.name, scenario.name, month.month, month.orders, month.revenue,
    month.fixedCosts, month.variableCosts, month.totalExpenses, month.profitLoss, month.cumulativeCashPosition,
  ]))
  return [header, ...data].map((row) => row.map(escape).join(',')).join('\n')
}

function saveBlob(content, type, filename) {
  const blob = new Blob([content], { type })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  link.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

const filenameSlug = (name) => String(name || 'business-idea').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60) || 'business-idea'

export function downloadFeasibilityReport(result) {
  saveBlob(buildFeasibilityReportHtml(result), 'text/html;charset=utf-8', `udyam-her-feasibility-${filenameSlug(result.inputs.name)}.html`)
}

export function downloadFeasibilityCsv(result) {
  saveBlob(buildFeasibilityCsv(result), 'text/csv;charset=utf-8', `udyam-her-feasibility-${filenameSlug(result.inputs.name)}.csv`)
}
