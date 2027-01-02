import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { Icon } from './UI'
import { cx } from '../utils'
import ValidationChat from './ValidationChat'

const verdictClass = (verdict) => {
  if (verdict === 'Ready to Pilot' || verdict === 'High Confidence') return 'bg-success-container text-on-success-container'
  if (verdict === 'High Risk') return 'bg-error-container text-on-error-container'
  return 'bg-warning-container text-on-warning-container'
}

export default function ValidationLab({ samples, activeIdea, onSelect, onToggleChecklist, onSimulate, onEdit, onOpenSaved, savedCount = 0, loading = false, error = '', onRetry, hidden = false }) {
  const [savingTask, setSavingTask] = useState(null)
  const idea = activeIdea || samples[0]
  const report = idea?.report

  const toggle = async (task) => {
    if (!idea || savingTask) return
    setSavingTask(task.id)
    try { await onToggleChecklist(idea, task.id, !task.completed) } finally { setSavingTask(null) }
  }

  return (
    <section id="dashboard" role="tabpanel" aria-labelledby="tab-dashboard" tabIndex={0} hidden={hidden} className="reveal-section mx-auto max-w-7xl px-gutter-md py-16 md:px-gutter-xl md:py-20">
      <div className="mb-10 flex flex-col justify-between gap-gutter-md lg:flex-row lg:items-end">
        <div className="max-w-2xl">
          <span className="font-body text-label-sm uppercase tracking-wider text-light-primary">Interactive Validation Lab</span>
          <h2 className="mt-gutter-xs text-balance font-headline text-headline-lg-mobile text-light-on-surface md:text-headline-lg">Explore a live business idea scorecard.</h2>
        </div>
        <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-center">
          {idea && !idea.isSample && <p id="dashboard-custom-banner" className="rounded-full bg-light-secondary-container px-gutter-md py-2 font-body text-label-lg text-light-on-secondary-container">Showing preview for: <span id="dashboard-custom-name" className="font-semibold">{idea.name}</span></p>}
          <button type="button" onClick={onOpenSaved} className="inline-flex items-center gap-2 rounded-full border border-light-outline-variant bg-light-surface-container-lowest px-4 py-2 font-body text-label-lg text-light-primary transition hover:bg-light-primary-container"><Icon name="folder" className="h-4 w-4" /> Saved ideas{savedCount > 0 ? ` (${savedCount})` : ''}</button>
        </div>
      </div>

      {error && <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-md bg-warning-container p-4 font-body text-label-lg text-on-warning-container" role="alert"><span>{error}</span>{onRetry && <button type="button" onClick={onRetry} className="font-semibold underline">Try again</button>}</div>}

      <div className="rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-gutter-lg shadow-md md:p-gutter-xl">
        <div role="tablist" aria-label="Sample business ideas" className="mb-gutter-xl grid grid-cols-1 gap-gutter-md sm:grid-cols-3">
          {samples.map((sample) => {
            const selected = idea?.id === sample.id
            return <button key={sample.id} type="button" role="tab" data-idea-key={sample.key} aria-selected={selected} onClick={() => onSelect(sample)} className={cx('idea-tab rounded-md border p-gutter-md text-left transition-all duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary', selected ? 'border-light-primary bg-light-primary-container' : 'border-light-outline-variant bg-light-surface-container-low hover:border-light-primary')}>
              <div className="mb-1 flex items-center justify-between gap-gutter-sm"><span className={cx('font-body text-title-md', selected ? 'text-light-on-primary-container' : 'text-light-on-surface')}>{sample.name}</span><span className={cx('font-mono text-mono-md tabular-nums', selected ? 'text-light-primary' : sample.report?.score >= 85 ? 'text-light-primary' : 'text-light-tertiary')}>{sample.report?.score}/100</span></div>
              <p className="font-body text-label-sm text-light-on-surface-variant">{sample.city} · {sample.category}</p>
            </button>
          })}
          {loading && samples.length === 0 && [1, 2, 3].map((item) => <div key={item} className="h-24 animate-pulse rounded-md bg-light-surface-container-low" />)}
        </div>

        {!idea || !report ? <div className="rounded-md bg-light-surface-container-low p-8 text-center font-body text-body-md text-light-on-surface-variant">Choose a sample scenario or validate your own idea to begin.</div> : (
          <motion.div key={idea.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }} className="grid grid-cols-1 gap-gutter-xl lg:grid-cols-12">
            <div className="flex flex-col gap-gutter-lg lg:col-span-7">
              <div className="flex flex-wrap items-center justify-between gap-gutter-md border-b border-light-outline-variant pb-gutter-md">
                <div><h3 id="dash-title" className="font-headline text-headline-md text-light-on-surface">{report.title}</h3><p id="dash-subtitle" className="font-body text-body-md text-light-on-surface-variant">{report.subtitle}</p></div>
                <span id="dash-verdict-badge" className={cx('rounded-full px-3.5 py-1.5 font-body text-label-lg', verdictClass(report.verdict))}>{report.verdict}</span>
              </div>
              <div className="grid grid-cols-2 gap-gutter-md sm:grid-cols-4">
                <Metric label="Feasibility" value={`${report.score}%`} id="dash-score" primary />
                <Metric label="Demand Index" value={report.demand} id="dash-demand" />
                <Metric label="Start Capital" value={report.capital} id="dash-capital" />
                <Metric label="Break-Even" value={report.breakeven} id="dash-breakeven" secondary />
              </div>
              <div className="flex flex-col gap-gutter-md">
                <h4 className="font-body text-title-md text-light-on-surface">Validation Pillar Breakdown</h4>
                <div className="space-y-3">
                  <Pillar id="demand" label="Customer Willingness to Pay" value={report.barDemand} color="bg-light-primary" />
                  <Pillar id="margin" label="Margin Resilience" value={report.barMargin} color="bg-light-tertiary" />
                  <Pillar id="comp" label="Competitive White Space" value={report.barComp} color="bg-light-secondary" />
                </div>
              </div>
              {idea.isSample && <p className="font-body text-label-sm text-light-on-surface-variant">Sample scenario · illustrative benchmark data</p>}
            </div>

            <div className="flex flex-col justify-between gap-gutter-md rounded-md border border-light-outline-variant bg-light-surface-container-low p-gutter-lg lg:col-span-5">
              <div>
                <div className="mb-gutter-sm flex items-center gap-gutter-sm"><Icon name="tips_and_updates" className="h-5 w-5 text-light-secondary" /><h4 className="font-body text-title-md text-light-on-surface">Recommended Next Move</h4></div>
                <p id="dash-recommendation" className="mb-gutter-lg font-body text-body-md text-light-on-surface-variant">{report.recommendation}</p>
                {report.compliance?.length > 0 && <details className="mb-5 rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-3"><summary className="cursor-pointer font-body text-label-lg font-semibold text-light-primary">Compliance & licensing checklist</summary><ul className="mt-3 space-y-2">{report.compliance.map((item) => <li key={item} className="flex items-start gap-2 font-body text-label-sm text-light-on-surface-variant"><Icon name="check" className="mt-0.5 h-3.5 w-3.5 shrink-0 text-success" />{item}</li>)}</ul></details>}
                <h4 className="mb-gutter-sm font-body text-label-lg text-light-on-surface">Pre-Investment Checklist</h4>
                <div id="dash-checklist" className="flex flex-col gap-gutter-sm">
                  {idea.checklist?.map((task) => <label key={task.id} className="flex cursor-pointer items-center gap-gutter-sm rounded border border-light-outline-variant bg-light-surface-container-lowest p-2.5"><input type="checkbox" checked={task.completed} disabled={savingTask === task.id} onChange={() => toggle(task)} className="rounded-sm text-light-primary focus:ring-light-primary" /><span className={cx('font-body text-body-md text-light-on-surface', task.completed && 'line-through opacity-60')}>{task.label}</span>{savingTask === task.id && <span className="ml-auto h-4 w-4 animate-spin rounded-full border-2 border-light-outline-variant border-t-light-primary" />}</label>)}
                </div>
              </div>
              <div className="flex flex-col gap-3 sm:flex-row">
                <button type="button" onClick={() => onSimulate(idea)} className="inline-flex flex-1 items-center justify-center gap-gutter-sm rounded-full bg-light-primary px-gutter-lg py-3 font-body text-label-lg text-light-on-primary transition-opacity hover:opacity-95">Simulate This Budget <Icon name="arrow_downward" className="h-4 w-4" /></button>
                {!idea.isSample && <button type="button" onClick={() => onEdit(idea)} className="inline-flex items-center justify-center gap-2 rounded-full border border-light-outline-variant px-4 py-3 font-body text-label-lg text-light-primary transition hover:bg-light-primary-container"><Icon name="edit" className="h-4 w-4" /> Edit</button>}
              </div>
            </div>
          </motion.div>
        )}
      </div>
      <ValidationChat idea={idea} />
      {idea && !idea.isSample && report?.methodology && <p className="mt-4 font-body text-label-sm leading-5 text-light-on-surface-variant">{report.methodology}</p>}
      {onRetry && error && <button type="button" onClick={onRetry} className="sr-only">Reload validation scenarios</button>}
    </section>
  )
}

function Metric({ label, value, id, primary = false, secondary = false }) {
  return <div className={cx('rounded-md p-gutter-md', primary ? 'bg-light-primary-container' : secondary ? 'bg-light-secondary-container' : 'bg-light-surface-container-low')}><p className={cx('font-body text-label-sm', secondary ? 'text-light-on-secondary-container' : 'text-light-on-surface-variant')}>{label}</p><p id={id} className={cx('mt-1 font-mono text-mono-lg tabular-nums', primary ? 'text-light-primary' : secondary ? 'text-light-on-secondary-container' : 'text-light-on-surface')}>{value}</p></div>
}

function Pillar({ id, label, value, color }) {
  return <div><div className="mb-1 flex justify-between font-body text-label-lg"><span className="text-light-on-surface">{label}</span><span id={`bar-${id}-val`} className="font-mono tabular-nums text-light-primary">{value}%</span></div><div className="h-2.5 w-full overflow-hidden rounded-full bg-light-surface-container"><motion.div id={`bar-${id}`} initial={false} animate={{ width: `${value}%` }} transition={{ duration: 0.5 }} className={cx('h-full rounded-full', color)} /></div></div>
}
