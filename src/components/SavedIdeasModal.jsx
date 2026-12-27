import React from 'react'
import { Icon, Modal } from './UI'
import { formatCompactINR } from '../utils'

export default function SavedIdeasModal({ open, onClose, ideas, onSelect, onDelete, onNew }) {
  return (
    <Modal open={open} onClose={onClose} title="Your saved ideas" className="max-w-2xl">
      <p className="-mt-3 mb-6 font-body text-body-md text-light-on-surface-variant">Your guest workspace and account workspaces are stored securely by the API.</p>
      {ideas.length === 0 ? (
        <div className="rounded-md border border-dashed border-light-outline-variant p-8 text-center">
          <Icon name="folder" className="mx-auto h-8 w-8 text-light-primary" />
          <h3 className="mt-4 font-body text-title-md text-light-on-surface">No saved ideas yet</h3>
          <p className="mx-auto mt-2 max-w-sm font-body text-body-md text-light-on-surface-variant">Validate your first idea and it will appear here.</p>
          <button type="button" onClick={onNew} className="mt-5 rounded-full bg-light-primary px-6 py-3 font-body text-label-lg text-light-on-primary">Validate an idea</button>
        </div>
      ) : (
        <div className="space-y-3">
          {ideas.map((idea) => (
            <div key={idea.id} className="flex flex-col gap-3 rounded-md border border-light-outline-variant bg-light-surface-container-low p-4 sm:flex-row sm:items-center">
              <button type="button" onClick={() => onSelect(idea)} className="flex flex-1 items-center gap-3 text-left">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-light-primary-container font-mono text-title-md text-light-primary">{idea.report?.score ?? '—'}</span>
                <span><span className="block font-body text-title-md text-light-on-surface">{idea.name}</span><span className="mt-1 block font-body text-label-sm text-light-on-surface-variant">{idea.category} · {idea.city} · {formatCompactINR(idea.startingCapital)}</span></span>
              </button>
              <div className="flex gap-2">
                <button type="button" onClick={() => onSelect(idea)} className="rounded-full border border-light-outline-variant px-4 py-2 font-body text-label-sm text-light-primary hover:bg-light-primary-container">Open</button>
                <button type="button" onClick={() => onDelete(idea)} className="grid h-9 w-9 place-items-center rounded-full text-light-secondary hover:bg-light-secondary-container" aria-label={`Delete ${idea.name}`}><Icon name="trash" className="h-4 w-4" /></button>
              </div>
            </div>
          ))}
        </div>
      )}
      <button type="button" onClick={onNew} className="mt-6 inline-flex items-center gap-2 rounded-full bg-light-primary px-5 py-3 font-body text-label-lg text-light-on-primary"><Icon name="plus" className="h-4 w-4" /> New idea</button>
    </Modal>
  )
}
