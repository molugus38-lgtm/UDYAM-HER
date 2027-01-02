import React, { useEffect, useState } from 'react'
import { api } from '../api'
import { CITIES, MARKET_INSIGHTS } from '../data'
import { sectorForCategory } from '../personalization'
import { cx } from '../utils'
import { Icon } from './UI'
import { AdvertisingTool, ConnectionsTool, LaunchTrackerTool, OpportunitiesTool } from './MarketTools'
import { useI18n } from '../i18n'

const filters = [
  { id: 'all', label: 'All Sectors' },
  { id: 'd2c', label: 'Food & D2C' },
  { id: 'services', label: 'Services & EdTech' },
  { id: 'crafts', label: 'Textiles & Crafts' },
  { id: 'wellness', label: 'Beauty & Wellness' },
  { id: 'b2b', label: 'B2B Supply' },
  { id: 'other', label: 'Other' },
]

const tone = {
  secondary: 'bg-light-secondary-container text-light-on-secondary-container',
  tertiary: 'bg-light-tertiary-container text-light-on-tertiary-container',
  success: 'bg-success-container text-on-success-container',
}

export default function MarketInsights({ hidden = false, idea = null, onSimulate }) {
  const { t } = useI18n()
  const [activeTool, setActiveTool] = useState('insights')
  const [sector, setSector] = useState('all')
  const [city, setCity] = useState('all')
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

  const visibleInsights = insights.filter((item) => city === 'all' || item.cities?.includes(city))
  const clearFilters = () => { setSector('all'); setCity('all') }
  const useCategory = () => { if (idea) setSector(sectorForCategory(idea.category)) }
  const useCity = () => { if (idea) setCity(idea.city) }
  const cityOptions = idea?.city && !CITIES.some((item) => item.name === idea.city) ? [...CITIES, { name: idea.city }] : CITIES

  return (
    <section id="market-insights" role="tabpanel" aria-labelledby="tab-market-insights" tabIndex={0} hidden={hidden} className="reveal-section border-y border-light-outline-variant bg-light-primary-container py-16 md:py-20">
      <div className="mx-auto max-w-7xl px-gutter-md md:px-gutter-xl">
        <div className="mb-gutter-xl flex flex-col justify-between gap-gutter-md lg:flex-row lg:items-end">
          <div className="max-w-3xl"><span className="font-body text-label-sm uppercase tracking-wider text-light-primary">{t('market.insights', 'Market Insights')}</span><h2 className="mt-gutter-xs text-balance font-headline text-headline-lg-mobile text-light-on-primary-container md:text-headline-lg">{t('market.subtitle', 'Where women-led demand is growing—and what to test next.')}</h2><p className="mt-gutter-sm font-body text-body-lg text-light-on-primary-container">Explore directional signals by sector and city, then use your current idea to focus the market lens and carry the right assumptions into your financial plan.</p></div>
          <div hidden={activeTool !== 'insights'} className="flex flex-wrap items-center gap-gutter-xs" role="group" aria-label="Filter market insights by sector">
            {filters.map((filter) => <button key={filter.id} type="button" data-sector={filter.id} aria-pressed={sector === filter.id} onClick={() => setSector(filter.id)} className={cx('rounded-full px-4 py-2 font-body text-label-lg transition-colors', sector === filter.id ? 'bg-light-primary text-light-on-primary' : 'border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:border-light-primary')}>{filter.label}</button>)}
          </div>
        </div>

        <nav aria-label="Market subsections" className="mb-gutter-xl flex flex-wrap gap-2 rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-2">
          {[['insights', 'market.insights', 'Market Insights'], ['advertising', 'market.advertising', 'Advertising'], ['connections', 'market.connections', 'Connections'], ['opportunities', 'market.opportunities', 'Opportunities'], ['launchTracker', 'market.launchTracker', 'Launch Tracker']].map(([id, key, fallback]) => <button key={id} type="button" data-market-subsection={id} aria-pressed={activeTool === id} onClick={() => setActiveTool(id)} className={cx('rounded-full px-4 py-2 font-body text-label-lg transition-colors', activeTool === id ? 'bg-light-primary text-light-on-primary' : 'border border-light-outline-variant text-light-primary hover:bg-light-primary-container')}>{t(key, fallback)}</button>)}
        </nav>

        <div hidden={activeTool !== 'insights'}>
        <div id="market-personalization" className="mb-gutter-xl rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-gutter-lg text-light-on-surface">
          <div className="flex flex-col justify-between gap-gutter-md lg:flex-row lg:items-center">
            <div className="max-w-2xl"><span className="font-body text-label-sm uppercase tracking-wider text-light-primary">Your market lens</span><h3 className="mt-1 font-headline text-title-md">{idea ? idea.name : 'Choose a city to focus the signals'}</h3><p className="mt-1 font-body text-body-md text-light-on-surface-variant">{idea ? `${idea.category} · ${idea.city}${idea.targetCustomer ? ` · For ${idea.targetCustomer}` : ''}` : 'Your current idea will appear here when you select one in the Validation Lab.'}</p></div>
            <div className="flex flex-wrap gap-2">
              <button type="button" data-market-lens="category" disabled={!idea} onClick={useCategory} className="rounded-full bg-light-primary px-4 py-2 font-body text-label-lg text-light-on-primary disabled:cursor-not-allowed disabled:opacity-50">My category</button>
              <button type="button" data-market-lens="city" disabled={!idea} onClick={useCity} className="rounded-full border border-light-outline-variant px-4 py-2 font-body text-label-lg text-light-primary hover:bg-light-primary-container disabled:cursor-not-allowed disabled:opacity-50">My city</button>
              {idea && onSimulate && <button type="button" onClick={() => onSimulate(idea)} className="inline-flex items-center gap-2 rounded-full border border-light-outline-variant px-4 py-2 font-body text-label-lg text-light-primary hover:bg-light-primary-container"><Icon name="savings" className="h-4 w-4" />Open my financial lens</button>}
            </div>
          </div>
          <div className="mt-gutter-lg flex flex-col justify-between gap-gutter-md sm:flex-row sm:items-end">
            <label className="block max-w-sm flex-1"><span className="mb-1 block font-body text-label-lg">City</span><select id="market-city" value={city} onChange={(event) => setCity(event.target.value)} className="input-field"><option value="all">All cities</option>{cityOptions.map((item) => <option key={item.name} value={item.name}>{item.name}</option>)}</select></label>
            <button type="button" onClick={clearFilters} className="self-start rounded-full px-4 py-2 font-body text-label-lg text-light-primary hover:bg-light-primary-container sm:self-auto">Clear filters</button>
          </div>
        </div>

        {error && <p className="mb-5 rounded-md bg-warning-container p-3 font-body text-label-lg text-on-warning-container" role="status">{error} Showing the last available insights.</p>}
        <div className="mb-gutter-md flex items-center justify-between gap-gutter-md" aria-live="polite"><p className="font-body text-label-lg text-light-on-surface-variant">Showing {visibleInsights.length} {city === 'all' ? 'market' : 'city-matched'} signals</p><span className="font-body text-label-sm text-light-on-surface-variant">Directional illustrative benchmarks</span></div>
        <div id="market-cards-grid" className={cx('grid grid-cols-1 items-stretch gap-gutter-lg md:grid-cols-2 xl:grid-cols-3', loading && 'opacity-70 transition-opacity')}>
          {visibleInsights.map((item) => {
            const categoryMatch = idea && sectorForCategory(idea.category) === item.sector
            const cityMatch = idea?.city && item.cities?.includes(idea.city)
            return <article key={item.id} data-sector-card={item.sector} data-city-card={item.cities?.join(',')} className="flex flex-col justify-between gap-gutter-md rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-gutter-lg">
              <div>
                <div className="mb-gutter-sm flex items-center justify-between gap-gutter-sm"><span className={cx('rounded-full px-3 py-1 font-body text-label-sm', tone[item.tone] || tone.tertiary)}>{item.badge}</span><span className="font-mono text-mono-md tabular-nums text-light-primary">{item.growth}</span></div>
                <div className="mb-2 flex flex-wrap gap-1">{categoryMatch && <span className="rounded-full bg-light-primary-container px-2 py-1 font-body text-label-sm text-light-primary">Matches your category</span>}{cityMatch && <span className="rounded-full bg-light-secondary-container px-2 py-1 font-body text-label-sm text-light-on-secondary-container">Matches your city</span>}</div>
                <h3 className="mb-gutter-xs font-body text-title-lg text-light-on-surface">{item.title}</h3><p className="font-body text-body-md text-light-on-surface-variant">{item.description}</p>
                <div className="mt-gutter-sm flex flex-wrap gap-1">{item.cities?.map((itemCity) => <span key={itemCity} className="rounded-full bg-light-surface-container-low px-2 py-1 font-body text-label-sm text-light-on-surface-variant">{itemCity}</span>)}</div>
              </div>
              <dl className="grid grid-cols-2 gap-gutter-sm border-t border-light-outline-variant pt-gutter-sm font-body text-label-sm">
                <div><dt className="text-light-on-surface-variant">Avg. Gross Margin</dt><dd className="mt-1 font-mono font-semibold tabular-nums text-light-primary">{item.margin}</dd></div>
                <div><dt className="text-light-on-surface-variant">Typical Price</dt><dd className="mt-1 font-mono font-semibold tabular-nums text-light-primary">{item.priceRange}</dd></div>
                <div><dt className="text-light-on-surface-variant">Capex</dt><dd className="mt-1 text-light-on-surface">{item.capex}</dd></div>
                <div><dt className="text-light-on-surface-variant">Audience</dt><dd className="mt-1 text-light-on-surface">{item.targetCustomer}</dd></div>
              </dl>
              <div className="rounded-md bg-light-tertiary-container p-3 text-light-on-tertiary-container"><p className="font-body text-label-sm font-semibold">Founder next step</p><p className="mt-1 font-body text-label-sm">{item.action}</p></div>
            </article>
          })}
        </div>
        {visibleInsights.length === 0 && !loading && <div className="rounded-md bg-light-surface-container-lowest p-6 text-center"><p className="font-body text-body-md text-light-on-surface-variant">No signals match that city and sector combination yet.</p><button type="button" onClick={clearFilters} className="mt-gutter-md rounded-full bg-light-primary px-gutter-lg py-2 font-body text-label-lg text-light-on-primary">Show all signals</button></div>}
        <p className="mt-gutter-lg font-body text-label-sm text-light-on-surface-variant">These are directional demo benchmarks, not live market research or a guarantee of demand. Validate your own customer evidence before investing.</p>
        </div>
        <div hidden={activeTool !== 'advertising'}><AdvertisingTool /></div>
        <div hidden={activeTool !== 'connections'}><ConnectionsTool /></div>
        <div hidden={activeTool !== 'opportunities'}><OpportunitiesTool /></div>
        <div hidden={activeTool !== 'launchTracker'}><LaunchTrackerTool /></div>
      </div>
    </section>
  )
}
