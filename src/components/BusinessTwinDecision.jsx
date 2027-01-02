import React, { useState } from 'react'
import { useI18n } from '../i18n'
import useLocalStorage from '../useLocalStorage'
import { Icon } from './UI'
import { cx } from '../utils'

const choices = [
  ['pilot', 'businessTwin.pilot', 'Proceed with a cautious pilot'],
  ['revise', 'businessTwin.revise', 'Revise the assumptions'],
  ['pause', 'businessTwin.pause', 'Pause before investing'],
]

export default function BusinessTwinDecision({ result, form, selectedScenario = 'expected' }) {
  const { t } = useI18n()
  const [saved, setSaved] = useLocalStorage('udyam-business-twin-decision', null)
  const [choice, setChoice] = useState(saved?.choice || '')
  const [notes, setNotes] = useState(saved?.notes || '')
  const [notice, setNotice] = useState('')

  const save = () => {
    if (!choice) { setNotice(t('businessTwin.choiceRequired', 'Choose a decision before saving.')); return }
    const decision = { choice, notes, businessName: form?.name || result?.inputs?.name || '', scenario: selectedScenario, updatedAt: new Date().toISOString() }
    setSaved(decision); setNotice(t('businessTwin.saved', 'Decision saved in this browser.'))
  }

  return <section id="business-twin-decision" aria-labelledby="business-twin-decision-heading" className="scroll-mt-24 rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-gutter-lg shadow-sm">
    <div className="flex items-start gap-gutter-sm"><span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-light-primary font-mono text-label-lg text-light-on-primary">6</span><div><h3 id="business-twin-decision-heading" className="font-headline text-headline-md text-light-on-surface">{t('businessTwin.decisionTitle', 'Your decision')}</h3><p className="mt-1 max-w-3xl font-body text-label-sm text-light-on-surface-variant">{t('businessTwin.decisionDescription', 'Record what you want to do next. This decision is saved in this browser.')}</p></div></div>
    <fieldset className="mt-gutter-xl"><legend className="input-label">{t('businessTwin.choice', 'Decision')}</legend><div className="grid grid-cols-1 gap-gutter-md md:grid-cols-3">{choices.map(([id, key, fallback]) => <button key={id} type="button" role="radio" aria-checked={choice === id} data-business-twin-choice={id} onClick={() => { setChoice(id); setNotice('') }} className={cx('rounded-lg border p-gutter-md text-left font-body text-body-md transition', choice === id ? 'border-light-primary bg-light-primary-container text-light-on-primary-container' : 'border-light-outline-variant bg-light-surface-container-low text-light-on-surface hover:border-light-primary')}>{t(key, fallback)}</button>)}</div></fieldset>
    <label className="mt-gutter-lg block" htmlFor="business-twin-notes"><span className="input-label">{t('businessTwin.notes', 'Notes')}</span><textarea id="business-twin-notes" value={notes} onChange={(event) => setNotes(event.target.value)} placeholder={t('businessTwin.notesPlaceholder', 'What will you verify or change next?')} rows={3} className="input-field resize-y" /></label>
    <div className="mt-gutter-md flex flex-wrap items-center gap-3"><button id="save-business-twin-decision" type="button" onClick={save} className="inline-flex items-center gap-2 rounded-full bg-light-primary px-gutter-lg py-3 font-body text-label-lg text-light-on-primary"><Icon name="check" className="h-4 w-4" />{t('businessTwin.saveDecision', 'Save decision')}</button>{notice && <p role="status" className="font-body text-label-lg text-light-primary">{notice}</p>}</div>
    {saved?.updatedAt && <p className="mt-3 font-body text-label-sm text-light-on-surface-variant">{t('businessTwin.lastSaved', 'Last saved decision')}: {saved.businessName || result?.inputs?.name || '—'} · {saved.scenario || 'expected'}</p>}
  </section>
}
