import React, { useEffect, useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { api } from '../api'
import { CATEGORIES } from '../../shared/data.js'
import { feasibilityInputsFromIdea } from '../../shared/feasibility.js'
import { cx, formatINR } from '../utils'
import { downloadFeasibilityCsv, downloadFeasibilityReport } from '../feasibilityReport'
import { Icon } from './UI'
import FinancialFeasibilityCharts from './FinancialFeasibilityCharts'

const percent = (value) => value === null || value === undefined ? 'Not available' : `${value}%`
const recovery = (scenario) => scenario?.recoveryPeriod === null || scenario?.recoveryPeriod === undefined
  ? 'Not within 12 months'
  : `${scenario.recoveryPeriod} months · Month ${scenario.recoveryMonth}`
const riskClass = (risk) => risk === 'High'
  ? 'bg-error-container text-on-error-container'
  : risk === 'Moderate'
    ? 'bg-warning-container text-on-warning-container'
    : 'bg-success-container text-on-success-container'

export default function FinancialFeasibilityAssistant({ idea = null, ideas = [], onSelectIdea, hidden = false }) {
  const [form, setForm] = useState(() => feasibilityInputsFromIdea(idea))
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [selectedScenario, setSelectedScenario] = useState('expected')
  const [refreshKey, setRefreshKey] = useState(0)
  const [guidanceRequested, setGuidanceRequested] = useState(true)
  const [notice, setNotice] = useState('')

  const ideaOptions = useMemo(() => {
    const options = new Map()
    for (const item of [...ideas, ...(idea ? [idea] : [])]) {
      if (item?.id && !options.has(item.id)) options.set(item.id, item)
    }
    return [...options.values()]
  }, [ideas, idea])

  useEffect(() => {
    setForm(feasibilityInputsFromIdea(idea))
    setResult(null)
    setError('')
    setSelectedScenario('expected')
    setGuidanceRequested(true)
    setNotice('')
  }, [idea])

  useEffect(() => {
    let active = true
    setLoading(true)
    setError('')
    const timer = window.setTimeout(() => {
      api.post('/api/financial/feasibility', { ...form, generateGuidance: guidanceRequested })
        .then((data) => {
          if (!active) return
          setResult(data.result)
          setError('')
        })
        .catch((caught) => { if (active) setError(caught.message) })
        .finally(() => { if (active) setLoading(false) })
    }, 250)
    return () => { active = false; window.clearTimeout(timer) }
  }, [form, refreshKey, guidanceRequested])

  const update = (key, value) => {
    setForm((current) => ({ ...current, [key]: value }))
    setGuidanceRequested(false)
    setNotice('')
  }
  const updateNumber = (key, value) => update(key, Number(value))
  const analyze = (event) => {
    event.preventDefault()
    setGuidanceRequested(true)
    setRefreshKey((current) => current + 1)
  }
  const applySuggestion = (suggestion) => {
    if (!suggestion.input) return
    setForm((current) => ({ ...current, [suggestion.input]: suggestion.value }))
    setGuidanceRequested(false)
    setSelectedScenario('expected')
    setNotice(`Applied “${suggestion.title}”. The backend is recalculating your plan.`)
  }
  const downloadReport = () => {
    if (!result || loading || error) return
    downloadFeasibilityReport(result)
    setNotice('Financial feasibility report downloaded. Open it to print or save as PDF.')
  }
  const downloadCsv = () => {
    if (!result || loading || error) return
    downloadFeasibilityCsv(result)
    setNotice('Monthly scenario data downloaded as CSV.')
  }

  const expected = result?.scenarios.find((scenario) => scenario.id === 'expected')
  const selected = result?.scenarios.find((scenario) => scenario.id === selectedScenario) || expected
  const firstMonth = expected?.months[0]
  const guidance = result?.analysis.guidance
  const isAiGuidance = guidance?.source === 'ai'
  const guidanceLabel = isAiGuidance
    ? `AI generated${guidance.provider ? ` · ${guidance.provider}` : ''}`
    : guidance?.status === 'not_requested' ? 'Rule-based preview' : 'Rule-based fallback'

  return <section id="ai-assistant" role="tabpanel" aria-labelledby="tab-ai-assistant" tabIndex={0} hidden={hidden} className="reveal-section mx-auto max-w-7xl px-gutter-md py-16 md:px-gutter-xl md:py-20">
    <div className="mb-10 flex flex-col justify-between gap-gutter-md lg:flex-row lg:items-end">
      <div className="max-w-3xl">
        <span className="font-body text-label-sm uppercase tracking-wider text-light-primary">AI Financial Feasibility Assistant</span>
        <h2 className="mt-gutter-xs text-balance font-headline text-headline-lg-mobile text-light-on-surface md:text-headline-lg">Know the numbers before you invest.</h2>
        <p className="mt-gutter-sm text-pretty font-body text-body-lg text-light-on-surface-variant">Estimate your investment, test three financial scenarios, understand the risks, and leave with a practical plan for your next decision.</p>
      </div>
      <div className="flex flex-col gap-2 sm:flex-row">
        <button id="assistant-download-report" type="button" data-assistant-report onClick={downloadReport} disabled={!result || loading || Boolean(error)} className="inline-flex items-center justify-center gap-2 rounded-full bg-light-primary px-gutter-lg py-3 font-body text-label-lg text-light-on-primary transition hover:-translate-y-0.5 hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-50"><Icon name="arrow_downward" className="h-4 w-4" />Download report</button>
        <button id="assistant-download-csv" type="button" onClick={downloadCsv} disabled={!result || loading || Boolean(error)} className="inline-flex items-center justify-center gap-2 rounded-full border border-light-outline-variant bg-light-surface-container-lowest px-gutter-lg py-3 font-body text-label-lg text-light-primary transition hover:bg-light-primary-container disabled:cursor-not-allowed disabled:opacity-50"><Icon name="format_quote" className="h-4 w-4" />Export CSV</button>
      </div>
    </div>

    <div className="grid grid-cols-1 items-start gap-gutter-xl lg:grid-cols-12">
      <aside className="rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-gutter-lg shadow-sm lg:col-span-5" aria-labelledby="assistant-assumptions-heading">
        <form onSubmit={analyze}>
          <div className="mb-gutter-lg"><h3 id="assistant-assumptions-heading" className="font-headline text-title-lg text-light-on-surface">Your business & assumptions</h3><p className="mt-1 font-body text-label-sm text-light-on-surface-variant">Prepopulated from your selected idea. Edit any value to test a new plan.</p></div>

          <label className="block" htmlFor="assistant-idea-select"><span className="input-label">Existing business information</span><select id="assistant-idea-select" value={idea?.id || ''} onChange={(event) => { const next = ideaOptions.find((item) => item.id === event.target.value); if (next) onSelectIdea?.(next) }} className="input-field"><option value="" disabled>Select an idea</option>{ideaOptions.map((item) => <option key={item.id} value={item.id}>{item.name} · {item.city}</option>)}</select></label>
          <p className="mt-2 font-body text-label-sm text-light-on-surface-variant">{idea ? `Using ${idea.name} · ${idea.category} · ${idea.city}` : 'Choose an idea or enter a custom plan below.'}</p>

          <div className="mt-gutter-lg grid grid-cols-1 gap-gutter-md sm:grid-cols-2">
            <TextField label="Business name" id="assistant-name" value={form.name} onChange={(value) => update('name', value)} />
            <label><span className="input-label">Category</span><select id="assistant-category" value={form.category} onChange={(event) => update('category', event.target.value)} className="input-field">{Object.keys(CATEGORIES).map((category) => <option key={category} value={category}>{category}</option>)}</select></label>
            <TextField label="City" id="assistant-city" value={form.city} onChange={(value) => update('city', value)} />
            <TextField label="Target customer" id="assistant-customer" value={form.targetCustomer} onChange={(value) => update('targetCustomer', value)} />
          </div>

          <fieldset className="mt-gutter-xl border-t border-light-outline-variant pt-gutter-lg">
            <legend className="pr-3 font-body text-title-md text-light-on-surface">Initial investment estimation</legend>
            <p className="mb-gutter-md font-body text-label-sm text-light-on-surface-variant">Your existing starting capital is preloaded as the reserve. Add one-time costs to refine the full estimate.</p>
            <div className="grid grid-cols-1 gap-gutter-md sm:grid-cols-2">
              <NumberField label="Equipment & setup (₹)" id="assistant-equipment" value={form.equipmentCost} onChange={(value) => updateNumber('equipmentCost', value)} />
              <NumberField label="Opening inventory (₹)" id="assistant-inventory" value={form.inventoryCost} onChange={(value) => updateNumber('inventoryCost', value)} />
              <NumberField label="Licences & compliance (₹)" id="assistant-license" value={form.licenseCost} onChange={(value) => updateNumber('licenseCost', value)} />
              <NumberField label="Launch marketing (₹)" id="assistant-marketing" value={form.marketingCost} onChange={(value) => updateNumber('marketingCost', value)} />
              <NumberField label="Working capital reserve (₹)" id="assistant-working-capital" value={form.workingCapitalReserve} onChange={(value) => updateNumber('workingCapitalReserve', value)} />
            </div>
          </fieldset>

          <fieldset className="mt-gutter-xl border-t border-light-outline-variant pt-gutter-lg">
            <legend className="pr-3 font-body text-title-md text-light-on-surface">Monthly revenue & expenses</legend>
            <p className="mb-gutter-md font-body text-label-sm text-light-on-surface-variant">Variable costs scale with orders; fixed costs remain monthly overhead.</p>
            <div className="grid grid-cols-1 gap-gutter-md sm:grid-cols-2">
              <NumberField label="Average order value (₹)" id="assistant-aov" value={form.averageOrderValue} min={1} onChange={(value) => updateNumber('averageOrderValue', value)} />
              <NumberField label="Cost per order (₹)" id="assistant-unit-cost" value={form.unitCost} onChange={(value) => updateNumber('unitCost', value)} />
              <NumberField label="Monthly orders" id="assistant-orders" value={form.monthlyOrders} onChange={(value) => updateNumber('monthlyOrders', value)} />
              <NumberField label="Monthly fixed costs (₹)" id="assistant-fixed-costs" value={form.monthlyFixedCosts} onChange={(value) => updateNumber('monthlyFixedCosts', value)} />
            </div>
          </fieldset>

          <button id="assistant-calculate" type="submit" className="mt-gutter-xl inline-flex w-full items-center justify-center gap-2 rounded-full bg-light-primary px-gutter-lg py-3 font-body text-label-lg text-light-on-primary transition hover:-translate-y-0.5 hover:opacity-95"><Icon name="sparkles" className="h-4 w-4" />{loading ? 'Calculating…' : 'Calculate feasibility'}</button>
          <p className="mt-gutter-sm font-body text-label-sm text-light-on-surface-variant" aria-live="polite">{loading ? 'Updating with the backend calculation engine…' : error ? error : 'Live backend calculations · values in Indian rupees'}</p>
        </form>
      </aside>

      <div className="min-w-0 lg:col-span-7">
        {error && !result ? <div className="rounded-xl border border-light-outline-variant bg-warning-container p-gutter-lg text-on-warning-container" role="alert"><h3 className="font-headline text-title-lg">We could not calculate this plan</h3><p className="mt-2 font-body text-body-md">{error}</p><button type="button" onClick={() => { setGuidanceRequested(true); setRefreshKey((current) => current + 1) }} className="mt-gutter-md rounded-full bg-light-primary px-gutter-lg py-2 font-body text-label-lg text-light-on-primary">Try again</button></div> : !result ? <div className="space-y-gutter-md" aria-label="Calculating financial feasibility"><div className="h-28 animate-pulse rounded-xl bg-light-surface-container-low" /><div className="grid grid-cols-2 gap-gutter-md">{[1, 2, 3, 4].map((item) => <div key={item} className="h-24 animate-pulse rounded-lg bg-light-surface-container-low" />)}</div><div className="h-80 animate-pulse rounded-xl bg-light-surface-container-low" /></div> : <motion.div key={`${expected.id}-${result.generatedAt || 'result'}`} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }} className="space-y-gutter-xl">
          <div className="flex flex-col justify-between gap-gutter-sm sm:flex-row sm:items-start"><div><span className="font-body text-label-sm uppercase tracking-wider text-light-secondary">Your feasibility review</span><h3 className="mt-1 font-headline text-headline-md text-light-on-surface">{result.inputs.name}</h3><p className="mt-1 font-body text-label-sm text-light-on-surface-variant">{result.inputs.category} · {result.inputs.city}{result.inputs.targetCustomer ? ` · For ${result.inputs.targetCustomer}` : ''}</p></div><span className={cx('self-start rounded-full px-3 py-1.5 font-body text-label-lg', riskClass(result.analysis.overallRisk))}>{isAiGuidance ? 'AI review' : 'Rule-based review'} · {result.analysis.overallRisk} risk</span></div>

          <div className="grid grid-cols-1 gap-gutter-md sm:grid-cols-2" aria-label="Feasibility summary">
            <SummaryCard id="assistant-initial-investment" label="Estimated initial investment" value={formatINR(result.initialInvestment)} icon="savings" />
            <SummaryCard id="assistant-monthly-profit" label="Expected month-one profit / loss" value={formatINR(firstMonth.profitLoss)} icon="currency_rupee" tone={firstMonth.profitLoss < 0 ? 'error' : 'primary'} />
            <SummaryCard id="assistant-break-even" label="Operating break-even" value={result.monthly.breakEvenOrders === null ? 'Not available' : `${result.monthly.breakEvenOrders.toLocaleString('en-IN')} orders`} icon="calculate" secondary />
            <SummaryCard id="assistant-roi" label="Expected 12-month ROI" value={percent(expected.roi)} icon="insights" secondary />
          </div>
          <div className="flex flex-col gap-2 rounded-md border border-light-outline-variant bg-light-surface-container-low p-gutter-md sm:flex-row sm:items-center sm:justify-between"><div><p className="font-body text-label-sm text-light-on-surface-variant">Investment recovery period</p><p id="assistant-recovery" className="mt-1 font-mono text-mono-md text-light-primary">{recovery(expected)}</p></div><p className="font-body text-label-sm text-light-on-surface-variant">Operating break-even: {expected.breakEvenMonth ? `Month ${expected.breakEvenMonth}` : 'not in 12 months'}</p></div>

          <section className="rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-gutter-lg shadow-sm" aria-labelledby="assistant-monthly-heading">
            <div className="flex items-start justify-between gap-gutter-sm"><div><h3 id="assistant-monthly-heading" className="font-headline text-title-lg text-light-on-surface">Monthly money snapshot</h3><p className="mt-1 font-body text-label-sm text-light-on-surface-variant">Expected case · month one</p></div><span className="font-mono text-mono-md text-light-primary">{firstMonth.orders.toLocaleString('en-IN')} orders</span></div>
            <div className="mt-gutter-md grid grid-cols-2 gap-gutter-md sm:grid-cols-3">
              <MonthlyValue label="Revenue" value={formatINR(firstMonth.revenue)} />
              <MonthlyValue label="Fixed expenses" value={formatINR(firstMonth.fixedCosts)} />
              <MonthlyValue label="Variable expenses" value={formatINR(firstMonth.variableCosts)} />
              <MonthlyValue label="Total expenses" value={formatINR(firstMonth.totalExpenses)} />
              <MonthlyValue label="Profit / loss" value={formatINR(firstMonth.profitLoss)} primary />
              <MonthlyValue label="Profit margin" value={percent(result.monthly.profitMargin)} />
            </div>
            <p className="mt-gutter-md border-t border-light-outline-variant pt-gutter-md font-body text-label-sm text-light-on-surface-variant">Contribution: {formatINR(result.monthly.contributionPerOrder)} per order · Operating break-even revenue: {result.monthly.breakEvenRevenue === null ? 'Not available' : formatINR(result.monthly.breakEvenRevenue)} · Suggested cash buffer: {formatINR(result.monthly.recommendedCashBuffer)}</p>
          </section>

          <section aria-labelledby="assistant-scenarios-heading">
            <div className="mb-gutter-md"><h3 id="assistant-scenarios-heading" className="font-headline text-title-lg text-light-on-surface">Conservative, expected & optimistic scenarios</h3><p className="mt-1 font-body text-label-sm text-light-on-surface-variant">Select a scenario to update both interactive charts and the monthly table.</p></div>
            <div className="grid grid-cols-1 gap-gutter-md sm:grid-cols-3" aria-label="Financial scenarios">
              {result.scenarios.map((scenario) => <button key={scenario.id} type="button" data-feasibility-scenario={scenario.id} aria-pressed={selectedScenario === scenario.id} onClick={() => setSelectedScenario(scenario.id)} className={cx('rounded-lg border p-gutter-md text-left transition hover:-translate-y-0.5', selectedScenario === scenario.id ? 'border-light-primary bg-light-primary-container shadow-sm' : 'border-light-outline-variant bg-light-surface-container-lowest hover:border-light-primary')}><span className="flex items-center justify-between gap-2"><span className="font-body text-title-md text-light-on-surface">{scenario.name}</span><span className={cx('h-2.5 w-2.5 rounded-full', selectedScenario === scenario.id ? 'bg-light-primary' : 'bg-light-outline-variant')} /></span><span className="mt-2 block font-mono text-mono-md text-light-primary">{formatINR(scenario.months[0].profitLoss)} <span className="font-body text-label-sm text-light-on-surface-variant">month 1</span></span><span className="mt-2 block font-body text-label-sm text-light-on-surface-variant">12-month P&amp;L: {formatINR(scenario.totals.profitLoss)}</span><span className="mt-1 block font-body text-label-sm text-light-on-surface-variant">12-month ROI: {percent(scenario.roi)}</span><span className="mt-1 block font-body text-label-sm text-light-on-surface-variant">{scenario.recoveryPeriod === null ? 'Recovery: not in 12 months' : `Recovery: ${scenario.recoveryPeriod} months`}</span></button>)}
            </div>
            <p className="mt-2 font-body text-label-sm text-light-on-surface-variant">Conservative: 75% orders, −2% monthly growth, 6% cost inflation · Expected: current orders, +4% growth, 3% inflation · Optimistic: 125% orders, +8% growth, 2% inflation.</p>
          </section>

          <section className="rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-gutter-lg shadow-sm" aria-labelledby="assistant-charts-heading">
            <div className="mb-gutter-md"><h3 id="assistant-charts-heading" className="font-headline text-title-lg text-light-on-surface">Interactive financial charts</h3><p className="mt-1 font-body text-label-sm text-light-on-surface-variant">Showing {selected.name.toLowerCase()} scenario · select any month for details</p></div>
            <FinancialFeasibilityCharts scenario={selected} />
          </section>

          <section className="rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-gutter-lg shadow-sm" aria-labelledby="assistant-risk-heading">
            <div className="flex flex-wrap items-start gap-gutter-sm"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-light-tertiary-container text-light-tertiary"><Icon name="sparkles" className="h-5 w-5" /></span><div className="min-w-0"><h3 id="assistant-risk-heading" className="font-headline text-title-lg text-light-on-surface">{isAiGuidance ? 'AI financial risk analysis' : 'Financial risk analysis'}</h3><p className="mt-1 font-body text-label-sm text-light-on-surface-variant">{isAiGuidance ? 'Generated by your configured AI provider from verified financial context' : 'Deterministic rule-based guidance · calculations remain backend-verified'}</p></div><span className="ml-auto shrink-0 rounded-full bg-light-surface-container-low px-3 py-1 font-body text-label-sm text-light-on-surface-variant">{guidanceLabel}</span></div>
            {guidance?.message && <p className="mt-gutter-sm rounded-md bg-light-surface-container-low p-gutter-sm font-body text-label-sm text-light-on-surface-variant" role="status">{guidance.message}</p>}
            <p id="assistant-risk-summary" className="mt-gutter-md rounded-md bg-light-tertiary-container p-gutter-md font-body text-body-md text-light-on-tertiary-container">{result.analysis.summary}</p>
            {result.analysis.risks.length ? <div className="mt-gutter-md space-y-gutter-sm">{result.analysis.risks.map((risk) => <article key={risk.id} data-risk-id={risk.id} className="rounded-md border border-light-outline-variant p-gutter-md"><div className="flex items-start justify-between gap-gutter-sm"><h4 className="font-body text-title-md text-light-on-surface">{risk.title}</h4><span className={cx('shrink-0 rounded-full px-2 py-1 font-body text-label-sm', riskClass(risk.severity))}>{risk.severity}</span></div><p className="mt-2 font-body text-body-md text-light-on-surface-variant">{risk.message}</p></article>)}</div> : <p className="mt-gutter-md font-body text-body-md text-light-on-surface-variant">No major financial red flags were detected in these assumptions.</p>}
            {result.analysis.positiveSignals.length > 0 && <div className="mt-gutter-md"><h4 className="font-body text-title-md text-light-on-surface">Positive signals</h4><ul className="mt-2 space-y-2">{result.analysis.positiveSignals.map((signal) => <li key={signal} className="flex items-start gap-2 font-body text-body-md text-light-on-surface-variant"><Icon name="check" className="mt-1 h-4 w-4 shrink-0 text-success" />{signal}</li>)}</ul></div>}
          </section>

          <section aria-labelledby="assistant-suggestions-heading">
            <div className="mb-gutter-md"><h3 id="assistant-suggestions-heading" className="font-headline text-title-lg text-light-on-surface">{isAiGuidance ? 'AI-generated cost-reduction suggestions' : 'Cost-reduction suggestions · rule-based fallback'}</h3><p className="mt-1 font-body text-label-sm text-light-on-surface-variant">Try an assumption to recalculate the complete plan. Savings are backend-calculated estimates, not guaranteed outcomes.</p></div>
            <div className="grid grid-cols-1 gap-gutter-md md:grid-cols-2">{result.analysis.costSuggestions.map((suggestion) => <article key={suggestion.id} data-cost-suggestion={suggestion.id} className="flex flex-col rounded-lg border border-light-outline-variant bg-light-surface-container-lowest p-gutter-md shadow-sm"><div className="flex items-start justify-between gap-gutter-sm"><h4 className="font-body text-title-md text-light-on-surface">{suggestion.title}</h4><Icon name="savings" className="h-5 w-5 shrink-0 text-light-secondary" /></div><p className="mt-2 flex-1 font-body text-body-md text-light-on-surface-variant">{suggestion.description}</p><p className="mt-gutter-sm font-body text-label-sm text-light-on-surface-variant">{suggestion.basis}</p><div className="mt-gutter-md grid grid-cols-2 gap-2 rounded-md bg-light-surface-container-low p-3"><div><p className="font-body text-label-sm text-light-on-surface-variant">Monthly saving</p><p className="mt-1 font-mono text-mono-md text-light-primary">{formatINR(suggestion.monthlySavings)}</p></div><div><p className="font-body text-label-sm text-light-on-surface-variant">Annual saving</p><p className="mt-1 font-mono text-mono-md text-light-primary">{formatINR(suggestion.annualSavings)}</p></div></div>{suggestion.input ? <button type="button" data-apply-suggestion={suggestion.id} onClick={() => applySuggestion(suggestion)} className="mt-gutter-md rounded-full border border-light-primary px-4 py-2 font-body text-label-lg text-light-primary transition hover:bg-light-primary-container">Try this assumption</button> : <p className="mt-gutter-md font-body text-label-sm text-light-on-surface-variant">Recalculate with actual pilot costs to quantify savings.</p>}</article>)}</div>
            <div className="mt-gutter-md rounded-md bg-light-surface-container-low p-gutter-md"><h4 className="font-body text-title-md text-light-on-surface">Recommended pilot actions</h4><ul className="mt-2 space-y-2">{result.analysis.nextSteps.map((step) => <li key={step} className="flex items-start gap-2 font-body text-body-md text-light-on-surface-variant"><Icon name="arrow_up_right" className="mt-1 h-4 w-4 shrink-0 text-light-primary" />{step}</li>)}</ul></div>
          </section>

          <section className="overflow-hidden rounded-xl border border-light-outline-variant bg-light-surface-container-lowest shadow-sm" aria-labelledby="assistant-table-heading">
            <div className="flex flex-col justify-between gap-gutter-sm p-gutter-lg sm:flex-row sm:items-center"><div><h3 id="assistant-table-heading" className="font-headline text-title-lg text-light-on-surface">Monthly projection</h3><p className="mt-1 font-body text-label-sm text-light-on-surface-variant">{selected.name} scenario · 12 months</p></div><button type="button" onClick={downloadCsv} disabled={loading || Boolean(error)} className="self-start rounded-full border border-light-outline-variant px-4 py-2 font-body text-label-lg text-light-primary hover:bg-light-primary-container disabled:cursor-not-allowed disabled:opacity-50">Download monthly data</button></div>
            <div className="overflow-x-auto"><table id="assistant-monthly-table" className="w-full min-w-[820px] border-collapse text-left"><thead className="bg-light-surface-container-low font-body text-label-sm text-light-on-surface-variant"><tr><th className="px-gutter-lg py-3">Month</th><th className="px-gutter-lg py-3">Orders</th><th className="px-gutter-lg py-3">Revenue</th><th className="px-gutter-lg py-3">Expenses</th><th className="px-gutter-lg py-3">Profit / loss</th><th className="px-gutter-lg py-3">Cash position</th></tr></thead><tbody className="divide-y divide-light-outline-variant font-body text-body-md">{selected.months.map((month) => <tr key={month.month}><td className="px-gutter-lg py-3 font-semibold text-light-on-surface">{month.label}</td><td className="px-gutter-lg py-3 tabular-nums">{month.orders.toLocaleString('en-IN')}</td><td className="px-gutter-lg py-3 tabular-nums">{formatINR(month.revenue)}</td><td className="px-gutter-lg py-3 tabular-nums">{formatINR(month.totalExpenses)}</td><td className={cx('px-gutter-lg py-3 tabular-nums', month.profitLoss < 0 ? 'text-error' : 'text-light-primary')}>{formatINR(month.profitLoss)}</td><td className="px-gutter-lg py-3 font-mono text-mono-md tabular-nums">{formatINR(month.cumulativeCashPosition)}</td></tr>)}</tbody></table></div>
          </section>
        </motion.div>}
        {error && result && <p className="mt-gutter-md rounded-md bg-warning-container p-gutter-md font-body text-label-lg text-on-warning-container" role="alert">{error} The previous analysis is shown; correct the inputs to recalculate and enable downloads.</p>}
        {notice && <p className="mt-gutter-md rounded-md bg-success-container p-gutter-md font-body text-label-lg text-on-success-container" role="status">{notice}</p>}
      </div>
    </div>

    <div className="mt-gutter-xl flex items-start gap-gutter-sm rounded-md bg-light-tertiary-container p-gutter-md text-light-on-tertiary-container"><Icon name="alert" className="mt-0.5 h-5 w-5 shrink-0" /><p className="font-body text-body-md"><strong>Planning estimate, not financial advice.</strong> {result?.methodology || 'All financial outputs are calculated by the backend.'} {result?.analysis.guidance?.message || 'AI narrative is qualitative; all financial values and quantified savings are calculated by the backend.'} Verify taxes, licences and assumptions with a qualified professional before investing.</p></div>
  </section>
}

function TextField({ label, id, value, onChange }) {
  return <label className="block" htmlFor={id}><span className="input-label">{label}</span><input id={id} type="text" value={value} onChange={(event) => onChange(event.target.value)} className="input-field" /></label>
}

function NumberField({ label, id, value, onChange, min = 0 }) {
  return <label className="block" htmlFor={id}><span className="input-label">{label}</span><input id={id} type="number" inputMode="numeric" min={min} step={1} value={value} onChange={(event) => onChange(event.target.value)} className="input-field tabular-nums" /></label>
}

function SummaryCard({ id, label, value, icon, tone = 'primary', secondary = false }) {
  return <div className="rounded-lg border border-light-outline-variant bg-light-surface-container-lowest p-gutter-md shadow-sm"><div className="flex items-start justify-between gap-gutter-sm"><p className="font-body text-label-sm text-light-on-surface-variant">{label}</p><Icon name={icon} className={cx('h-5 w-5 shrink-0', secondary ? 'text-light-secondary' : tone === 'error' ? 'text-error' : 'text-light-primary')} /></div><p id={id} className={cx('mt-gutter-sm font-mono text-mono-lg tabular-nums', tone === 'error' ? 'text-error' : secondary ? 'text-light-secondary' : 'text-light-primary')}>{value}</p></div>
}

function MonthlyValue({ label, value, primary = false }) {
  return <div className={cx('rounded-md p-3', primary ? 'bg-light-primary-container' : 'bg-light-surface-container-low')}><p className="font-body text-label-sm text-light-on-surface-variant">{label}</p><p className={cx('mt-1 font-mono text-mono-md tabular-nums', primary ? 'text-light-primary' : 'text-light-on-surface')}>{value}</p></div>
}
