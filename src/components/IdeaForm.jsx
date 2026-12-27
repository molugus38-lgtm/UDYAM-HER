import React, { useEffect, useState } from 'react'
import { AlertCircle, LoaderCircle } from 'lucide-react'
import { api } from '../api'
import { CATEGORIES, CITIES, CATEGORY_NAMES } from '../../shared/data.js'
import { Icon, Modal } from './UI'

const benchmark = (category = 'Food & D2C') => {
  const item = CATEGORIES[category] || CATEGORIES['Food & D2C']
  return {
    startingCapital: item.capital,
    monthlyFixedCosts: item.fixedCosts,
    averageOrderValue: item.averageOrderValue,
    unitCost: item.unitCost,
    monthlyOrders: item.orders,
  }
}

const blankForm = () => ({
  name: '', tagline: '', category: 'Food & D2C', city: 'Pune', description: '', targetCustomer: '',
  ...benchmark(),
})

const fromIdea = (idea) => idea ? {
  name: idea.name || '', tagline: idea.tagline || idea.report?.subtitle || '',
  category: idea.category || 'Food & D2C', city: idea.city || 'Pune',
  description: idea.description || '', targetCustomer: idea.targetCustomer || '',
  startingCapital: idea.startingCapital ?? benchmark().startingCapital,
  monthlyFixedCosts: idea.monthlyFixedCosts ?? benchmark().monthlyFixedCosts,
  averageOrderValue: idea.averageOrderValue ?? benchmark().averageOrderValue,
  unitCost: idea.unitCost ?? benchmark().unitCost,
  monthlyOrders: idea.monthlyOrders ?? benchmark().monthlyOrders,
} : blankForm()

export default function IdeaForm({ open, onClose, onSaved, initialIdea = null }) {
  const editing = Boolean(initialIdea?.id && !initialIdea.isSample)
  const [form, setForm] = useState(() => fromIdea(initialIdea))
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [fieldErrors, setFieldErrors] = useState([])

  useEffect(() => {
    if (open) {
      setForm(fromIdea(initialIdea))
      setError('')
      setFieldErrors([])
    }
  }, [open, initialIdea])

  const update = (key, value) => {
    setForm((previous) => ({ ...previous, [key]: value }))
    setFieldErrors((previous) => previous.filter((item) => item.path !== key))
  }
  const updateCategory = (category) => {
    setForm((previous) => ({ ...previous, category, ...benchmark(category) }))
  }
  const numberValue = (event) => event.target.value === '' ? '' : Number(event.target.value)
  const errorFor = (path) => fieldErrors.find((item) => item.path === path)?.message

  const handleSubmit = async (event) => {
    event.preventDefault()
    setSubmitting(true)
    setError('')
    setFieldErrors([])
    const payload = {
      ...form,
      startingCapital: Number(form.startingCapital),
      monthlyFixedCosts: Number(form.monthlyFixedCosts),
      averageOrderValue: Number(form.averageOrderValue),
      unitCost: Number(form.unitCost),
      monthlyOrders: Number(form.monthlyOrders),
    }
    try {
      const result = editing
        ? await api.patch(`/api/ideas/${initialIdea.id}`, payload)
        : await api.post('/api/validations', payload)
      onSaved(result.idea, editing)
      onClose()
    } catch (caught) {
      setError(caught.message)
      setFieldErrors(caught.fields || [])
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Modal open={open} onClose={onClose} title={editing ? 'Refine your business idea' : 'Validate your business idea'} className="max-w-3xl">
      <p className="-mt-3 mb-6 font-body text-body-md text-light-on-surface-variant">Share the concept and your realistic numbers. We’ll calculate a clear scorecard and a low-risk next step.</p>
      <form onSubmit={handleSubmit} className="space-y-7">
        <div>
          <h3 className="mb-4 font-body text-title-md text-light-primary">The concept</h3>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Idea name" required error={errorFor('name')} className="sm:col-span-2">
              <input className="input-field" value={form.name} onChange={(event) => update('name', event.target.value)} placeholder="e.g. Millet Cloud Kitchen" />
            </Field>
            <Field label="One-line promise" className="sm:col-span-2">
              <input className="input-field" value={form.tagline} onChange={(event) => update('tagline', event.target.value)} placeholder="What makes your idea meaningful?" />
            </Field>
            <Field label="Category" required>
              <select className="input-field" value={form.category} onChange={(event) => updateCategory(event.target.value)}>{CATEGORY_NAMES.map((category) => <option key={category}>{category}</option>)}</select>
            </Field>
            <Field label="City" required error={errorFor('city')}>
              <input className="input-field" list="udyam-city-options" value={form.city} onChange={(event) => update('city', event.target.value)} placeholder="Pune" />
              <datalist id="udyam-city-options">{CITIES.map((city) => <option key={city.name} value={city.name} />)}</datalist>
            </Field>
            <Field label="Tell us about the idea" required error={errorFor('description')} className="sm:col-span-2">
              <textarea className="input-field min-h-28 resize-y" value={form.description} onChange={(event) => update('description', event.target.value)} placeholder="What do you plan to sell, and who is it for?" />
            </Field>
            <Field label="Target customer" required error={errorFor('targetCustomer')} className="sm:col-span-2">
              <input className="input-field" value={form.targetCustomer} onChange={(event) => update('targetCustomer', event.target.value)} placeholder="e.g. Working professionals and health-conscious families" />
            </Field>
          </div>
        </div>

        <div>
          <div className="mb-4 flex items-center justify-between gap-3">
            <h3 className="font-body text-title-md text-light-primary">Your numbers</h3>
            <span className="font-body text-label-sm text-light-on-surface-variant">Category benchmarks are prefilled</span>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <NumberField label="Starting capital (₹)" name="startingCapital" value={form.startingCapital} onChange={numberValue} min={1000} error={errorFor('startingCapital')} />
            <NumberField label="Monthly fixed costs (₹)" name="monthlyFixedCosts" value={form.monthlyFixedCosts} onChange={numberValue} min={0} error={errorFor('monthlyFixedCosts')} />
            <NumberField label="Average order value (₹)" name="averageOrderValue" value={form.averageOrderValue} onChange={numberValue} min={1} error={errorFor('averageOrderValue')} />
            <NumberField label="Cost per order (₹)" name="unitCost" value={form.unitCost} onChange={numberValue} min={0} error={errorFor('unitCost')} />
            <NumberField label="Expected monthly orders" name="monthlyOrders" value={form.monthlyOrders} onChange={numberValue} min={1} error={errorFor('monthlyOrders')} />
          </div>
        </div>

        {error && <div className="flex items-start gap-2 rounded-md bg-error-container p-4 font-body text-label-lg text-on-error-container" role="alert"><AlertCircle className="mt-0.5 h-4 w-4 shrink-0" /><span>{error}</span></div>}
        <div className="rounded-md bg-light-tertiary-container p-4 font-body text-body-md text-light-on-tertiary-container">
          Your workspace is saved to this browser session. Create an account later to keep it across devices. Benchmarks are illustrative, not financial or legal advice.
        </div>
        <div className="flex flex-col-reverse gap-3 border-t border-light-outline-variant pt-5 sm:flex-row sm:justify-end">
          <button type="button" onClick={onClose} className="rounded-full border border-light-outline-variant px-6 py-3 font-body text-label-lg text-light-on-surface transition hover:bg-light-surface-container-low">Cancel</button>
          <button type="submit" disabled={submitting} className="inline-flex items-center justify-center gap-2 rounded-full bg-light-primary px-6 py-3 font-body text-label-lg text-light-on-primary transition hover:-translate-y-0.5 hover:opacity-95 disabled:translate-y-0 disabled:opacity-60">
            {submitting ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Icon name="insights" className="h-4 w-4" />}
            {submitting ? 'Calculating…' : editing ? 'Update validation' : 'Check feasibility'}
          </button>
        </div>
      </form>
    </Modal>
  )
}

function Field({ label, required, error, children, className = '' }) {
  return <label className={`block ${className}`}><span className="input-label">{label}{required && <span className="text-light-secondary"> *</span>}</span>{children}{error && <span className="mt-1 block font-body text-label-sm text-error">{error}</span>}</label>
}

function NumberField({ label, name, value, onChange, min, error }) {
  return <Field label={label} required error={error}><input type="number" name={name} min={min} step="1" className="input-field" value={value} onChange={onChange} /></Field>
}
