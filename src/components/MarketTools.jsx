import React, { useEffect, useState } from 'react'
import { api } from '../api'
import { COLLABORATORS, CONNECTIONS, DEFAULT_LAUNCH_PLAN, OPPORTUNITIES, progressFor } from '../../shared/growth.js'
import { useI18n } from '../i18n'
import useLocalStorage from '../useLocalStorage'
import { Icon } from './UI'
import { cx } from '../utils'

const card = 'rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-gutter-lg shadow-sm'
const chip = 'inline-flex rounded-full bg-light-surface-container-low px-2.5 py-1 font-body text-label-sm text-light-on-surface-variant'
const button = 'inline-flex items-center justify-center gap-2 rounded-full border border-light-outline-variant bg-light-surface-container-lowest px-4 py-2 font-body text-label-lg text-light-primary transition hover:bg-light-primary-container disabled:cursor-not-allowed disabled:opacity-50'
const primaryButton = 'inline-flex items-center justify-center gap-2 rounded-full bg-light-primary px-4 py-2 font-body text-label-lg text-light-on-primary transition hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-50'
const matchesSkill = (skill, entered) => skill.toLowerCase().includes(entered) || entered.includes(skill.toLowerCase())

function ToolHeader({ id, title, subtitle, demo }) {
  return <div className="mb-gutter-lg max-w-4xl">
    <span className="font-body text-label-sm uppercase tracking-wider text-light-primary">{title}</span>
    <h3 id={id} className="mt-1 font-headline text-headline-md text-light-on-surface">{subtitle}</h3>
    {demo && <p className="mt-3 rounded-md border border-light-outline-variant bg-light-tertiary-container p-3 font-body text-label-sm text-light-on-tertiary-container" role="note">{demo}</p>}
  </div>
}

function DemoBadge() {
  const { t } = useI18n()
  return <span className="rounded-full bg-warning-container px-2.5 py-1 font-body text-label-sm text-on-warning-container">{t('connections.verification', 'Verification required')}</span>
}

export function AdvertisingTool() {
  const { t } = useI18n()
  const [kind, setKind] = useState('all')
  const [selected, setSelected] = useState([])
  const [goal, setGoal] = useState('')
  const [brief, setBrief] = useState('')
  const [error, setError] = useState('')
  const [savedBriefs, setSavedBriefs] = useLocalStorage('udyam-advertising-briefs', [])
  const [notice, setNotice] = useState('')
  const visible = kind === 'all' ? COLLABORATORS : COLLABORATORS.filter((item) => item.kind === kind)
  const selectedRecords = COLLABORATORS.filter((item) => selected.includes(item.id))

  const toggle = (id) => {
    setSelected((current) => current.includes(id) ? current.filter((item) => item !== id) : [...current, id])
    setBrief(''); setNotice(''); setError('')
  }
  const generate = () => {
    if (!selectedRecords.length) { setError(t('advertising.noSelection', 'Select at least one illustrative collaborator.')); return }
    setError('')
    setBrief(`${t('advertising.brief', 'Collaboration brief')}\n${t('advertising.goal', 'Campaign goal')}: ${goal || '—'}\n${t('advertising.selected', 'Selected collaborators')}: ${selectedRecords.map((item) => item.name).join(', ')}\n${t('advertising.verification', 'Verification required')}: audience, availability, pricing, and brand fit.`)
    setNotice('')
  }
  const saveBrief = () => {
    if (!brief) return
    setSavedBriefs((current) => [...current.filter((item) => item.id !== selected.join('-')), { id: selected.join('-'), goal, brief, savedAt: new Date().toISOString() }])
    setNotice(t('advertising.saved', 'Brief saved in this browser.'))
  }

  return <section id="market-advertising" aria-labelledby="advertising-heading" className="space-y-gutter-lg">
    <ToolHeader id="advertising-heading" title={t('market.advertising', 'Advertising')} subtitle={t('advertising.title', 'Advertising & collaborations')} demo={t('advertising.demo', 'Illustrative profiles only. Verify audience, availability, pricing, and brand fit before outreach.')} />
    <p className="max-w-3xl font-body text-body-md text-light-on-surface-variant">{t('advertising.subtitle', 'Build a collaboration brief with influencer connections and brand partners.')}</p>
    <div className="flex flex-wrap gap-2" role="group" aria-label={t('advertising.all', 'All collaborators')}>
      {[['all', t('advertising.all', 'All collaborators')], ['influencer', t('advertising.influencers', 'Influencers')], ['brand', t('advertising.brands', 'Brands')]].map(([id, label]) => <button key={id} type="button" data-collaborator-kind={id} aria-pressed={kind === id} onClick={() => setKind(id)} className={cx(button, kind === id && 'border-light-primary bg-light-primary-container')}>{label}</button>)}
    </div>
    <div className="grid grid-cols-1 gap-gutter-md md:grid-cols-2">
      {visible.map((item) => <article key={item.id} data-collaborator-id={item.id} className={card}>
        <div className="flex items-start justify-between gap-3"><div><span className={chip}>{item.kind === 'influencer' ? t('advertising.influencers', 'Influencers') : t('advertising.brands', 'Brands')}</span><h4 className="mt-3 font-body text-title-lg text-light-on-surface">{item.name}</h4></div><DemoBadge /></div>
        <p className="mt-2 font-body text-body-md text-light-on-surface-variant">{item.niche} · {item.location}</p>
        <p className="mt-2 font-body text-body-md text-light-on-surface-variant">{item.audience}</p>
        <p className="mt-3 rounded-md bg-light-primary-container p-3 font-body text-label-sm text-light-on-primary-container">{item.collaboration}</p>
        <button type="button" data-select-collaborator={item.id} aria-pressed={selected.includes(item.id)} onClick={() => toggle(item.id)} className={cx('mt-gutter-md', button, selected.includes(item.id) && 'border-light-primary bg-light-primary-container')}>{selected.includes(item.id) ? `✓ ${t('advertising.selected', 'Selected collaborators')}` : `+ ${t('advertising.select', 'Select collaborator')}`}</button>
      </article>)}
    </div>
    <div className={card}>
      <label htmlFor="advertising-goal" className="input-label">{t('advertising.goal', 'Campaign goal')}</label>
      <input id="advertising-goal" value={goal} onChange={(event) => setGoal(event.target.value)} placeholder={t('advertising.goalPlaceholder', 'For example: promote a paid pilot')} className="input-field" />
      <div className="mt-gutter-md flex flex-wrap gap-2"><button id="generate-collaboration-brief" type="button" onClick={generate} className={primaryButton}><Icon name="sparkles" className="h-4 w-4" />{t('advertising.generate', 'Create collaboration brief')}</button><button type="button" onClick={saveBrief} disabled={!brief} className={button}>{t('advertising.saveBrief', 'Save brief')}</button></div>
      {error && <p role="alert" className="mt-3 font-body text-label-lg text-error">{error}</p>}
      {brief && <div id="collaboration-brief" className="mt-gutter-lg rounded-md border border-light-primary bg-light-primary-container p-gutter-md text-light-on-primary-container"><h4 className="font-body text-title-md">{t('advertising.brief', 'Collaboration brief')}</h4><p className="mt-2 whitespace-pre-line font-body text-body-md">{brief}</p></div>}
      {notice && <p role="status" className="mt-3 font-body text-label-lg text-success">{notice}</p>}
      <p className="mt-3 font-body text-label-sm text-light-on-surface-variant">{savedBriefs.length} {t('advertising.saved', 'Brief saved in this browser.')}</p>
    </div>
  </section>
}

const connectionCategories = [
  ['all', 'connections.all', 'All'], ['government', 'connections.government', 'Government & funding'],
  ['partners', 'connections.partners', 'Partners'], ['suppliers', 'connections.suppliers', 'Equipment suppliers'], ['contacts', 'connections.contacts', 'Important contacts'],
]

export function ConnectionsTool() {
  const { t } = useI18n()
  const [category, setCategory] = useState('all')
  const [query, setQuery] = useState('')
  const [shortlist, setShortlist] = useLocalStorage('udyam-connection-shortlist', [])
  const [requests, setRequests] = useLocalStorage('udyam-connection-requests', [])
  const [notice, setNotice] = useState('')
  const visible = CONNECTIONS.filter((item) => (category === 'all' || item.category === category) && (!query.trim() || `${item.name} ${item.location} ${item.focus.join(' ')}`.toLowerCase().includes(query.trim().toLowerCase())))
  const toggleShortlist = (id) => setShortlist((current) => current.includes(id) ? current.filter((item) => item !== id) : [...current, id])
  const request = (id) => {
    setRequests((current) => current.includes(id) ? current : [...current, id])
    setNotice(t('connections.requested', 'Demo request saved locally; no message was sent.'))
  }
  return <section id="market-connections" aria-labelledby="connections-heading" className="space-y-gutter-lg">
    <ToolHeader id="connections-heading" title={t('market.connections', 'Connections')} subtitle={t('connections.title', 'Connections & important contacts')} demo={t('connections.demo', 'Illustrative local directory. No real contact details are shown; request verification before outreach.')} />
    <p className="max-w-3xl font-body text-body-md text-light-on-surface-variant">{t('connections.subtitle', 'Find government funding desks, partners, equipment suppliers, and support contacts.')}</p>
    <div className="grid grid-cols-1 gap-gutter-md md:grid-cols-2"><label><span className="input-label">{t('connections.search', 'Search connections')}</span><input id="connections-search" value={query} onChange={(event) => setQuery(event.target.value)} className="input-field" placeholder={t('connections.search', 'Search connections')} /></label><div className="flex flex-wrap items-end gap-2">{connectionCategories.map(([id, key, fallback]) => <button key={id} type="button" data-connection-category={id} aria-pressed={category === id} onClick={() => setCategory(id)} className={cx(button, category === id && 'border-light-primary bg-light-primary-container')}>{t(key, fallback)}</button>)}</div></div>
    <div className="grid grid-cols-1 gap-gutter-md md:grid-cols-2">{visible.map((item) => <article key={item.id} data-connection-id={item.id} data-source="illustrative-demo" data-integration-ready={item.integrationReady} className={card}>
      <div className="flex items-start justify-between gap-3"><div><span className={chip}>{t(`connections.${item.category}`, item.category)}</span><h4 className="mt-3 font-body text-title-lg text-light-on-surface">{item.name}</h4></div><DemoBadge /></div>
      <p className="mt-2 font-body text-body-md text-light-on-surface-variant">{item.location}</p><div className="mt-3 flex flex-wrap gap-1">{item.focus.map((focus) => <span key={focus} className={chip}>{focus}</span>)}</div>
      <div className="mt-gutter-md flex flex-wrap gap-2"><button type="button" data-save-connection={item.id} onClick={() => toggleShortlist(item.id)} className={button}>{shortlist.includes(item.id) ? t('connections.saved', 'Saved to shortlist') : t('connections.save', 'Save to shortlist')}</button><button type="button" data-request-connection={item.id} onClick={() => request(item.id)} className={button}>{requests.includes(item.id) ? '✓ ' : ''}{t('connections.request', 'Request verified introduction')}</button></div>
    </article>)}</div>
    {!visible.length && <p className="rounded-md bg-light-surface-container-lowest p-6 text-center font-body text-body-md">{t('connections.noResults', 'No connections match your search.')}</p>}
    {notice && <p role="status" className="rounded-md bg-success-container p-3 font-body text-label-lg text-on-success-container">{notice}</p>}
    <p className="font-body text-label-sm text-light-on-surface-variant">Verified external integrations can replace this integration-ready demo source later; no outreach is sent by this demo.</p>
  </section>
}

export function OpportunitiesTool() {
  const { t } = useI18n()
  const [skills, setSkills] = useState('')
  const [location, setLocation] = useState('all')
  const [type, setType] = useState('all')
  const [saved, setSaved] = useLocalStorage('udyam-saved-opportunities', [])
  const [requests, setRequests] = useLocalStorage('udyam-opportunity-requests', [])
  const [notice, setNotice] = useState('')
  const locations = ['all', ...new Set(OPPORTUNITIES.map((item) => item.location))]
  const types = ['all', ...new Set(OPPORTUNITIES.map((item) => item.employmentType))]
  const skillList = skills.split(',').map((item) => item.trim().toLowerCase()).filter(Boolean)
  const visible = OPPORTUNITIES.filter((item) => (location === 'all' || item.location === location) && (type === 'all' || item.employmentType === type) && (!skillList.length || item.skills.some((skill) => skillList.some((entered) => matchesSkill(skill, entered)))))
  const request = (id) => { setRequests((current) => current.includes(id) ? current : [...current, id]); setNotice(t('opportunities.requested', 'Demo request saved locally; no message was sent.')) }
  return <section id="market-opportunities" aria-labelledby="opportunities-heading" className="space-y-gutter-lg">
    <ToolHeader id="opportunities-heading" title={t('market.opportunities', 'Opportunities')} subtitle={t('opportunities.title', 'Opportunities for women workers')} demo={t('opportunities.demo', 'Illustrative opportunities only. Verify the employer, role, skills, and terms before applying.')} />
    <p className="max-w-3xl font-body text-body-md text-light-on-surface-variant">{t('opportunities.subtitle', 'Discover skill-based employment and training opportunities.')}</p>
    <div className="grid grid-cols-1 gap-gutter-md md:grid-cols-3"><label><span className="input-label">{t('opportunities.skills', 'Your skills')}</span><input id="opportunity-skills" value={skills} onChange={(event) => setSkills(event.target.value)} placeholder={t('opportunities.skillsPlaceholder', 'For example: sewing, communication, bookkeeping')} className="input-field" /></label><label><span className="input-label">{t('opportunities.location', 'Location')}</span><select id="opportunity-location" value={location} onChange={(event) => setLocation(event.target.value)} className="input-field">{locations.map((item) => <option key={item} value={item}>{item === 'all' ? t('common.allLocations', 'All locations') : item}</option>)}</select></label><label><span className="input-label">{t('opportunities.type', 'Employment type')}</span><select id="opportunity-type" value={type} onChange={(event) => setType(event.target.value)} className="input-field">{types.map((item) => <option key={item} value={item}>{item === 'all' ? t('common.allTypes', 'All types') : item}</option>)}</select></label></div>
    <div className="grid grid-cols-1 gap-gutter-md md:grid-cols-2">{visible.map((item) => {
      const matches = item.skills.filter((skill) => skillList.some((entered) => matchesSkill(skill, entered)))
      return <article key={item.id} data-opportunity-id={item.id} data-source="illustrative-demo" className={card}><div className="flex items-start justify-between gap-3"><div><h4 className="font-body text-title-lg text-light-on-surface">{item.title}</h4><p className="mt-1 font-body text-body-md text-light-on-surface-variant">{item.employer}</p></div><DemoBadge /></div><p className="mt-2 font-body text-body-md text-light-on-surface-variant">{item.location} · {item.employmentType}</p><div className="mt-3 flex flex-wrap gap-1">{item.skills.map((skill) => <span key={skill} className={cx(chip, matches.includes(skill) && 'bg-light-primary-container text-light-primary')}>{skill}</span>)}</div>{matches.length > 0 && <p className="mt-2 font-body text-label-sm text-light-primary">{t('opportunities.matchResult', 'Matching skills')}: {matches.join(', ')}</p>}<div className="mt-gutter-md flex flex-wrap gap-2"><button type="button" data-save-opportunity={item.id} onClick={() => setSaved((current) => current.includes(item.id) ? current.filter((id) => id !== item.id) : [...current, item.id])} className={button}>{saved.includes(item.id) ? t('opportunities.saved', 'Saved') : t('opportunities.save', 'Save opportunity')}</button><button type="button" data-request-opportunity={item.id} onClick={() => request(item.id)} className={button}>{t('opportunities.request', 'Request employer details')}</button></div></article>
    })}</div>
    {!visible.length && <p className="rounded-md bg-light-surface-container-lowest p-6 text-center font-body text-body-md">{t('opportunities.noResults', 'No opportunities match your skills yet.')}</p>}
    {notice && <p role="status" className="rounded-md bg-success-container p-3 font-body text-label-lg text-on-success-container">{notice}</p>}
  </section>
}

function newId(prefix) {
  return `${prefix}-${typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(16).slice(2)}`}`
}

export function LaunchTrackerTool() {
  const { t } = useI18n()
  const [plan, setPlan] = useState(DEFAULT_LAUNCH_PLAN)
  const [taskTitle, setTaskTitle] = useState('')
  const [milestoneTitle, setMilestoneTitle] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [status, setStatus] = useState('')
  const progress = progressFor(plan)

  useEffect(() => {
    let active = true
    api.get('/api/launch-tracker').then((data) => {
      if (!active) return
      setPlan(data.plan); setError('')
    }).catch((caught) => { if (active) setError(caught.message) }).finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [])

  const update = (kind, id, patch) => setPlan((current) => ({ ...current, [kind]: current[kind].map((item) => item.id === id ? { ...item, ...patch } : item) }))
  const remove = (kind, id) => setPlan((current) => ({ ...current, [kind]: current[kind].filter((item) => item.id !== id) }))
  const addTask = (event) => {
    event.preventDefault()
    if (!taskTitle.trim()) return
    setPlan((current) => ({ ...current, tasks: [...current.tasks, { id: newId('task'), title: taskTitle.trim(), completed: false }] }))
    setTaskTitle(''); setStatus('')
  }
  const addMilestone = (event) => {
    event.preventDefault()
    if (!milestoneTitle.trim()) return
    setPlan((current) => ({ ...current, milestones: [...current.milestones, { id: newId('milestone'), title: milestoneTitle.trim(), date: '', completed: false }] }))
    setMilestoneTitle(''); setStatus('')
  }
  const save = async () => {
    setSaving(true); setError(''); setStatus('')
    try {
      const data = await api.put('/api/launch-tracker', { plan })
      setPlan(data.plan); setStatus(t('tracker.saved', 'Tracker saved to this workspace.'))
    } catch (caught) { setError(caught.message) } finally { setSaving(false) }
  }

  return <section id="market-launch-tracker" aria-labelledby="tracker-heading" className="space-y-gutter-lg">
    <ToolHeader id="tracker-heading" title={t('tracker.title', 'Launch Tracker')} subtitle={t('tracker.subtitle', 'Track business tasks, milestones, and progress from one plan.')} />
    <div className={cx(card, 'space-y-gutter-lg')}>
      <div className="flex flex-col justify-between gap-gutter-md sm:flex-row sm:items-end"><label className="max-w-md flex-1"><span className="input-label">{t('tracker.title', 'Launch Tracker')}</span><input aria-label="Launch plan title" value={plan.title} onChange={(event) => setPlan((current) => ({ ...current, title: event.target.value }))} className="input-field" /></label><div className="min-w-48 flex-1"><div className="mb-2 flex justify-between font-body text-label-lg"><span>{t('tracker.progress', 'Progress')}</span><span data-tracker-progress>{progress.progress}%</span></div><div className="h-3 overflow-hidden rounded-full bg-light-surface-container" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={progress.progress}><div className="h-full rounded-full bg-light-primary transition-all" style={{ width: `${progress.progress}%` }} /></div><p className="mt-1 font-body text-label-sm text-light-on-surface-variant">{progress.completedTasks}/{progress.totalTasks} {t('tracker.tasks', 'Tasks')} · {progress.completedMilestones}/{progress.totalMilestones} {t('tracker.milestones', 'Milestones')}</p></div></div>
      {loading && <p role="status" className="font-body text-label-lg text-light-on-surface-variant">{t('tracker.loading', 'Loading tracker…')}</p>}
      {error && <p role="alert" className="rounded-md bg-warning-container p-3 font-body text-label-lg text-on-warning-container">{error} {t('tracker.editFallback', 'You can still edit and save it.')}</p>}
      <div className="grid grid-cols-1 gap-gutter-xl lg:grid-cols-2">
        <div><div className="mb-gutter-md flex items-center justify-between"><h4 className="font-body text-title-md">{t('tracker.tasks', 'Tasks')}</h4><span className="font-mono text-mono-md text-light-primary">{progress.completedTasks}/{progress.totalTasks}</span></div><ul className="space-y-2">{plan.tasks.map((task) => <li key={task.id} data-tracker-task-id={task.id} className="flex items-start gap-2 rounded-md border border-light-outline-variant p-3"><input type="checkbox" aria-label={`Complete ${task.title}`} checked={task.completed} onChange={(event) => update('tasks', task.id, { completed: event.target.checked })} className="mt-1 text-light-primary" /><span className={cx('flex-1 font-body text-body-md', task.completed && 'line-through opacity-60')}>{task.title}</span><button type="button" aria-label={`${t('tracker.delete', 'Delete')} ${task.title}`} onClick={() => remove('tasks', task.id)} className="text-light-on-surface-variant hover:text-error"><Icon name="trash" className="h-4 w-4" /></button></li>)}</ul><form onSubmit={addTask} className="mt-gutter-md flex flex-col gap-2 sm:flex-row"><label className="sr-only" htmlFor="new-tracker-task">{t('tracker.addTask', 'Add task')}</label><input id="new-tracker-task" value={taskTitle} onChange={(event) => setTaskTitle(event.target.value)} placeholder={t('tracker.taskPlaceholder', 'New business task…')} className="input-field flex-1" /><button type="submit" className={primaryButton}><Icon name="plus" className="h-4 w-4" />{t('tracker.addTask', 'Add task')}</button></form></div>
        <div><div className="mb-gutter-md flex items-center justify-between"><h4 className="font-body text-title-md">{t('tracker.milestones', 'Milestones')}</h4><span className="font-mono text-mono-md text-light-primary">{progress.completedMilestones}/{progress.totalMilestones}</span></div><ul className="space-y-2">{plan.milestones.map((milestone) => <li key={milestone.id} data-tracker-milestone-id={milestone.id} className="rounded-md border border-light-outline-variant p-3"><div className="flex items-start gap-2"><input type="checkbox" aria-label={`Complete ${milestone.title}`} checked={milestone.completed} onChange={(event) => update('milestones', milestone.id, { completed: event.target.checked })} className="mt-1 text-light-primary" /><div className="flex-1"><span className={cx('font-body text-body-md', milestone.completed && 'line-through opacity-60')}>{milestone.title}</span><input type="date" aria-label={`${milestone.title} date`} value={milestone.date} onChange={(event) => update('milestones', milestone.id, { date: event.target.value })} className="mt-2 block w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-2 py-1 font-body text-label-sm" /></div><button type="button" aria-label={`${t('tracker.delete', 'Delete')} ${milestone.title}`} onClick={() => remove('milestones', milestone.id)} className="text-light-on-surface-variant hover:text-error"><Icon name="trash" className="h-4 w-4" /></button></div></li>)}</ul><form onSubmit={addMilestone} className="mt-gutter-md flex flex-col gap-2 sm:flex-row"><label className="sr-only" htmlFor="new-tracker-milestone">{t('tracker.addMilestone', 'Add milestone')}</label><input id="new-tracker-milestone" value={milestoneTitle} onChange={(event) => setMilestoneTitle(event.target.value)} placeholder={t('tracker.milestonePlaceholder', 'New milestone…')} className="input-field flex-1" /><button type="submit" className={primaryButton}><Icon name="plus" className="h-4 w-4" />{t('tracker.addMilestone', 'Add milestone')}</button></form></div>
      </div>
      <div className="flex flex-wrap items-center gap-3 border-t border-light-outline-variant pt-gutter-md"><button id="save-launch-tracker" type="button" onClick={save} disabled={saving} className={primaryButton}>{saving ? t('tracker.saving', 'Saving…') : t('tracker.save', 'Save tracker')}</button>{status && <p role="status" className="font-body text-label-lg text-success">{status}</p>}</div>
    </div>
  </section>
}
