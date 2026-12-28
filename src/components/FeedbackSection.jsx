import React, { useState } from 'react'
import { CATEGORY_NAMES, CITIES, TESTIMONIALS } from '../data'
import { playbookFromItem } from '../personalization'
import { Icon } from './UI'

export default function FeedbackSection({ hidden = false, idea = null, onValidate, onSectionChange }) {
  const [category, setCategory] = useState('all')
  const [city, setCity] = useState('all')
  const filtered = TESTIMONIALS.filter((item) => (category === 'all' || item.category === category) && (city === 'all' || item.city === city))
  const clearFilters = () => { setCategory('all'); setCity('all') }
  const useCategory = () => { if (idea) setCategory(idea.category) }
  const useCity = () => { if (idea) setCity(idea.city) }

  return (
    <section id="feedback" role="tabpanel" aria-labelledby="tab-feedback" tabIndex={0} hidden={hidden} className="reveal-section border-y border-light-outline-variant bg-light-surface-container-low py-16 md:py-20">
      <div className="mx-auto max-w-7xl px-gutter-md md:px-gutter-xl">
        <div className="mb-gutter-xl max-w-3xl">
          <span className="font-body text-label-sm uppercase tracking-wider text-light-primary">Founder Feedback</span>
          <h2 className="mt-gutter-xs text-balance font-headline text-headline-lg-mobile text-light-on-surface md:text-headline-lg">Trusted by women building real businesses—with advice shaped around the next decision.</h2>
          <p className="mt-gutter-sm font-body text-body-lg text-light-on-surface-variant">Explore what different founders changed, then find feedback that matches your category or city. Every playbook can be prefilled into your own validation workspace.</p>
          <p className="mt-gutter-xs font-body text-label-sm text-light-on-surface-variant">Illustrative founder voices and outcomes for product demonstration.</p>
        </div>

        <div id="feedback-personalization" className="mb-gutter-xl rounded-xl border border-light-outline-variant bg-light-primary-container p-gutter-lg text-light-on-primary-container">
          <div className="flex flex-col justify-between gap-gutter-md lg:flex-row lg:items-center">
            <div className="max-w-2xl">
              <span className="font-body text-label-sm uppercase tracking-wider">Your feedback lens</span>
              <h3 className="mt-1 font-headline text-title-md">{idea ? idea.name : 'Find feedback for your next move'}</h3>
              <p className="mt-1 font-body text-body-md">{idea ? `${idea.category} · ${idea.city}${idea.targetCustomer ? ` · For ${idea.targetCustomer}` : ''}` : 'Choose a category or city below, or use your current idea to focus the conversation.'}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button type="button" data-feedback-lens="category" disabled={!idea} onClick={useCategory} className="rounded-full bg-light-primary px-4 py-2 font-body text-label-lg text-light-on-primary transition hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-50">My category</button>
              <button type="button" data-feedback-lens="city" disabled={!idea} onClick={useCity} className="rounded-full border border-light-outline-variant bg-light-surface-container-lowest px-4 py-2 font-body text-label-lg text-light-primary transition hover:bg-light-primary-container disabled:cursor-not-allowed disabled:opacity-50">My city</button>
              <button type="button" onClick={clearFilters} className="rounded-full px-4 py-2 font-body text-label-lg text-light-primary transition hover:bg-light-primary-container">Clear filters</button>
            </div>
          </div>
          <div id="feedback-filters" className="mt-gutter-lg grid grid-cols-1 gap-gutter-md sm:grid-cols-2">
            <label className="block"><span className="mb-1 block font-body text-label-lg">Category</span><select id="feedback-category" value={category} onChange={(event) => setCategory(event.target.value)} className="input-field"><option value="all">All categories</option>{CATEGORY_NAMES.map((item) => <option key={item} value={item}>{item}</option>)}</select></label>
            <label className="block"><span className="mb-1 block font-body text-label-lg">City</span><select id="feedback-city" value={city} onChange={(event) => setCity(event.target.value)} className="input-field"><option value="all">All cities</option>{CITIES.map((item) => <option key={item.name} value={item.name}>{item.name}</option>)}</select></label>
          </div>
        </div>

        <div className="mb-gutter-md flex items-center justify-between gap-gutter-md" aria-live="polite"><p className="font-body text-label-lg text-light-on-surface-variant">Showing {filtered.length} of {TESTIMONIALS.length} illustrative founder voices</p><button type="button" onClick={() => onSectionChange?.('stories')} className="inline-flex items-center gap-2 font-body text-label-lg text-light-primary hover:underline">See founder playbooks<Icon name="arrow_up_right" className="h-4 w-4" /></button></div>
        {filtered.length > 0 ? <div id="feedback-grid" className="grid grid-cols-1 items-stretch gap-gutter-lg md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((item) => <FeedbackCard key={item.name} item={item} onValidate={onValidate} />)}
        </div> : <div className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-8 text-center"><p className="font-body text-body-md text-light-on-surface-variant">No feedback matches that exact category and city combination yet.</p><button type="button" onClick={clearFilters} className="mt-gutter-md rounded-full bg-light-primary px-gutter-lg py-2 font-body text-label-lg text-light-on-primary">Show all feedback</button></div>}
      </div>
    </section>
  )
}

function FeedbackCard({ item, onValidate }) {
  return <blockquote data-feedback-card data-category={item.category} data-city={item.city} className="flex flex-col justify-between gap-gutter-md rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-gutter-lg">
    <div>
      <div className="mb-gutter-sm flex items-center justify-between gap-gutter-sm"><span className="rounded-full bg-light-secondary-container px-3 py-1 font-body text-label-sm text-light-on-secondary-container">{item.feature}</span><Icon name="format_quote" className="h-5 w-5 text-light-secondary" /></div>
      <p className="text-pretty font-body text-body-md text-light-on-surface">{item.quote}</p>
      <p className="mt-gutter-md border-l-2 border-light-primary pl-3 font-body text-label-sm text-light-on-surface-variant"><strong className="text-light-on-surface">What changed:</strong> {item.outcome}</p>
    </div>
    <footer className="border-t border-light-outline-variant pt-gutter-sm">
      <div><p className="font-body text-title-md text-light-on-surface">{item.name}</p><p className="font-body text-label-sm text-light-on-surface-variant">{item.role}</p></div>
      <button type="button" onClick={() => onValidate?.(playbookFromItem(item))} className="mt-gutter-md inline-flex items-center gap-2 rounded-full border border-light-outline-variant px-4 py-2 font-body text-label-lg text-light-primary transition hover:bg-light-primary-container"><Icon name="edit" className="h-4 w-4" />Prefill a similar idea</button>
    </footer>
  </blockquote>
}
