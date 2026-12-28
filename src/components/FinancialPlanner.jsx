import React, { useEffect, useState } from 'react'
import { api } from '../api'
import { DEFAULT_FINANCE } from '../data'
import { firstName } from '../personalization'
import { formatINR } from '../utils'
import { Icon } from './UI'

function preview(values) {
  const monthlyContribution = values.profitPerOrder * values.monthlyOrders
  const monthlySurplus = monthlyContribution - values.monthlyFixedCosts
  return {
    ...values,
    monthlyContribution,
    monthlySurplus,
    recommendedBuffer: values.monthlyFixedCosts * 3,
    breakevenMonths: monthlySurplus > 0 ? Number((values.startingCapital / monthlySurplus).toFixed(1)) : null,
  }
}

export default function FinancialPlanner({ seed = null, onOpenFull, hidden = false, idea = null, onSimulate, user = null }) {
  const [form, setForm] = useState(DEFAULT_FINANCE)
  const [result, setResult] = useState(() => preview(DEFAULT_FINANCE))
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!seed) return
    const next = { ...DEFAULT_FINANCE, ...seed }
    setForm(next)
    setResult(preview(next))
  }, [seed])

  useEffect(() => {
    let active = true
    setLoading(true)
    const timer = window.setTimeout(() => {
      api.post('/api/financial/simulate', form)
        .then((data) => { if (active) { setResult(data.result); setError('') } })
        .catch((caught) => { if (active) setError(caught.message) })
        .finally(() => { if (active) setLoading(false) })
    }, 250)
    return () => { active = false; window.clearTimeout(timer) }
  }, [form])

  const update = (key, value) => {
    const next = { ...form, [key]: Number(value) }
    setForm(next)
    setResult(preview(next))
    setError('')
  }

  const usePreset = (type) => {
    if (!idea || !onSimulate) return
    if (type === 'pilot') {
      onSimulate({
        ...idea,
        startingCapital: Math.max(1000, Math.round((Number(idea.startingCapital) || 0) * 0.75)),
        monthlyOrders: Math.max(1, Math.round((Number(idea.monthlyOrders) || 0) * 0.5)),
      })
      return
    }
    if (type === 'growth') {
      onSimulate({ ...idea, monthlyOrders: Math.max(1, Math.round((Number(idea.monthlyOrders) || 0) * 1.2)) })
      return
    }
    onSimulate(idea)
  }

  const nextStep = result.monthlySurplus <= 0
    ? 'Your current contribution does not cover fixed costs. Try the cautious pilot or reduce monthly fixed costs before a full launch.'
    : `Your current numbers leave ${formatINR(result.monthlySurplus)} a month. Keep the ${formatINR(result.recommendedBuffer)} cash buffer before scaling.`

  return (
    <section id="financial-planning" role="tabpanel" aria-labelledby="tab-financial-planning" tabIndex={0} hidden={hidden} className="reveal-section mx-auto max-w-7xl px-gutter-md py-16 md:px-gutter-xl md:py-20">
      <div className="grid grid-cols-1 items-start gap-gutter-xl lg:grid-cols-12">
        <div className="flex flex-col gap-gutter-md lg:col-span-5">
          <span className="font-body text-label-sm uppercase tracking-wider text-light-secondary">Financial Planning</span>
          <h2 className="text-balance font-headline text-headline-lg-mobile text-light-on-surface md:text-headline-lg">Know your break-even month before spending.</h2>
          <p className="text-pretty font-body text-body-lg text-light-on-surface-variant">Adjust your starting capital, monthly expenses, and expected sales volume to see when your business turns cash-flow positive. Use your current idea as the starting point, then test a more cautious or growth-oriented path.</p>
          {user?.name && <p id="finance-founder-greeting" className="font-body text-label-lg text-light-primary">Founder lens for {firstName(user)} · your idea, your assumptions</p>}

          <div id="finance-personalization" className="rounded-md border border-light-outline-variant bg-light-primary-container p-gutter-md text-light-on-primary-container">
            <span className="font-body text-label-sm uppercase tracking-wider">Your idea lens</span>
            <h3 className="mt-1 font-headline text-title-md">{idea ? idea.name : 'A flexible starting plan'}</h3>
            <p className="mt-1 font-body text-body-md">{idea ? `${idea.category} · ${idea.city}${idea.targetCustomer ? ` · For ${idea.targetCustomer}` : ''}` : 'Select an idea in the Validation Lab to personalize these presets.'}</p>
            <div className="mt-gutter-md flex flex-wrap gap-2">
              <button type="button" data-finance-preset="idea" disabled={!idea || !onSimulate} onClick={() => usePreset('idea')} className="rounded-full bg-light-primary px-4 py-2 font-body text-label-lg text-light-on-primary disabled:cursor-not-allowed disabled:opacity-50">Use my idea</button>
              <button type="button" data-finance-preset="pilot" disabled={!idea || !onSimulate} onClick={() => usePreset('pilot')} className="rounded-full border border-light-outline-variant bg-light-surface-container-lowest px-4 py-2 font-body text-label-lg text-light-primary disabled:cursor-not-allowed disabled:opacity-50">Cautious pilot</button>
              <button type="button" data-finance-preset="growth" disabled={!idea || !onSimulate} onClick={() => usePreset('growth')} className="rounded-full border border-light-outline-variant bg-light-surface-container-lowest px-4 py-2 font-body text-label-lg text-light-primary disabled:cursor-not-allowed disabled:opacity-50">Growth +20% orders</button>
            </div>
            <p className="mt-gutter-sm font-body text-label-sm">Presets use your idea’s category and city context and open the same live projection flow.</p>
          </div>

          <div className="mt-gutter-sm flex items-start gap-gutter-sm rounded-md bg-light-tertiary-container p-gutter-md text-light-on-tertiary-container"><Icon name="savings" className="h-5 w-5 shrink-0" /><p className="font-body text-body-md"><strong>UDYAM HER Rule of Thumb:</strong> Keep at least 3 months of fixed costs as a cash buffer so early slow weeks never force a premature shutdown.</p></div>
          <div id="finance-next-step" className="rounded-md border border-light-outline-variant bg-light-surface-container-low p-gutter-md" aria-live="polite"><p className="font-body text-label-sm font-semibold text-light-primary">Your next best move</p><p className="mt-1 font-body text-body-md text-light-on-surface-variant">{nextStep}</p></div>
          {onOpenFull && <button type="button" onClick={onOpenFull} className="inline-flex items-center justify-center gap-2 self-start rounded-full bg-light-primary px-gutter-lg py-3 font-body text-label-lg text-light-on-primary transition hover:-translate-y-0.5 hover:opacity-95">Open Financial Planning &amp; Projections<Icon name="arrow_up_right" className="h-4 w-4" /></button>}
          <p className="font-body text-label-sm text-light-on-surface-variant" aria-live="polite">{loading ? 'Updating with the API…' : error ? error : 'Live calculation · values in Indian rupees'}</p>
        </div>

        <div className="rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-gutter-lg shadow-md md:p-gutter-xl lg:col-span-7">
          <div className="mb-gutter-lg"><h3 className="font-headline text-title-md text-light-on-surface">Your assumptions</h3><p className="mt-1 font-body text-label-sm text-light-on-surface-variant">Changes update the preview automatically. Presets above use the existing simulation workflow.</p></div>
          <div className="mb-gutter-xl grid grid-cols-1 gap-gutter-lg sm:grid-cols-2">
            <Range label="Initial Setup Capital" id="calc-capital" value={form.startingCapital} display={formatINR(form.startingCapital)} min={30000} max={800000} onChange={(value) => update('startingCapital', value)} />
            <Range label="Monthly Fixed Costs" id="calc-fixed" value={form.monthlyFixedCosts} display={formatINR(form.monthlyFixedCosts)} min={5000} max={150000} onChange={(value) => update('monthlyFixedCosts', value)} />
            <Range label="Avg. Profit per Order" id="calc-price" value={form.profitPerOrder} display={formatINR(form.profitPerOrder)} min={-1000} max={2500} onChange={(value) => update('profitPerOrder', value)} />
            <Range label="Monthly Orders" id="calc-units" value={form.monthlyOrders} display={String(form.monthlyOrders)} min={30} max={800} onChange={(value) => update('monthlyOrders', value)} />
          </div>
          <div className="grid grid-cols-1 gap-gutter-md rounded-md border border-light-outline-variant bg-light-surface-container-low p-gutter-lg sm:grid-cols-2" aria-live="polite">
            <Output label="Monthly Contribution" id="out-contribution" value={formatINR(result.monthlyContribution)} />
            <Output label="Monthly Net Surplus" id="out-surplus" value={formatINR(result.monthlySurplus)} primary />
            <Output label="Break-Even Timeline" id="out-breakeven" value={result.breakevenMonths === null ? 'Not profitable' : `${Number(result.breakevenMonths).toFixed(1)} mo`} secondary />
            <Output label="Recommended Buffer" id="out-buffer" value={formatINR(result.recommendedBuffer)} />
          </div>
        </div>
      </div>
    </section>
  )
}

function Range({ label, id, value, display, min, max, onChange }) {
  const numericValue = Number(value)
  const actualMin = Math.min(min, numericValue)
  const actualMax = Math.max(max, numericValue)
  return <div><div className="mb-1 flex justify-between gap-3"><label htmlFor={id} className="font-body text-label-lg text-light-on-surface">{label}</label><span id={`val-${id.replace('calc-', '')}`} className="font-mono text-mono-md tabular-nums text-light-primary">{display}</span></div><input id={id} type="range" min={actualMin} max={actualMax} step={1} value={numericValue} onChange={(event) => onChange(event.target.value)} className="range-input" /></div>
}

function Output({ label, id, value, primary = false, secondary = false }) {
  return <div><p className="font-body text-label-sm text-light-on-surface-variant">{label}</p><p id={id} className={`mt-1 font-mono text-mono-lg tabular-nums ${primary ? 'text-light-primary' : secondary ? 'text-light-secondary' : 'text-light-on-surface'}`}>{value}</p></div>
}
