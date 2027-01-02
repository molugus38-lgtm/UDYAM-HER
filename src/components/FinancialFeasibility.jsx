import React, { useEffect, useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { api } from '../api'
import { CATEGORIES } from '../../shared/data.js'
import { feasibilityInputsFromIdea } from '../../shared/feasibility.js'
import { cx, formatINR } from '../utils'
import { firstName } from '../personalization'
import { downloadFeasibilityCsv, downloadFeasibilityReport } from '../feasibilityReport'
import { Icon } from './UI'
import FinancialFeasibilityCharts from './FinancialFeasibilityCharts'
import BusinessTwinDecision from './BusinessTwinDecision'
import { useI18n } from '../i18n'

const SUBSECTIONS = [
  { id: 'financial-inputs', label: 'Financial Inputs' },
  { id: 'financial-dashboard', label: 'Financial Dashboard' },
  { id: 'ai-assistant', label: 'AI Financial Assistant' },
  { id: 'scenario-comparison', label: 'Scenario Comparison' },
  { id: 'download-report', label: 'Download Report' },
]

const percent = (value) => value === null || value === undefined ? 'Not available' : `${value}%`
const recovery = (scenario) => scenario?.recoveryPeriod === null || scenario?.recoveryPeriod === undefined
  ? 'Not within 12 months'
  : `${scenario.recoveryPeriod} months · Month ${scenario.recoveryMonth}`
const riskClass = (risk) => risk === 'High'
  ? 'bg-error-container text-on-error-container'
  : risk === 'Moderate'
    ? 'bg-warning-container text-on-warning-container'
    : 'bg-success-container text-on-success-container'

function inputsFor(idea, seed) {
  const source = seed ? { ...idea, ...seed } : idea
  if (seed && seed.averageOrderValue === undefined && seed.unitCost !== undefined && seed.profitPerOrder !== undefined) {
    source.averageOrderValue = Number(seed.unitCost) + Number(seed.profitPerOrder)
  }
  return feasibilityInputsFromIdea(source)
}

function plannerNextStep(result) {
  if (!result) return 'Calculate your plan to see a practical next move.'
  const expected = result.scenarios.find((scenario) => scenario.id === 'expected')
  const firstMonth = expected.months[0]
  if (firstMonth.profitLoss <= 0) return 'Your current contribution does not cover fixed costs. Try a cautious pilot or reduce monthly fixed costs before a full launch.'
  return `Your current numbers leave ${formatINR(firstMonth.profitLoss)} a month. Keep the ${formatINR(result.monthly.recommendedCashBuffer)} cash buffer before scaling.`
}

export default function FinancialFeasibility({
  idea = null,
  ideas = [],
  onSelectIdea,
  hidden = false,
  seed = null,
  onSimulate,
  onOpenFull,
  user = null,
}) {
  const { t } = useI18n()
  const [form, setForm] = useState(() => inputsFor(idea, seed))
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
    setForm(inputsFor(idea, seed))
    setResult(null)
    setError('')
    setSelectedScenario('expected')
    setGuidanceRequested(true)
    setNotice('')
  }, [idea, seed])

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
  const refreshGuidance = () => {
    setGuidanceRequested(true)
    setRefreshKey((current) => current + 1)
  }
  const analyze = (event) => {
    event.preventDefault()
    refreshGuidance()
  }
  const applySuggestion = (suggestion) => {
    if (!suggestion.input) return
    setForm((current) => ({ ...current, [suggestion.input]: suggestion.value }))
    setGuidanceRequested(false)
    setSelectedScenario('expected')
    setNotice(`Applied “${suggestion.title}”. The backend is recalculating your shared plan.`)
  }
  const usePreset = (type) => {
    if (!idea || !onSimulate) return
    const base = {
      ...idea,
      startingCapital: Number(idea.startingCapital) || form.workingCapitalReserve,
      monthlyOrders: Number(idea.monthlyOrders) || form.monthlyOrders,
    }
    if (type === 'pilot') {
      onSimulate({
        ...base,
        startingCapital: Math.max(1000, Math.round(base.startingCapital * 0.75)),
        monthlyOrders: Math.max(1, Math.round(base.monthlyOrders * 0.5)),
      })
      return
    }
    if (type === 'growth') {
      onSimulate({ ...base, monthlyOrders: Math.max(1, Math.round(base.monthlyOrders * 1.2)) })
      return
    }
    onSimulate(base)
  }
  const openFull = () => {
    onOpenFull?.({
      ...form,
      startingCapital: Number(form.workingCapitalReserve),
      profitPerOrder: Number(form.averageOrderValue) - Number(form.unitCost),
    })
  }
  const downloadReport = () => {
    if (!result || loading || error) return
    downloadFeasibilityReport(result)
    setNotice('Business Twin report downloaded. Open it to print or save as PDF.')
  }
  const downloadCsv = () => {
    if (!result || loading || error) return
    downloadFeasibilityCsv(result)
    setNotice('Monthly scenario data downloaded as CSV.')
  }
  const scrollToSubsection = (event, id) => {
    event.preventDefault()
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  const expected = result?.scenarios.find((scenario) => scenario.id === 'expected')
  const selected = result?.scenarios.find((scenario) => scenario.id === selectedScenario) || expected
  const firstMonth = expected?.months[0]
  const guidance = result?.analysis.guidance
  const isAiGuidance = guidance?.source === 'ai'
  const guidanceLabel = isAiGuidance
    ? `AI generated${guidance.provider ? ` · ${guidance.provider}` : ''}`
    : guidance?.status === 'not_requested' ? 'Rule-based preview' : 'Rule-based fallback'

  return <section id="financial-feasibility" role="tabpanel" aria-labelledby="tab-financial-feasibility" tabIndex={0} hidden={hidden} className="reveal-section mx-auto max-w-7xl px-gutter-md py-16 md:px-gutter-xl md:py-20">
    <div className="mb-gutter-xl max-w-3xl">
      <span className="font-body text-label-sm uppercase tracking-wider text-light-primary">{t('businessTwin.title', 'Business Twin')}</span>
      <h2 className="mt-gutter-xs text-balance font-headline text-headline-lg-mobile text-light-on-surface md:text-headline-lg">{t('businessTwin.title', 'Business Twin')} · {t('businessTwin.subtitle', 'Simulation & Testing')}</h2>
      <p className="mt-gutter-sm text-pretty font-body text-body-lg text-light-on-surface-variant">{t('businessTwin.description', 'Validate inputs, modify assumptions, simulate scenarios, compare outcomes, and decide your next step.')}</p>
    </div>

    <div data-business-twin-workflow aria-label="Business Twin workflow" className="mb-gutter-lg flex flex-wrap gap-2">{[['businessTwin.validate', 'Validate inputs'], ['businessTwin.modify', 'Modify'], ['businessTwin.simulate', 'Simulate'], ['businessTwin.compare', 'Compare scenarios'], ['businessTwin.decide', 'Decide']].map(([key, fallback], index) => <span key={key} className="inline-flex items-center gap-2 rounded-full bg-light-primary-container px-3 py-1.5 font-body text-label-sm text-light-on-primary-container"><span className="font-mono">{index + 1}</span>{t(key, fallback)}</span>)}</div>

    <nav aria-label="Business Twin subsections" className="mb-gutter-xl flex flex-wrap gap-2 rounded-xl border border-light-outline-variant bg-light-surface-container-low p-2">
      {SUBSECTIONS.map((item, index) => <a key={item.id} href={`#${item.id}`} onClick={(event) => scrollToSubsection(event, item.id)} className="inline-flex items-center gap-2 rounded-full bg-light-surface-container-lowest px-3 py-2 font-body text-label-lg text-light-primary transition hover:bg-light-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"><span className="grid h-5 w-5 place-items-center rounded-full bg-light-primary-container font-mono text-label-sm">{index + 1}</span>{item.label}</a>)}
    </nav>

    <FinancialInputs
      form={form}
      idea={idea}
      ideaOptions={ideaOptions}
      onSelectIdea={onSelectIdea}
      onUpdate={update}
      onUpdateNumber={updateNumber}
      onAnalyze={analyze}
      onUsePreset={usePreset}
      onSimulate={onSimulate}
      onOpenFull={openFull}
      result={result}
      loading={loading}
      error={error}
      user={user}
      nextStep={plannerNextStep(result)}
    />

    {error && !result ? <ResultError message={error} onRetry={refreshGuidance} /> : !result ? <ResultLoading /> : <motion.div key={result.generatedAt || 'feasibility-result'} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }} className="mt-gutter-xl space-y-gutter-xl">
      <FinancialDashboard result={result} selected={selected} firstMonth={firstMonth} isAiGuidance={isAiGuidance} />
      <AIFinancialAssistant
        result={result}
        guidance={guidance}
        isAiGuidance={isAiGuidance}
        guidanceLabel={guidanceLabel}
        onRefreshGuidance={refreshGuidance}
        onApplySuggestion={applySuggestion}
        loading={loading}
        error={error}
      />
      <ScenarioComparison
        result={result}
        selected={selected}
        selectedScenario={selectedScenario}
        onSelectScenario={setSelectedScenario}
      />
      <DownloadReport
        result={result}
        onDownloadReport={downloadReport}
        onDownloadCsv={downloadCsv}
        loading={loading}
        error={error}
      />
    </motion.div>}

    {result && <BusinessTwinDecision result={result} form={form} selectedScenario={selectedScenario} />}

    {error && result && <p className="mt-gutter-md rounded-md bg-warning-container p-gutter-md font-body text-label-lg text-on-warning-container" role="alert">{error} The previous shared analysis is shown; correct the inputs to recalculate and enable downloads.</p>}
    {notice && <p className="mt-gutter-md rounded-md bg-success-container p-gutter-md font-body text-label-lg text-on-success-container" role="status">{notice}</p>}
  </section>
}

function FinancialInputs({ form, idea, ideaOptions, onSelectIdea, onUpdate, onUpdateNumber, onAnalyze, onUsePreset, onSimulate, onOpenFull, result, loading, error, user, nextStep }) {
  return <section id="financial-inputs" aria-labelledby="financial-inputs-heading" className="scroll-mt-24 rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-gutter-lg shadow-sm">
    <SubsectionHeading number="1" title="Financial Inputs" id="financial-inputs-heading" description="Prepopulated from your selected idea. Edit any value to update the entire feasibility workspace." />
    <div className="mt-gutter-xl grid grid-cols-1 items-start gap-gutter-xl lg:grid-cols-12">
      <aside className="lg:col-span-7" aria-labelledby="assistant-assumptions-heading">
        <form onSubmit={onAnalyze}>
          <div className="mb-gutter-lg"><h3 id="assistant-assumptions-heading" className="font-headline text-title-lg text-light-on-surface">Your business & assumptions</h3><p className="mt-1 font-body text-label-sm text-light-on-surface-variant">These inputs feed the dashboard, AI assistant, scenarios, and downloads.</p></div>

          <label className="block" htmlFor="assistant-idea-select"><span className="input-label">Existing business information</span><select id="assistant-idea-select" value={idea?.id || ''} onChange={(event) => { const next = ideaOptions.find((item) => item.id === event.target.value); if (next) onSelectIdea?.(next) }} className="input-field"><option value="" disabled>Select an idea</option>{ideaOptions.map((item) => <option key={item.id} value={item.id}>{item.name} · {item.city}</option>)}</select></label>
          <p className="mt-2 font-body text-label-sm text-light-on-surface-variant">{idea ? `Using ${idea.name} · ${idea.category} · ${idea.city}` : 'Choose an idea or enter a custom plan below.'}</p>

          <div className="mt-gutter-lg grid grid-cols-1 gap-gutter-md sm:grid-cols-2">
            <TextField label="Business name" id="assistant-name" value={form.name} onChange={(value) => onUpdate('name', value)} />
            <label><span className="input-label">Category</span><select id="assistant-category" value={form.category} onChange={(event) => onUpdate('category', event.target.value)} className="input-field">{Object.keys(CATEGORIES).map((category) => <option key={category} value={category}>{category}</option>)}</select></label>
            <TextField label="City" id="assistant-city" value={form.city} onChange={(value) => onUpdate('city', value)} />
            <TextField label="Target customer" id="assistant-customer" value={form.targetCustomer} onChange={(value) => onUpdate('targetCustomer', value)} />
          </div>

          <fieldset className="mt-gutter-xl border-t border-light-outline-variant pt-gutter-lg">
            <legend className="pr-3 font-body text-title-md text-light-on-surface">Startup investment estimation</legend>
            <p className="mb-gutter-md font-body text-label-sm text-light-on-surface-variant">Your existing starting capital is preloaded as the reserve. Add one-time costs to refine the full estimate.</p>
            <div className="grid grid-cols-1 gap-gutter-md sm:grid-cols-2">
              <NumberField label="Equipment & setup (₹)" id="assistant-equipment" value={form.equipmentCost} onChange={(value) => onUpdateNumber('equipmentCost', value)} />
              <NumberField label="Opening inventory (₹)" id="assistant-inventory" value={form.inventoryCost} onChange={(value) => onUpdateNumber('inventoryCost', value)} />
              <NumberField label="Licences & compliance (₹)" id="assistant-license" value={form.licenseCost} onChange={(value) => onUpdateNumber('licenseCost', value)} />
              <NumberField label="Launch marketing (₹)" id="assistant-marketing" value={form.marketingCost} onChange={(value) => onUpdateNumber('marketingCost', value)} />
              <NumberField label="Working capital reserve (₹)" id="assistant-working-capital" value={form.workingCapitalReserve} onChange={(value) => onUpdateNumber('workingCapitalReserve', value)} />
            </div>
          </fieldset>

          <fieldset className="mt-gutter-xl border-t border-light-outline-variant pt-gutter-lg">
            <legend className="pr-3 font-body text-title-md text-light-on-surface">Monthly revenue & expenses</legend>
            <p className="mb-gutter-md font-body text-label-sm text-light-on-surface-variant">Variable costs scale with orders; fixed costs remain monthly overhead.</p>
            <div className="grid grid-cols-1 gap-gutter-md sm:grid-cols-2">
              <NumberField label="Average order value (₹)" id="assistant-aov" value={form.averageOrderValue} min={1} onChange={(value) => onUpdateNumber('averageOrderValue', value)} />
              <NumberField label="Cost per order (₹)" id="assistant-unit-cost" value={form.unitCost} onChange={(value) => onUpdateNumber('unitCost', value)} />
              <NumberField label="Monthly orders" id="assistant-orders" value={form.monthlyOrders} onChange={(value) => onUpdateNumber('monthlyOrders', value)} />
              <NumberField label="Monthly fixed costs (₹)" id="assistant-fixed-costs" value={form.monthlyFixedCosts} onChange={(value) => onUpdateNumber('monthlyFixedCosts', value)} />
            </div>
          </fieldset>

          <button id="assistant-calculate" type="submit" className="mt-gutter-xl inline-flex w-full items-center justify-center gap-2 rounded-full bg-light-primary px-gutter-lg py-3 font-body text-label-lg text-light-on-primary transition hover:-translate-y-0.5 hover:opacity-95"><Icon name="sparkles" className="h-4 w-4" />{loading ? 'Calculating…' : 'Calculate feasibility'}</button>
          <p className="mt-gutter-sm font-body text-label-sm text-light-on-surface-variant" aria-live="polite">{loading ? 'Updating the shared backend dataset…' : error ? error : 'Live backend calculations · values in Indian rupees'}</p>
        </form>
      </aside>

      <div className="space-y-gutter-md lg:col-span-5">
        <div className="rounded-lg border border-light-outline-variant bg-light-primary-container p-gutter-lg text-light-on-primary-container">
          <span className="font-body text-label-sm uppercase tracking-wider">One shared financial dataset</span>
          <h3 className="mt-1 font-headline text-title-md">Same inputs. Same calculated results.</h3>
          <p className="mt-2 font-body text-body-md">The dashboard and AI assistant both read the latest backend feasibility result, so their numbers stay aligned.</p>
          <dl className="mt-gutter-md grid grid-cols-2 gap-gutter-sm border-t border-light-outline-variant pt-gutter-md font-body text-label-sm">
            <div><dt>Working capital</dt><dd className="mt-1 font-mono text-mono-md">{formatINR(form.workingCapitalReserve)}</dd></div>
            <div><dt>Monthly orders</dt><dd className="mt-1 font-mono text-mono-md">{Number(form.monthlyOrders).toLocaleString('en-IN')}</dd></div>
            <div><dt>Fixed costs</dt><dd className="mt-1 font-mono text-mono-md">{formatINR(form.monthlyFixedCosts)}</dd></div>
            <div><dt>Cost per order</dt><dd className="mt-1 font-mono text-mono-md">{formatINR(form.unitCost)}</dd></div>
          </dl>
          {result && <div className="mt-gutter-md rounded-md bg-light-surface-container-lowest p-gutter-md"><p className="font-body text-label-sm">Latest calculated investment</p><p className="mt-1 font-mono text-mono-md">{formatINR(result.initialInvestment)}</p><p className="mt-2 font-body text-label-sm">Latest month-one P&amp;L</p><p className="mt-1 font-mono text-mono-md">{formatINR(result.scenarios.find((scenario) => scenario.id === 'expected').months[0].profitLoss)}</p></div>}
        </div>

        {user?.name && <p id="finance-founder-greeting" className="font-body text-label-lg text-light-primary">Founder lens for {firstName(user)} · your shared financial dataset</p>}
        {idea && onSimulate && <div id="finance-personalization"><p className="font-body text-label-sm text-light-on-surface-variant">Start from your existing idea</p><div className="mt-2 flex flex-wrap gap-2"><button type="button" data-finance-preset="idea" onClick={() => onUsePreset('idea')} className="rounded-full bg-light-primary px-4 py-2 font-body text-label-lg text-light-on-primary">Use my idea</button><button type="button" data-finance-preset="pilot" onClick={() => onUsePreset('pilot')} className="rounded-full border border-light-outline-variant bg-light-surface-container-lowest px-4 py-2 font-body text-label-lg text-light-primary">Cautious pilot</button><button type="button" data-finance-preset="growth" onClick={() => onUsePreset('growth')} className="rounded-full border border-light-outline-variant bg-light-surface-container-lowest px-4 py-2 font-body text-label-lg text-light-primary">Growth +20% orders</button></div></div>}
        {onOpenFull && <button id="open-financial-projections" type="button" onClick={onOpenFull} className="inline-flex items-center justify-center gap-2 self-start rounded-full bg-light-primary px-gutter-lg py-3 font-body text-label-lg text-light-on-primary transition hover:-translate-y-0.5 hover:opacity-95">Open Financial Planning &amp; Projections<Icon name="arrow_up_right" className="h-4 w-4" /></button>}
        <div className="flex items-start gap-gutter-sm rounded-md bg-light-tertiary-container p-gutter-md text-light-on-tertiary-container"><Icon name="savings" className="h-5 w-5 shrink-0" /><p className="font-body text-body-md"><strong>UDYAM HER Rule of Thumb:</strong> Keep at least 3 months of fixed costs as a cash buffer.</p></div>
        <div id="finance-next-step" className="rounded-md border border-light-outline-variant bg-light-surface-container-low p-gutter-md" aria-live="polite"><p className="font-body text-label-sm font-semibold text-light-primary">Your next best move</p><p className="mt-1 font-body text-body-md text-light-on-surface-variant">{nextStep}</p></div>
      </div>
    </div>
  </section>
}

function FinancialDashboard({ result, selected, firstMonth, isAiGuidance }) {
  const expected = result.scenarios.find((scenario) => scenario.id === 'expected')
  return <section id="financial-dashboard" aria-labelledby="financial-dashboard-heading" className="scroll-mt-24 space-y-gutter-xl">
    <SubsectionHeading number="2" title="Financial Dashboard" id="financial-dashboard-heading" description="Investment, monthly performance, break-even, ROI, recovery, and interactive charts from the shared result." />
    <div className="flex flex-col justify-between gap-gutter-sm sm:flex-row sm:items-start"><div><span className="font-body text-label-sm uppercase tracking-wider text-light-secondary">Your calculated feasibility review</span><h3 className="mt-1 font-headline text-headline-md text-light-on-surface">{result.inputs.name}</h3><p className="mt-1 font-body text-label-sm text-light-on-surface-variant">{result.inputs.category} · {result.inputs.city}{result.inputs.targetCustomer ? ` · For ${result.inputs.targetCustomer}` : ''}</p></div><span className={cx('self-start rounded-full px-3 py-1.5 font-body text-label-lg', riskClass(result.analysis.overallRisk))}>{isAiGuidance ? 'AI review' : 'Rule-based review'} · {result.analysis.overallRisk} risk</span></div>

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

    <section className="rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-gutter-lg shadow-sm" aria-labelledby="assistant-charts-heading">
      <div className="mb-gutter-md"><h3 id="assistant-charts-heading" className="font-headline text-title-lg text-light-on-surface">Interactive financial charts</h3><p className="mt-1 font-body text-label-sm text-light-on-surface-variant">Showing {selected.name.toLowerCase()} scenario · select any month for details. Choose another scenario below to update these charts.</p></div>
      <FinancialFeasibilityCharts scenario={selected} />
    </section>
  </section>
}

function AIFinancialAssistant({ result, guidance, isAiGuidance, guidanceLabel, onRefreshGuidance, onApplySuggestion, loading, error }) {
  return <section id="ai-assistant" aria-labelledby="ai-financial-assistant-heading" className="scroll-mt-24 space-y-gutter-xl">
    <SubsectionHeading number="3" title="AI Financial Assistant" id="ai-financial-assistant-heading" description="Explains the same calculated dashboard result, identifies financial risks, and suggests cost-saving improvements." />
    <div className="flex flex-wrap items-center justify-between gap-gutter-sm"><p className="font-body text-label-sm text-light-on-surface-variant">Guidance source: {guidanceLabel}</p><button id="assistant-refresh-guidance" type="button" onClick={onRefreshGuidance} disabled={loading || Boolean(error)} className="inline-flex items-center gap-2 rounded-full border border-light-primary px-4 py-2 font-body text-label-lg text-light-primary transition hover:bg-light-primary-container disabled:cursor-not-allowed disabled:opacity-50"><Icon name="sparkles" className="h-4 w-4" />{loading ? 'Updating…' : 'Refresh AI explanation'}</button></div>

    <section className="rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-gutter-lg shadow-sm" aria-labelledby="assistant-risk-heading">
      <div className="flex flex-wrap items-start gap-gutter-sm"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-light-tertiary-container text-light-tertiary"><Icon name="sparkles" className="h-5 w-5" /></span><div className="min-w-0"><h3 id="assistant-risk-heading" className="font-headline text-title-lg text-light-on-surface">{isAiGuidance ? 'AI financial risk analysis' : 'Financial risk analysis'}</h3><p className="mt-1 font-body text-label-sm text-light-on-surface-variant">{isAiGuidance ? 'Generated by your configured AI provider from the verified shared result' : 'Deterministic rule-based guidance · calculations remain backend-verified'}</p></div><span className="ml-auto shrink-0 rounded-full bg-light-surface-container-low px-3 py-1 font-body text-label-sm text-light-on-surface-variant">{guidanceLabel}</span></div>
      {guidance?.message && <p className="mt-gutter-sm rounded-md bg-light-surface-container-low p-gutter-sm font-body text-label-sm text-light-on-surface-variant" role="status">{guidance.message}</p>}
      <p id="assistant-risk-summary" className="mt-gutter-md rounded-md bg-light-tertiary-container p-gutter-md font-body text-body-md text-light-on-tertiary-container">{result.analysis.summary}</p>
      {result.analysis.risks.length ? <div className="mt-gutter-md space-y-gutter-sm">{result.analysis.risks.map((risk) => <article key={risk.id} data-risk-id={risk.id} className="rounded-md border border-light-outline-variant p-gutter-md"><div className="flex items-start justify-between gap-gutter-sm"><h4 className="font-body text-title-md text-light-on-surface">{risk.title}</h4><span className={cx('shrink-0 rounded-full px-2 py-1 font-body text-label-sm', riskClass(risk.severity))}>{risk.severity}</span></div><p className="mt-2 font-body text-body-md text-light-on-surface-variant">{risk.message}</p></article>)}</div> : <p className="mt-gutter-md font-body text-body-md text-light-on-surface-variant">No major financial red flags were detected in these assumptions.</p>}
      {result.analysis.positiveSignals.length > 0 && <div className="mt-gutter-md"><h4 className="font-body text-title-md text-light-on-surface">Positive signals</h4><ul className="mt-2 space-y-2">{result.analysis.positiveSignals.map((signal) => <li key={signal} className="flex items-start gap-2 font-body text-body-md text-light-on-surface-variant"><Icon name="check" className="mt-1 h-4 w-4 shrink-0 text-success" />{signal}</li>)}</ul></div>}
    </section>

    <section aria-labelledby="assistant-suggestions-heading">
      <div className="mb-gutter-md"><h3 id="assistant-suggestions-heading" className="font-headline text-title-lg text-light-on-surface">{isAiGuidance ? 'AI-generated cost-reduction suggestions' : 'Cost-reduction suggestions · rule-based fallback'}</h3><p className="mt-1 font-body text-label-sm text-light-on-surface-variant">Try an assumption to recalculate the complete shared plan. Savings are backend-calculated estimates, not guaranteed outcomes.</p></div>
      <div className="grid grid-cols-1 gap-gutter-md md:grid-cols-2">{result.analysis.costSuggestions.map((suggestion) => <article key={suggestion.id} data-cost-suggestion={suggestion.id} className="flex flex-col rounded-lg border border-light-outline-variant bg-light-surface-container-lowest p-gutter-md shadow-sm"><div className="flex items-start justify-between gap-gutter-sm"><h4 className="font-body text-title-md text-light-on-surface">{suggestion.title}</h4><Icon name="savings" className="h-5 w-5 shrink-0 text-light-secondary" /></div><p className="mt-2 flex-1 font-body text-body-md text-light-on-surface-variant">{suggestion.description}</p><p className="mt-gutter-sm font-body text-label-sm text-light-on-surface-variant">{suggestion.basis}</p><div className="mt-gutter-md grid grid-cols-2 gap-2 rounded-md bg-light-surface-container-low p-3"><div><p className="font-body text-label-sm text-light-on-surface-variant">Monthly saving</p><p className="mt-1 font-mono text-mono-md text-light-primary">{formatINR(suggestion.monthlySavings)}</p></div><div><p className="font-body text-label-sm text-light-on-surface-variant">Annual saving</p><p className="mt-1 font-mono text-mono-md text-light-primary">{formatINR(suggestion.annualSavings)}</p></div></div>{suggestion.input ? <button type="button" data-apply-suggestion={suggestion.id} onClick={() => onApplySuggestion(suggestion)} className="mt-gutter-md rounded-full border border-light-primary px-4 py-2 font-body text-label-lg text-light-primary transition hover:bg-light-primary-container">Try this assumption</button> : <p className="mt-gutter-md font-body text-label-sm text-light-on-surface-variant">Recalculate with actual pilot costs to quantify savings.</p>}</article>)}</div>
      <div className="mt-gutter-md rounded-md bg-light-surface-container-low p-gutter-md"><h4 className="font-body text-title-md text-light-on-surface">Recommended pilot actions</h4><ul className="mt-2 space-y-2">{result.analysis.nextSteps.map((step) => <li key={step} className="flex items-start gap-2 font-body text-body-md text-light-on-surface-variant"><Icon name="arrow_up_right" className="mt-1 h-4 w-4 shrink-0 text-light-primary" />{step}</li>)}</ul></div>
    </section>
  </section>
}

function ScenarioComparison({ result, selected, selectedScenario, onSelectScenario }) {
  return <section id="scenario-comparison" aria-labelledby="scenario-comparison-heading" className="scroll-mt-24 space-y-gutter-xl">
    <SubsectionHeading number="4" title="Scenario Comparison" id="scenario-comparison-heading" description="Compare conservative, expected, and optimistic cases. Selecting a scenario updates the dashboard charts and this monthly table." />
    <div className="grid grid-cols-1 gap-gutter-md sm:grid-cols-3" aria-label="Financial scenarios">
      {result.scenarios.map((scenario) => <button key={scenario.id} type="button" data-feasibility-scenario={scenario.id} aria-pressed={selectedScenario === scenario.id} onClick={() => onSelectScenario(scenario.id)} className={cx('rounded-lg border p-gutter-md text-left transition hover:-translate-y-0.5', selectedScenario === scenario.id ? 'border-light-primary bg-light-primary-container shadow-sm' : 'border-light-outline-variant bg-light-surface-container-lowest hover:border-light-primary')}><span className="flex items-center justify-between gap-2"><span className="font-body text-title-md text-light-on-surface">{scenario.name}</span><span className={cx('h-2.5 w-2.5 rounded-full', selectedScenario === scenario.id ? 'bg-light-primary' : 'bg-light-outline-variant')} /></span><span className="mt-2 block font-mono text-mono-md text-light-primary">{formatINR(scenario.months[0].profitLoss)} <span className="font-body text-label-sm text-light-on-surface-variant">month 1</span></span><span className="mt-2 block font-body text-label-sm text-light-on-surface-variant">12-month P&amp;L: {formatINR(scenario.totals.profitLoss)}</span><span className="mt-1 block font-body text-label-sm text-light-on-surface-variant">12-month ROI: {percent(scenario.roi)}</span><span className="mt-1 block font-body text-label-sm text-light-on-surface-variant">{scenario.recoveryPeriod === null ? 'Recovery: not in 12 months' : `Recovery: ${scenario.recoveryPeriod} months`}</span></button>)}
    </div>
    <p className="font-body text-label-sm text-light-on-surface-variant">Conservative: 75% orders, −2% monthly growth, 6% cost inflation · Expected: current orders, +4% growth, 3% inflation · Optimistic: 125% orders, +8% growth, 2% inflation.</p>

    <section className="overflow-hidden rounded-xl border border-light-outline-variant bg-light-surface-container-lowest shadow-sm" aria-labelledby="assistant-table-heading">
      <div className="flex flex-col justify-between gap-gutter-sm p-gutter-lg sm:flex-row sm:items-center"><div><h3 id="assistant-table-heading" className="font-headline text-title-lg text-light-on-surface">Monthly projection</h3><p className="mt-1 font-body text-label-sm text-light-on-surface-variant">{selected.name} scenario · 12 months</p></div><span className="font-body text-label-sm text-light-on-surface-variant">Shared backend data</span></div>
      <div className="overflow-x-auto"><table id="assistant-monthly-table" className="w-full min-w-[820px] border-collapse text-left"><thead className="bg-light-surface-container-low font-body text-label-sm text-light-on-surface-variant"><tr><th className="px-gutter-lg py-3">Month</th><th className="px-gutter-lg py-3">Orders</th><th className="px-gutter-lg py-3">Revenue</th><th className="px-gutter-lg py-3">Expenses</th><th className="px-gutter-lg py-3">Profit / loss</th><th className="px-gutter-lg py-3">Cash position</th></tr></thead><tbody className="divide-y divide-light-outline-variant font-body text-body-md">{selected.months.map((month) => <tr key={month.month}><td className="px-gutter-lg py-3 font-semibold text-light-on-surface">{month.label}</td><td className="px-gutter-lg py-3 tabular-nums">{month.orders.toLocaleString('en-IN')}</td><td className="px-gutter-lg py-3 tabular-nums">{formatINR(month.revenue)}</td><td className="px-gutter-lg py-3 tabular-nums">{formatINR(month.totalExpenses)}</td><td className={cx('px-gutter-lg py-3 tabular-nums', month.profitLoss < 0 ? 'text-error' : 'text-light-primary')}>{formatINR(month.profitLoss)}</td><td className="px-gutter-lg py-3 font-mono text-mono-md tabular-nums">{formatINR(month.cumulativeCashPosition)}</td></tr>)}</tbody></table></div>
    </section>
  </section>
}

function DownloadReport({ result, onDownloadReport, onDownloadCsv, loading, error }) {
  const disabled = !result || loading || Boolean(error)
  return <section id="download-report" aria-labelledby="download-report-heading" className="scroll-mt-24 rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-gutter-lg shadow-sm">
    <SubsectionHeading number="5" title="Download Report" id="download-report-heading" description="Take the same calculated results, AI guidance, scenarios, and monthly projections with you." />
    <div className="mt-gutter-xl grid grid-cols-1 gap-gutter-md md:grid-cols-2">
      <article className="rounded-lg border border-light-outline-variant bg-light-surface-container-low p-gutter-lg"><Icon name="arrow_downward" className="h-6 w-6 text-light-primary" /><h3 className="mt-2 font-headline text-title-md text-light-on-surface">Business Twin report</h3><p className="mt-2 font-body text-body-md text-light-on-surface-variant">A portable HTML report with inputs, dashboard metrics, AI guidance, scenarios, and monthly projections. Open it to print or save as PDF.</p><button id="assistant-download-report" type="button" data-assistant-report onClick={onDownloadReport} disabled={disabled} className="mt-gutter-md inline-flex items-center justify-center gap-2 rounded-full bg-light-primary px-gutter-lg py-3 font-body text-label-lg text-light-on-primary transition hover:-translate-y-0.5 hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-50"><Icon name="arrow_downward" className="h-4 w-4" />Download report</button></article>
      <article className="rounded-lg border border-light-outline-variant bg-light-surface-container-low p-gutter-lg"><Icon name="format_quote" className="h-6 w-6 text-light-secondary" /><h3 className="mt-2 font-headline text-title-md text-light-on-surface">Monthly scenario data</h3><p className="mt-2 font-body text-body-md text-light-on-surface-variant">Download all three scenarios as CSV for further analysis in a spreadsheet.</p><button id="assistant-download-csv" type="button" onClick={onDownloadCsv} disabled={disabled} className="mt-gutter-md inline-flex items-center justify-center gap-2 rounded-full border border-light-outline-variant bg-light-surface-container-lowest px-gutter-lg py-3 font-body text-label-lg text-light-primary transition hover:bg-light-primary-container disabled:cursor-not-allowed disabled:opacity-50"><Icon name="format_quote" className="h-4 w-4" />Export CSV</button></article>
    </div>
    <div className="mt-gutter-xl flex items-start gap-gutter-sm rounded-md bg-light-tertiary-container p-gutter-md text-light-on-tertiary-container"><Icon name="alert" className="mt-0.5 h-5 w-5 shrink-0" /><p className="font-body text-body-md"><strong>Planning estimate, not financial advice.</strong> {result.methodology} {result.analysis.guidance?.message || 'AI narrative is qualitative; all financial values and quantified savings are calculated by the backend.'} Verify taxes, licences and assumptions with a qualified professional before investing.</p></div>
  </section>
}

function SubsectionHeading({ number, title, id, description }) {
  return <div className="flex items-start gap-gutter-sm"><span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-light-primary font-mono text-label-lg text-light-on-primary">{number}</span><div><h3 id={id} className="font-headline text-headline-md text-light-on-surface">{title}</h3><p className="mt-1 max-w-3xl font-body text-label-sm text-light-on-surface-variant">{description}</p></div></div>
}

function ResultError({ message, onRetry }) {
  return <div className="mt-gutter-xl rounded-xl border border-light-outline-variant bg-warning-container p-gutter-lg text-on-warning-container" role="alert"><h3 className="font-headline text-title-lg">We could not calculate this plan</h3><p className="mt-2 font-body text-body-md">{message}</p><button type="button" onClick={onRetry} className="mt-gutter-md rounded-full bg-light-primary px-gutter-lg py-2 font-body text-label-lg text-light-on-primary">Try again</button></div>
}

function ResultLoading() {
  return <div className="mt-gutter-xl space-y-gutter-md" aria-label="Calculating Business Twin simulation"><div className="h-28 animate-pulse rounded-xl bg-light-surface-container-low" /><div className="grid grid-cols-2 gap-gutter-md">{[1, 2, 3, 4].map((item) => <div key={item} className="h-24 animate-pulse rounded-lg bg-light-surface-container-low" />)}</div><div className="h-80 animate-pulse rounded-xl bg-light-surface-container-low" /></div>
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
