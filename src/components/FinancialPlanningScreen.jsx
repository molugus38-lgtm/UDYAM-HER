import React, { useEffect, useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { ArrowLeft, CalendarClock, Download, Info, IndianRupee, TrendingUp, Wallet } from 'lucide-react'
import { api } from '../api'
import { buildProjections, DEFAULT_PROJECTION, PROJECTION_SCENARIOS } from '../../shared/projections.js'
import { cx, formatCompactINR, formatINR } from '../utils'
import { Logo } from './UI'
import { LanguageSelector } from '../i18n'

function projectionFromSeed(seed) {
  if (!seed) return { ...DEFAULT_PROJECTION }
  const averageOrderValue = Number(seed.averageOrderValue ?? DEFAULT_PROJECTION.averageOrderValue)
  const unitCost = Number(seed.unitCost ?? (seed.profitPerOrder !== undefined ? averageOrderValue - Number(seed.profitPerOrder) : DEFAULT_PROJECTION.unitCost))
  return {
    ...DEFAULT_PROJECTION,
    startingCapital: Number(seed.startingCapital ?? DEFAULT_PROJECTION.startingCapital),
    monthlyFixedCosts: Number(seed.monthlyFixedCosts ?? DEFAULT_PROJECTION.monthlyFixedCosts),
    averageOrderValue,
    unitCost,
    monthlyOrders: Number(seed.monthlyOrders ?? DEFAULT_PROJECTION.monthlyOrders),
  }
}

export default function FinancialPlanningScreen({ seed = null, user = null, onBack, onLogout }) {
  const [form, setForm] = useState(() => projectionFromSeed(seed))
  const [result, setResult] = useState(() => buildProjections(projectionFromSeed(seed)))
  const [scenario, setScenario] = useState('base')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!seed) return
    const next = projectionFromSeed(seed)
    setForm(next)
    setResult(buildProjections(next))
    setScenario('custom')
  }, [seed])

  useEffect(() => {
    let active = true
    setLoading(true)
    const timer = window.setTimeout(() => {
      api.post('/api/financial/projections', form)
        .then((data) => { if (active) { setResult(data.result); setError('') } })
        .catch((caught) => { if (active) setError(caught.message) })
        .finally(() => { if (active) setLoading(false) })
    }, 350)
    return () => { active = false; window.clearTimeout(timer) }
  }, [form])

  const update = (key, value) => {
    const next = { ...form, [key]: Number(value) }
    setForm(next)
    setResult(buildProjections(next))
    setError('')
  }

  const selectScenario = (nextScenario) => {
    const next = { ...form, monthlyGrowth: nextScenario.monthlyGrowth, monthlyCostInflation: nextScenario.monthlyCostInflation }
    setScenario(nextScenario.id)
    setForm(next)
    setResult(buildProjections(next))
    setError('')
  }

  const scenarioResults = useMemo(() => PROJECTION_SCENARIOS.map((item) => ({
    ...item,
    result: buildProjections({ ...form, monthlyGrowth: item.monthlyGrowth, monthlyCostInflation: item.monthlyCostInflation }),
  })), [form])

  const chart = useMemo(() => {
    const width = 720
    const height = 250
    const padding = 28
    const values = result.months.map((month) => month.cumulativeCashFlow)
    const min = Math.min(0, ...values)
    const max = Math.max(0, ...values)
    const range = max - min || 1
    const points = result.months.map((month, index) => ({
      x: padding + (index / Math.max(1, result.months.length - 1)) * (width - padding * 2),
      y: padding + ((max - month.cumulativeCashFlow) / range) * (height - padding * 2),
      value: month.cumulativeCashFlow,
      label: month.label,
    }))
    const line = points.map((point, index) => `${index === 0 ? 'M' : 'L'} ${point.x} ${point.y}`).join(' ')
    const zeroY = padding + ((max - 0) / range) * (height - padding * 2)
    return { width, height, padding, min, max, points, line, zeroY }
  }, [result])

  const exportCsv = () => {
    const escape = (value) => `"${String(value).replace(/"/g, '""')}"`
    const rows = [
      ['Month', 'Orders', 'Revenue (INR)', 'Contribution (INR)', 'Fixed costs (INR)', 'Net cash flow (INR)', 'Cumulative cash position (INR)'],
      ...result.months.map((month) => [month.month, month.orders, month.revenue, month.contribution, month.fixedCosts, month.netCashFlow, month.cumulativeCashFlow]),
    ]
    const blob = new Blob([rows.map((row) => row.map(escape).join(',')).join('\n')], { type: 'text/csv;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = 'udyam-her-financial-projections.csv'
    document.body.appendChild(link)
    link.click()
    link.remove()
    window.setTimeout(() => URL.revokeObjectURL(url), 0)
  }

  const kpis = [
    { label: `${result.months.length}-month net cash flow`, value: formatINR(result.totals.netCashFlow), id: 'projection-net', icon: TrendingUp, tone: 'primary' },
    { label: 'Break-even month', value: result.breakEvenMonth ? `Month ${result.breakEvenMonth}` : 'Not yet', id: 'projection-breakeven', icon: CalendarClock, tone: 'secondary' },
    { label: 'Ending cash position', value: formatINR(result.endingCashPosition), id: 'projection-ending', icon: Wallet, tone: 'primary' },
    { label: 'Month 1 net cash flow', value: formatINR(result.months[0]?.netCashFlow || 0), icon: IndianRupee, tone: 'secondary' },
  ]

  return (
    <div id="financial-projections" className="min-h-screen bg-light-surface font-body text-light-on-surface">
      <header className="sticky top-0 z-40 border-b border-light-outline-variant bg-light-surface">
        <div className="mx-auto flex h-20 max-w-7xl items-center justify-between gap-gutter-md px-gutter-md md:px-gutter-xl">
          <Logo />
          <div className="flex items-center gap-gutter-sm">
            <LanguageSelector className="max-w-24" />
            <button type="button" onClick={onBack} className="inline-flex items-center gap-2 rounded-full px-3 py-2 font-body text-label-lg text-light-primary transition hover:bg-light-primary-container"><ArrowLeft className="h-4 w-4" />Back to website</button>
            {user && <button type="button" onClick={onLogout} className="hidden rounded-full border border-light-outline-variant px-4 py-2 font-body text-label-lg text-light-primary transition hover:bg-light-primary-container sm:inline-flex">Sign out</button>}
          </div>
        </div>
      </header>

      <motion.main id="financial-planning" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="mx-auto max-w-7xl px-gutter-md py-12 md:px-gutter-xl md:py-16">
        <div className="flex flex-col justify-between gap-gutter-md md:flex-row md:items-end">
          <div className="max-w-3xl">
            <span className="font-body text-label-sm uppercase tracking-wider text-light-secondary">Financial Planning</span>
            <h1 className="mt-gutter-xs text-balance font-headline text-headline-lg-mobile text-light-on-surface md:text-headline-lg">Financial Planning &amp; Projections</h1>
            <p className="mt-gutter-sm text-pretty font-body text-body-lg text-light-on-surface-variant">Turn your assumptions into a clear cash-flow story. Compare scenarios, find the break-even month, and download the numbers for your next founder conversation.</p>
          </div>
          <button type="button" onClick={exportCsv} className="inline-flex shrink-0 items-center justify-center gap-2 self-start rounded-full border border-light-outline-variant bg-light-surface-container-lowest px-gutter-lg py-3 font-body text-label-lg text-light-primary transition hover:-translate-y-0.5 hover:bg-light-primary-container md:self-auto"><Download className="h-4 w-4" />Download CSV</button>
        </div>

        <div className="mt-gutter-xl grid grid-cols-1 gap-gutter-md sm:grid-cols-3" aria-label="Projection scenarios">
          {PROJECTION_SCENARIOS.map((item) => <button key={item.id} type="button" data-scenario={item.id} aria-pressed={scenario === item.id} onClick={() => selectScenario(item)} className={cx('rounded-lg border p-gutter-md text-left transition hover:-translate-y-0.5', scenario === item.id ? 'border-light-primary bg-light-primary-container shadow-sm' : 'border-light-outline-variant bg-light-surface-container-lowest hover:border-light-primary')}><span className="flex items-center justify-between gap-gutter-sm"><span className="font-body text-title-md text-light-on-surface">{item.name}</span><span className={cx('h-3 w-3 rounded-full', scenario === item.id ? 'bg-light-primary' : 'bg-light-outline-variant')} /></span><span className="mt-1 block font-body text-label-sm text-light-on-surface-variant">{item.description}</span><span className="mt-gutter-sm block font-mono text-mono-md text-light-primary">{item.monthlyGrowth}% growth · {item.monthlyCostInflation}% inflation</span></button>)}
        </div>

        <div className="mt-gutter-xl grid grid-cols-1 items-start gap-gutter-xl lg:grid-cols-12">
          <section className="rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-gutter-lg shadow-sm lg:col-span-4" aria-labelledby="assumptions-heading">
            <div className="mb-gutter-lg"><h2 id="assumptions-heading" className="font-headline text-title-lg text-light-on-surface">Your assumptions</h2><p className="mt-1 font-body text-label-sm text-light-on-surface-variant">Changes update the projection automatically.</p></div>
            <div className="grid grid-cols-1 gap-gutter-md sm:grid-cols-2 lg:grid-cols-1">
              <NumberField label="Starting capital (₹)" id="projection-capital" value={form.startingCapital} onChange={(value) => update('startingCapital', value)} min={0} max={10000000} />
              <NumberField label="Monthly fixed costs (₹)" id="projection-fixed" value={form.monthlyFixedCosts} onChange={(value) => update('monthlyFixedCosts', value)} min={0} max={5000000} />
              <NumberField label="Average order value (₹)" id="projection-aov" value={form.averageOrderValue} onChange={(value) => update('averageOrderValue', value)} min={1} max={10000000} />
              <NumberField label="Cost per order (₹)" id="projection-unit-cost" value={form.unitCost} onChange={(value) => update('unitCost', value)} min={0} max={10000000} />
              <NumberField label="Monthly orders · month 1" id="projection-orders" value={form.monthlyOrders} onChange={(value) => update('monthlyOrders', value)} min={0} max={1000000} />
              <label className="block"><span className="input-label">Projection length</span><select id="projection-months" value={form.projectionMonths} onChange={(event) => update('projectionMonths', event.target.value)} className="input-field"><option value={6}>6 months</option><option value={12}>12 months</option><option value={18}>18 months</option><option value={24}>24 months</option></select></label>
            </div>
            <div className="mt-gutter-lg space-y-gutter-lg border-t border-light-outline-variant pt-gutter-lg">
              <SliderField label="Monthly sales growth" id="projection-growth" value={form.monthlyGrowth} min={-20} max={50} onChange={(value) => update('monthlyGrowth', value)} />
              <SliderField label="Monthly cost inflation" id="projection-inflation" value={form.monthlyCostInflation} min={0} max={20} onChange={(value) => update('monthlyCostInflation', value)} />
            </div>
            <p className="mt-gutter-md font-body text-label-sm text-light-on-surface-variant" aria-live="polite">{loading ? 'Updating with the API…' : error ? error : 'Live projection · values in Indian rupees'}</p>
          </section>

          <div className="space-y-gutter-xl lg:col-span-8">
            <div className="grid grid-cols-1 gap-gutter-md sm:grid-cols-2">
              {kpis.map((item) => <Kpi key={item.label} {...item} />)}
            </div>

            <section className="rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-gutter-lg shadow-sm" aria-labelledby="cash-flow-heading">
              <div className="flex flex-col justify-between gap-gutter-sm sm:flex-row sm:items-start"><div><h2 id="cash-flow-heading" className="font-headline text-title-lg text-light-on-surface">Cumulative cash position</h2><p className="mt-1 font-body text-label-sm text-light-on-surface-variant">After recovering the starting capital · zero line marks break-even</p></div><span className={cx('self-start rounded-full px-3 py-1 font-body text-label-sm', result.status === 'recovered' ? 'bg-success-container text-on-success-container' : 'bg-warning-container text-on-warning-container')}>{result.status === 'recovered' ? 'Capital recovered' : 'Funding required'}</span></div>
              <div className="mt-gutter-md overflow-hidden rounded-md bg-light-surface-container-low p-gutter-sm">
                <svg id="projection-chart" viewBox={`0 0 ${chart.width} ${chart.height}`} className="h-auto w-full" role="img" aria-label={`Cash position projection for ${result.months.length} months`}>
                  <title>Cumulative cash position by month</title>
                  <line x1={chart.padding} x2={chart.width - chart.padding} y1={chart.zeroY} y2={chart.zeroY} stroke="#82737A" strokeDasharray="5 5" />
                  <text x={chart.padding} y={chart.zeroY - 8} fill="#50434A" fontSize="12">{formatCompactINR(0)}</text>
                  <text x={chart.padding} y={chart.padding - 8} fill="#50434A" fontSize="12">{formatCompactINR(chart.max)}</text>
                  <text x={chart.padding} y={chart.height - 8} fill="#50434A" fontSize="12">{formatCompactINR(chart.min)}</text>
                  <path d={chart.line} fill="none" stroke="#521B41" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
                  {chart.points.map((point) => <circle key={point.label} cx={point.x} cy={point.y} r="4" fill={point.value >= 0 ? '#9F4031' : '#521B41'}><title>{point.label}: {formatINR(point.value)}</title></circle>)}
                  {chart.points.map((point, index) => <text key={`label-${point.label}`} x={point.x} y={chart.height - 8} textAnchor={index === 0 ? 'start' : index === chart.points.length - 1 ? 'end' : 'middle'} fill="#50434A" fontSize="11">M{index + 1}</text>)}
                </svg>
              </div>
              <div className="mt-gutter-sm flex flex-wrap gap-gutter-md font-body text-label-sm text-light-on-surface-variant"><span className="flex items-center gap-2"><span className="h-2 w-2 rounded-full bg-light-primary" />Cash position</span><span className="flex items-center gap-2"><span className="h-2 w-2 rounded-full bg-light-secondary" />Break-even / positive</span></div>
            </section>
          </div>
        </div>

        <section className="mt-gutter-xl" aria-labelledby="compare-heading">
          <div className="mb-gutter-md"><h2 id="compare-heading" className="font-headline text-title-lg text-light-on-surface">Compare your scenarios</h2><p className="mt-1 font-body text-label-sm text-light-on-surface-variant">The same assumptions, with different demand and inflation curves.</p></div>
          <div className="grid grid-cols-1 gap-gutter-md md:grid-cols-3">
            {scenarioResults.map((item) => <button key={item.id} type="button" onClick={() => selectScenario(item)} className="rounded-lg border border-light-outline-variant bg-light-surface-container-lowest p-gutter-md text-left transition hover:border-light-primary"><span className="font-body text-title-md text-light-on-surface">{item.name}</span><span className="mt-gutter-sm block font-mono text-mono-lg text-light-primary">{formatCompactINR(item.result.totals.netCashFlow)}</span><span className="mt-1 block font-body text-label-sm text-light-on-surface-variant">{`${item.result.months.length}-month net cash flow`} · {item.result.breakEvenMonth ? `Break-even M${item.result.breakEvenMonth}` : 'Not yet break-even'}</span></button>)}
          </div>
        </section>

        <section className="mt-gutter-xl overflow-hidden rounded-xl border border-light-outline-variant bg-light-surface-container-lowest shadow-sm" aria-labelledby="projection-table-heading">
          <div className="flex flex-col justify-between gap-gutter-sm p-gutter-lg sm:flex-row sm:items-center"><div><h2 id="projection-table-heading" className="font-headline text-title-lg text-light-on-surface">Monthly projection</h2><p className="mt-1 font-body text-label-sm text-light-on-surface-variant">Revenue, costs, and cumulative cash position</p></div><span className="font-body text-label-sm text-light-on-surface-variant">{result.months.length} months</span></div>
          <div className="overflow-x-auto"><table id="projection-table" className="w-full min-w-[760px] border-collapse text-left"><thead className="bg-light-surface-container-low font-body text-label-sm text-light-on-surface-variant"><tr><th className="px-gutter-lg py-3">Month</th><th className="px-gutter-lg py-3">Orders</th><th className="px-gutter-lg py-3">Revenue</th><th className="px-gutter-lg py-3">Net cash flow</th><th className="px-gutter-lg py-3">Cumulative position</th></tr></thead><tbody className="divide-y divide-light-outline-variant font-body text-body-md">{result.months.map((month) => <tr key={month.month}><td className="px-gutter-lg py-3 font-semibold text-light-on-surface">{month.label}</td><td className="px-gutter-lg py-3 tabular-nums">{month.orders.toLocaleString('en-IN')}</td><td className="px-gutter-lg py-3 tabular-nums">{formatINR(month.revenue)}</td><td className={cx('px-gutter-lg py-3 tabular-nums', month.netCashFlow < 0 ? 'text-error' : 'text-light-primary')}>{formatINR(month.netCashFlow)}</td><td className={cx('px-gutter-lg py-3 font-mono text-mono-md tabular-nums', month.cumulativeCashFlow < 0 ? 'text-light-on-surface-variant' : 'text-light-secondary')}>{formatINR(month.cumulativeCashFlow)}</td></tr>)}</tbody></table></div>
        </section>

        <div className="mt-gutter-lg flex items-start gap-gutter-sm rounded-md bg-light-tertiary-container p-gutter-md text-light-on-tertiary-container"><Info className="mt-0.5 h-5 w-5 shrink-0" /><p className="font-body text-body-md">These are illustrative projections, not financial advice. They assume orders and fixed costs change monthly as shown; taxes, seasonality, and unexpected expenses are not included.</p></div>
      </motion.main>
    </div>
  )
}

function NumberField({ label, id, value, onChange, min, max }) {
  return <label className="block"><span className="input-label">{label}</span><input id={id} type="number" inputMode="numeric" min={min} max={max} step={1} value={value} onChange={(event) => onChange(event.target.value)} className="input-field tabular-nums" /></label>
}

function SliderField({ label, id, value, min, max, onChange }) {
  return <div><div className="mb-1 flex items-center justify-between gap-gutter-sm"><label htmlFor={id} className="font-body text-label-lg text-light-on-surface">{label}</label><span className="font-mono text-mono-md text-light-primary">{value}%</span></div><input id={id} type="range" min={min} max={max} step={1} value={value} onChange={(event) => onChange(event.target.value)} className="range-input" /><div className="flex justify-between font-body text-label-sm text-light-on-surface-variant"><span>{min}%</span><span>{max}%</span></div></div>
}

function Kpi({ label, value, id, icon: KPIIcon, tone }) {
  return <div className="rounded-lg border border-light-outline-variant bg-light-surface-container-lowest p-gutter-md shadow-sm"><div className="flex items-start justify-between gap-gutter-sm"><p className="font-body text-label-sm text-light-on-surface-variant">{label}</p><KPIIcon className={cx('h-5 w-5 shrink-0', tone === 'secondary' ? 'text-light-secondary' : 'text-light-primary')} /></div><p id={id} className={cx('mt-gutter-sm font-mono text-mono-lg tabular-nums', tone === 'secondary' ? 'text-light-secondary' : 'text-light-primary')}>{value}</p></div>
}
