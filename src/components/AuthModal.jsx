import React, { useEffect, useState } from 'react'
import { LoaderCircle } from 'lucide-react'
import { api } from '../api'
import { Icon, Modal } from './UI'

export default function AuthModal({ open, onClose, onAuthenticated }) {
  const [mode, setMode] = useState('login')
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (open) { setError(''); setForm({ name: '', email: '', password: '' }) }
  }, [open])

  const submit = async (event) => {
    event.preventDefault()
    setSubmitting(true)
    setError('')
    try {
      const result = await api.post(`/api/auth/${mode === 'login' ? 'login' : 'register'}`, form)
      onAuthenticated(result.user)
      onClose()
    } catch (caught) {
      setError(caught.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Modal open={open} onClose={onClose} title={mode === 'login' ? 'Welcome back' : 'Create your founder account'} className="max-w-md">
      <p className="-mt-3 mb-6 font-body text-body-md text-light-on-surface-variant">Keep your validation workspaces together and pick up where you left off.</p>
      <div className="mb-6 grid grid-cols-2 rounded-full bg-light-surface-container-low p-1">
        {['login', 'register'].map((item) => <button key={item} type="button" onClick={() => { setMode(item); setError('') }} className={`rounded-full px-4 py-2 font-body text-label-lg transition ${mode === item ? 'bg-light-primary text-light-on-primary shadow-sm' : 'text-light-on-surface-variant hover:text-light-primary'}`}>{item === 'login' ? 'Sign in' : 'Create account'}</button>)}
      </div>
      <form onSubmit={submit} className="space-y-4">
        {mode === 'register' && <label className="block"><span className="input-label">Your name</span><input className="input-field" required minLength={2} value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} placeholder="Founder name" /></label>}
        <label className="block"><span className="input-label">Email address</span><input type="email" className="input-field" required value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} placeholder="you@example.com" /></label>
        <label className="block"><span className="input-label">Password</span><input type="password" className="input-field" required minLength={mode === 'register' ? 8 : 1} maxLength={72} value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} placeholder={mode === 'register' ? 'At least 8 characters' : 'Your password'} /></label>
        {error && <p className="rounded-md bg-error-container p-3 font-body text-label-lg text-on-error-container" role="alert">{error}</p>}
        <button type="submit" disabled={submitting} className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-light-primary px-6 py-3 font-body text-label-lg text-light-on-primary transition hover:opacity-95 disabled:opacity-60">
          {submitting ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Icon name="user" className="h-4 w-4" />}
          {submitting ? 'Please wait…' : mode === 'login' ? 'Sign in' : 'Create account'}
        </button>
      </form>
      <p className="mt-5 text-center font-body text-label-sm text-light-on-surface-variant">Your password is hashed and your session cookie is httpOnly.</p>
    </Modal>
  )
}
