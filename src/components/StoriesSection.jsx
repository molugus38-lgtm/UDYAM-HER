import React, { useState } from 'react'
import { CATEGORY_NAMES, CITIES, STORIES } from '../data'
import { playbookFromItem } from '../personalization'
import { Icon } from './UI'
import { STORY_IMAGE_POOLS } from '../imageRotation'
import RotatingImage from './RotatingImage'

export default function StoriesSection({ hidden = false, idea = null, onValidate, onSectionChange }) {
  const [category, setCategory] = useState('all')
  const [city, setCity] = useState('all')
  const filtered = STORIES.filter((item) => (category === 'all' || item.category === category) && (city === 'all' || item.city === city))
  const clearFilters = () => { setCategory('all'); setCity('all') }
  const useCategory = () => { if (idea) setCategory(idea.category) }
  const useCity = () => { if (idea) setCity(idea.city) }

  return (
    <section id="stories" role="tabpanel" aria-labelledby="tab-stories" tabIndex={0} hidden={hidden} className="reveal-section mx-auto max-w-7xl px-gutter-md py-16 md:px-gutter-xl md:py-20">
      <div className="mb-gutter-xl max-w-3xl">
        <span className="font-body text-label-sm uppercase tracking-wider text-light-secondary">Success Stories & Founder Playbooks</span>
        <h2 className="mt-gutter-xs text-balance font-headline text-headline-lg-mobile text-light-on-surface md:text-headline-lg">Validated early. Learned faster. Built with intention.</h2>
        <p className="mt-gutter-sm font-body text-body-lg text-light-on-surface-variant">Go beyond the headline metric to see the challenge, the move, and the lesson behind each illustrative founder journey. Filter by your category or city, then prefill a similar idea to make the playbook your own.</p>
        <p className="mt-gutter-xs font-body text-label-sm text-light-on-surface-variant">Illustrative founder journeys for product demonstration; not verified customer case studies.</p>
      </div>

      <div id="stories-personalization" className="mb-gutter-xl rounded-xl border border-light-outline-variant bg-light-tertiary-container p-gutter-lg text-light-on-tertiary-container">
        <div className="flex flex-col justify-between gap-gutter-md lg:flex-row lg:items-center">
          <div className="max-w-2xl"><span className="font-body text-label-sm uppercase tracking-wider">Your story lens</span><h3 className="mt-1 font-headline text-title-md">{idea ? `Playbooks for ${idea.name}` : 'Find a playbook for your next chapter'}</h3><p className="mt-1 font-body text-body-md">{idea ? `${idea.category} · ${idea.city}` : 'Use your current idea to focus the stories, or browse every playbook.'}</p></div>
          <div className="flex flex-wrap gap-2"><button type="button" data-stories-lens="category" disabled={!idea} onClick={useCategory} className="rounded-full bg-light-primary px-4 py-2 font-body text-label-lg text-light-on-primary disabled:cursor-not-allowed disabled:opacity-50">My category</button><button type="button" data-stories-lens="city" disabled={!idea} onClick={useCity} className="rounded-full border border-light-outline-variant bg-light-surface-container-lowest px-4 py-2 font-body text-label-lg text-light-primary disabled:cursor-not-allowed disabled:opacity-50">My city</button><button type="button" onClick={clearFilters} className="rounded-full px-4 py-2 font-body text-label-lg text-light-primary hover:bg-light-primary-container">Clear filters</button></div>
        </div>
        <div id="stories-filters" className="mt-gutter-lg grid grid-cols-1 gap-gutter-md sm:grid-cols-2">
          <label className="block"><span className="mb-1 block font-body text-label-lg">Category</span><select id="stories-category" value={category} onChange={(event) => setCategory(event.target.value)} className="input-field"><option value="all">All categories</option>{CATEGORY_NAMES.map((item) => <option key={item} value={item}>{item}</option>)}</select></label>
          <label className="block"><span className="mb-1 block font-body text-label-lg">City</span><select id="stories-city" value={city} onChange={(event) => setCity(event.target.value)} className="input-field"><option value="all">All cities</option>{CITIES.map((item) => <option key={item.name} value={item.name}>{item.name}</option>)}</select></label>
        </div>
      </div>

      <div className="mb-gutter-md flex items-center justify-between gap-gutter-md" aria-live="polite"><p className="font-body text-label-lg text-light-on-surface-variant">Showing {filtered.length} of {STORIES.length} founder playbooks</p><button type="button" onClick={() => onSectionChange?.('feedback')} className="inline-flex items-center gap-2 font-body text-label-lg text-light-primary hover:underline">Read founder feedback<Icon name="arrow_up_right" className="h-4 w-4" /></button></div>
      {filtered.length > 0 ? <div id="stories-grid" className="grid grid-cols-1 items-stretch gap-gutter-lg md:grid-cols-2">
        {filtered.map((story) => <StoryCard key={story.name} story={story} onValidate={onValidate} />)}
      </div> : <div className="rounded-md border border-light-outline-variant bg-light-surface-container-low p-8 text-center"><p className="font-body text-body-md text-light-on-surface-variant">No playbook matches that exact category and city combination yet.</p><button type="button" onClick={clearFilters} className="mt-gutter-md rounded-full bg-light-primary px-gutter-lg py-2 font-body text-label-lg text-light-on-primary">Show all playbooks</button></div>}
    </section>
  )
}

function StoryCard({ story, onValidate }) {
  return <article data-story-card data-category={story.category} data-city={story.city} className="flex flex-col overflow-hidden rounded-md border border-light-outline-variant bg-light-surface-container-lowest shadow-sm">
    {story.image ? <RotatingImage images={STORY_IMAGE_POOLS[story.image]} alt={story.alt} className="h-56 w-full" /> : <div className="flex h-40 items-center justify-center gap-gutter-sm bg-light-primary-container text-light-primary"><Icon name="sparkles" className="h-6 w-6" /><span className="font-body text-label-lg">Illustrative founder playbook</span></div>}
    <div className="flex flex-1 flex-col gap-gutter-md p-gutter-lg">
      <div><span className="mb-gutter-xs inline-block rounded-full bg-light-primary-container px-3 py-1 font-body text-label-sm text-light-primary">{story.category} · {story.city}</span><h3 className="mb-gutter-xs font-headline text-title-lg text-light-on-surface">{story.name}</h3><p className="font-body text-body-md text-light-on-surface-variant">{story.description}</p></div>
      <dl className="space-y-gutter-sm border-t border-light-outline-variant pt-gutter-sm">
        <div><dt className="font-body text-label-sm font-semibold text-light-primary">The challenge</dt><dd className="mt-1 font-body text-label-sm text-light-on-surface-variant">{story.challenge}</dd></div>
        <div><dt className="font-body text-label-sm font-semibold text-light-primary">The move</dt><dd className="mt-1 font-body text-label-sm text-light-on-surface-variant">{story.action}</dd></div>
        <div><dt className="font-body text-label-sm font-semibold text-light-primary">The result</dt><dd className="mt-1 font-body text-label-sm text-light-on-surface-variant">{story.result}</dd></div>
      </dl>
      <p className="rounded-md bg-light-surface-container-low p-3 font-body text-label-sm text-light-on-surface"><strong>Lesson:</strong> {story.lesson}</p>
    </div>
    <div className="flex flex-col justify-between gap-gutter-md border-t border-light-outline-variant bg-light-surface-container-low px-gutter-lg py-gutter-md sm:flex-row sm:items-center">
      <div><p className="font-body text-label-sm text-light-on-surface-variant">{story.metricLabel}</p><p className="font-mono text-mono-lg font-semibold text-light-primary">{story.metric}</p></div>
      <button type="button" onClick={() => onValidate?.(playbookFromItem(story))} className="inline-flex items-center justify-center gap-2 rounded-full bg-light-primary px-4 py-2 font-body text-label-lg text-light-on-primary transition hover:opacity-95"><Icon name="edit" className="h-4 w-4" />Prefill this playbook</button>
    </div>
  </article>
}
