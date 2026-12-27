import React, { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Eye, EyeOff, LoaderCircle, ShieldCheck, UserRound } from 'lucide-react'
import { api } from '../api'
import { Icon, Modal } from './UI'

const DEMO_ADMIN_EMAIL = 'admin@udyamher.in'
const DEMO_ADMIN_PASSWORD = 'Admin@123'

function FieldError({ errors, name }) {
  const message = errors.find((item) => item.path === name)?.message
  return message ? <p className="mt-1 font-body text-label-sm text-error" role="alert">{message}</p> : null
}

export default function AuthModal({ open, onClose, onAuthenticated }) {
  const [mode, setMode] = useState('login')
  const [access, setAccess] = useState('founder')
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [remember, setRemember] = useState(true)
  const [showPassword, setShowPassword] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [fieldErrors, setFieldErrors] = useState([])
  const [adminDemo, setAdminDemo] = useState(false)

  useEffect(() => {
    if (!open) return
    setMode('login')
    setAccess('founder')
    setForm({ name: '', email: '', password: '' })
    setRemember(true)
    setShowPassword(false)
    setError('')
    setFieldErrors([])
    api.get('/api/auth/config')
      .then((data) => setAdminDemo(Boolean(data.adminDemo)))
      .catch(() => setAdminDemo(false))
  }, [open])

  const update = (key, value) => {
    setForm((current) => ({ ...current, [key]: value }))
    setFieldErrors((current) => current.filter((item) => item.path !== key))
    setError('')
  }

  const changeAccess = (nextAccess) => {
    setAccess(nextAccess)
    setMode('login')
    setError('')
    setFieldErrors([])
    setForm((current) => ({ ...current, password: '' }))
  }

  const fillDemoAdmin = () => {
    setAccess('admin')
    setMode('login')
    setForm((current) => ({ ...current, email: DEMO_ADMIN_EMAIL, password: DEMO_ADMIN_PASSWORD }))
    setRemember(true)
    setError('')
    setFieldErrors([])
  }

  const submit = async (event) => {
    event.preventDefault()
    setSubmitting(true)
    setError('')
    setFieldErrors([])
    const isRegister = access === 'founder' && mode === 'register'
    const endpoint = access === 'admin'
      ? '/api/auth/admin/login'
      : isRegister ? '/api/auth/register' : '/api/auth/login'
    const payload = isRegister
      ? { name: form.name, email: form.email, password: form.password }
      : { email: form.email, password: form.password, remember }
    try {
      const result = await api.post(endpoint, payload)
      onAuthenticated(result.user)
      onClose()
    } catch (caught) {
      setError(caught.message)
      setFieldErrors(caught.fields || [])
    } finally {
      setSubmitting(false)
    }
  }

  const isRegister = access === 'founder' && mode === 'register'
  const title = access === 'admin' ? 'Admin sign in' : isRegister ? 'Create your founder account' : 'Welcome back'
  const passwordChecks = [
    form.password.length >= 8,
    /[A-Z]/.test(form.password),
    /\d/.test(form.password),
    /[^A-Za-z0-9]/.test(form.password),
  ]
  const passwordScore = passwordChecks.filter(Boolean).length

  return (
    <Modal open={open} onClose={onClose} title={title} className="max-w-4xl">
      <div className="grid grid-cols-1 gap-gutter-lg lg:grid-cols-12">
        <aside className="relative hidden overflow-hidden rounded-xl bg-light-primary p-gutter-lg text-light-on-primary lg:col-span-5 lg:flex lg:flex-col">
          <div className="absolute -right-16 -top-16 h-48 w-48 rounded-full bg-light-tertiary-container/20" aria-hidden="true" />
          <div className="relative">
            <span className="font-body text-label-sm uppercase tracking-wider text-light-primary-container">Your founder workspace</span>
            <h3 className="mt-gutter-md font-headline text-headline-md text-light-on-primary">Your next decision,<br />with numbers behind it.</h3>
            <p className="mt-gutter-sm font-body text-body-md text-light-primary-container">One calm place for your ideas, validation reports, and financial next steps.</p>
          </div>
          <div className="relative mt-gutter-xl rounded-lg border border-light-primary-container/30 bg-light-on-primary/10 p-gutter-md">
            <div className="flex items-center justify-between gap-gutter-sm">
              <span className="font-body text-label-sm text-light-primary-container">Feasibility snapshot</span>
              <span className="rounded-full bg-light-secondary-container px-2 py-1 font-body text-label-sm text-light-on-secondary-container">Pilot ready</span>
            </div>
            <div className="mt-gutter-sm flex items-end gap-gutter-sm"><span className="font-mono text-mono-lg text-light-on-primary">86</span><span className="pb-1 font-body text-label-sm text-light-primary-container">/ 100</span></div>
            <div className="mt-gutter-sm h-2 overflow-hidden rounded-full bg-light-on-primary/20"><div className="h-full w-[86%] rounded-full bg-light-secondary-container" /></div>
          </div>
          <ul className="relative mt-gutter-xl space-y-gutter-sm font-body text-body-md text-light-primary-container">
            {['Save every validation workspace', 'Pick up your checklist anywhere', 'Explore 12-month cash projections'].map((item) => <li key={item} className="flex items-center gap-gutter-sm"><Icon name="check" className="h-4 w-4 shrink-0 text-light-secondary-container" />{item}</li>)}
          </ul>
        </aside>

        <div className="lg:col-span-7">
          <p className="-mt-3 mb-gutter-md font-body text-body-md text-light-on-surface-variant">Keep your validation workspaces together and pick up where you left off.</p>
          <div className="mb-gutter-md grid grid-cols-2 rounded-full bg-light-surface-container-low p-1" aria-label="Account type">
            <button type="button" data-access="founder" aria-pressed={access === 'founder'} onClick={() => changeAccess('founder')} className={`inline-flex items-center justify-center gap-2 rounded-full px-4 py-2 font-body text-label-lg transition ${access === 'founder' ? 'bg-light-primary text-light-on-primary shadow-sm' : 'text-light-on-surface-variant hover:text-light-primary'}`}><UserRound className="h-4 w-4" />Founder</button>
            <button type="button" data-access="admin" aria-pressed={access === 'admin'} onClick={() => changeAccess('admin')} className={`inline-flex items-center justify-center gap-2 rounded-full px-4 py-2 font-body text-label-lg transition ${access === 'admin' ? 'bg-light-tertiary text-light-on-tertiary shadow-sm' : 'text-light-on-surface-variant hover:text-light-primary'}`}><ShieldCheck className="h-4 w-4" />Admin</button>
          </div>

          {access === 'founder' && <div className="mb-gutter-md grid grid-cols-2 rounded-full bg-light-surface-container-low p-1">
            {['login', 'register'].map((item) => <button key={item} type="button" data-auth-mode={item} onClick={() => { setMode(item); setError(''); setFieldErrors([]); setForm((current) => ({ ...current, password: '' })) }} className={`rounded-full px-4 py-2 font-body text-label-lg transition ${mode === item ? 'bg-light-primary-container text-light-primary shadow-sm' : 'text-light-on-surface-variant hover:text-light-primary'}`}>{item === 'login' ? 'Sign in' : 'Create account'}</button>)}
          </div>}

          {access === 'admin' && <div className="mb-gutter-md rounded-md border border-light-tertiary-container bg-light-tertiary-container/60 p-gutter-sm"><p className="font-body text-label-lg text-light-on-tertiary-container">Restricted platform access</p><p className="mt-1 font-body text-label-sm text-light-on-surface-variant">Use an administrator account configured for this deployment.</p></div>}

          <motion.div key={`${access}-${mode}`} initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.18 }}>
              <form onSubmit={submit} className="space-y-gutter-md" noValidate>
                {isRegister && <label className="block"><span className="input-label">Your name</span><input className="input-field" required minLength={2} autoComplete="name" value={form.name} onChange={(event) => update('name', event.target.value)} placeholder="Founder name" /><FieldError errors={fieldErrors} name="name" /></label>}
                <label className="block"><span className="input-label">Email address</span><input type="email" className="input-field" required autoComplete="email" value={form.email} onChange={(event) => update('email', event.target.value)} placeholder={access === 'admin' ? 'admin@your-domain.com' : 'you@example.com'} aria-invalid={Boolean(fieldErrors.find((item) => item.path === 'email'))} /><FieldError errors={fieldErrors} name="email" /></label>
                <label className="block"><span className="input-label">Password</span><span className="relative block"><input type={showPassword ? 'text' : 'password'} className="input-field pr-12" required minLength={isRegister ? 8 : 1} maxLength={72} autoComplete={isRegister ? 'new-password' : 'current-password'} value={form.password} onChange={(event) => update('password', event.target.value)} placeholder={isRegister ? 'At least 8 characters' : 'Your password'} aria-invalid={Boolean(fieldErrors.find((item) => item.path === 'password'))} /><button type="button" onClick={() => setShowPassword((current) => !current)} className="absolute right-3 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-full text-light-on-surface-variant transition hover:bg-light-primary-container hover:text-light-primary" aria-label={showPassword ? 'Hide password' : 'Show password'}>{showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}</button></span><FieldError errors={fieldErrors} name="password" /></label>

                {isRegister && <div className="rounded-md bg-light-surface-container-low p-gutter-sm"><div className="flex gap-1" aria-hidden="true">{passwordChecks.map((checked, index) => <span key={index} className={`h-1.5 flex-1 rounded-full ${checked ? index < 2 ? 'bg-light-primary' : 'bg-light-secondary' : 'bg-light-outline-variant'}`} />)}</div><p className="mt-2 font-body text-label-sm text-light-on-surface-variant">{passwordScore === 4 ? 'Strong password' : 'Use 8+ characters with a capital, number, and symbol.'}</p></div>}

                {!isRegister && <label className="flex cursor-pointer items-start gap-gutter-sm font-body text-label-sm text-light-on-surface-variant"><input type="checkbox" checked={remember} onChange={(event) => setRemember(event.target.checked)} className="mt-0.5 h-4 w-4 accent-light-primary" /><span>Keep me signed in <span className="text-light-on-surface">({remember ? '30 days' : '24 hours'})</span></span></label>}

                {error && <div className="rounded-md bg-error-container p-gutter-sm font-body text-label-lg text-on-error-container" role="alert">{error}</div>}
                <button type="submit" data-auth-submit disabled={submitting} className="inline-flex w-full items-center justify-center gap-gutter-sm rounded-full bg-light-primary px-6 py-3 font-body text-label-lg text-light-on-primary transition hover:-translate-y-0.5 hover:opacity-95 disabled:translate-y-0 disabled:opacity-60">{submitting ? <LoaderCircle className="h-4 w-4 animate-spin" /> : access === 'admin' ? <ShieldCheck className="h-4 w-4" /> : <Icon name="user" className="h-4 w-4" />}{submitting ? 'Please wait…' : access === 'admin' ? 'Sign in as admin' : isRegister ? 'Create account' : 'Sign in to my workspace'}</button>
              </form>
          </motion.div>

          {access === 'admin' && adminDemo && <button id="demo-admin-fill" type="button" onClick={fillDemoAdmin} className="mt-gutter-md w-full rounded-md border border-dashed border-light-tertiary bg-light-tertiary-container/50 px-4 py-3 text-left transition hover:bg-light-tertiary-container"><span className="block font-body text-label-lg text-light-on-tertiary-container">Try the local demo admin</span><span className="mt-1 block font-body text-label-sm text-light-on-surface-variant">Fill the demo email and password, then sign in.</span></button>}
          <p className="mt-gutter-md text-center font-body text-label-sm text-light-on-surface-variant">Passwords are hashed · Sessions use httpOnly cookies</p>
        </div>
      </div>
    </Modal>
  )
}
