import React, { useEffect, useState } from 'react'
import { api } from '../api'
import { MARKET_INSIGHTS } from '../data'
import { cx } from '../utils'

const filters = [
  { id: 'all', label: 'All Sectors' },
  { id: 'd2c', label: 'Food & D2C' },
  { id: 'services', label: 'Services & EdTech' },
]

const tone = {
  secondary: 'bg-light-secondary-container text-light-on-secondary-container',
  tertiary: 'bg-light-tertiary-container text-light-on-tertiary-container',
  success: 'bg-success-container text-on-success-container',
}

export default function MarketInsights({ hidden = false }) {
  const [sector, setSector] = useState('all')
  const [insights, setInsights] = useState(MARKET_INSIGHTS)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    setLoading(true)
    api.get(`/api/market-insights?sector=${sector}`)
      .then((data) => { if (active) { setInsights(data.insights); setError('') } })
      .catch((caught) => { if (active) setError(caught.message) })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [sector])

  return (
    <section id="market-insights" role="tabpanel" aria-labelledby="tab-market-insights" tabIndex={0} hidden={hidden} className="reveal-section border-y border-light-outline-variant bg-light-primary-container py-16 md:py-20">
      <div className="mx-auto max-w-7xl px-gutter-md md:px-gutter-xl">
        <div className="mb-10 flex flex-col justify-between gap-gutter-md md:flex-row md:items-end">
          <div className="max-w-2xl"><span className="font-body text-label-sm uppercase tracking-wider text-light-primary">Market Insights</span><h2 className="mt-gutter-xs text-balance font-headline text-headline-lg-mobile text-light-on-primary-container md:text-headline-lg">Where women-led demand is growing fastest in 2026.</h2></div>
          <div className="flex flex-wrap items-center gap-gutter-xs" role="group" aria-label="Filter market insights by sector">
            {filters.map((filter) => <button key={filter.id} type="button" data-sector={filter.id} aria-pressed={sector === filter.id} onClick={() => setSector(filter.id)} className={cx('rounded-full px-4 py-2 font-body text-label-lg transition-colors', sector === filter.id ? 'bg-light-primary text-light-on-primary' : 'border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:border-light-primary')}>{filter.label}</button>)}
          </div>
        </div>
        {error && <p className="mb-5 rounded-md bg-warning-container p-3 font-body text-label-lg text-on-warning-container" role="status">{error} Showing the last available insights.</p>}
        <div id="market-cards-grid" className={cx('grid grid-cols-1 items-stretch gap-gutter-lg md:grid-cols-3', loading && 'opacity-70 transition-opacity')}>
          {insights.map((item) => <article key={item.id} data-sector-card={item.sector} className="flex flex-col justify-between gap-gutter-md rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-gutter-lg">
            <div><div className="mb-gutter-sm flex items-center justify-between gap-gutter-sm"><span className={cx('rounded-full px-3 py-1 font-body text-label-sm', tone[item.tone] || tone.tertiary)}>{item.badge}</span><span className="font-mono text-mono-md tabular-nums text-light-primary">{item.growth}</span></div><h3 className="mb-gutter-xs font-body text-title-lg text-light-on-surface">{item.title}</h3><p className="font-body text-body-md text-light-on-surface-variant">{item.description}</p></div>
            <div className="flex items-center justify-between border-t border-light-outline-variant pt-gutter-sm font-body text-label-sm text-light-on-surface-variant"><span>Avg. Gross Margin</span><span className="font-mono font-semibold tabular-nums text-light-primary">{item.margin}</span></div>
          </article>)}
        </div>
        {insights.length === 0 && !loading && <p className="rounded-md bg-light-surface-container-lowest p-6 text-center font-body text-body-md text-light-on-surface-variant">No insights match this filter yet.</p>}
      </div>
    </section>
  )
}
