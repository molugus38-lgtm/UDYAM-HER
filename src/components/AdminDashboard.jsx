import React, { useEffect, useState } from 'react'
import { ArrowLeft, ShieldCheck } from 'lucide-react'
import { api } from '../api'
import { Logo } from './UI'

export default function AdminDashboard({ user, onBack, onLogout }) {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    setLoading(true)
    api.get('/api/admin/overview')
      .then((response) => { if (active) { setData(response); setError('') } })
      .catch((caught) => { if (active) setError(caught.message) })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [user])

  const stats = data?.stats || {}
  const cards = [
    ['Founder accounts', stats.founders || 0],
    ['Saved ideas', stats.ideas || 0],
    ['Newsletter subscribers', stats.subscribers || 0],
    ['Administrators', stats.admins || 0],
  ]

  return (
    <div id="admin-overview" className="min-h-screen bg-light-surface font-body text-light-on-surface">
      <header className="sticky top-0 z-40 border-b border-light-outline-variant bg-light-surface">
        <div className="mx-auto flex h-20 max-w-7xl items-center justify-between gap-gutter-md px-gutter-md md:px-gutter-xl">
          <Logo />
          <div className="flex items-center gap-gutter-sm"><button type="button" onClick={onBack} className="inline-flex items-center gap-2 rounded-full px-3 py-2 font-body text-label-lg text-light-primary transition hover:bg-light-primary-container"><ArrowLeft className="h-4 w-4" />Back to website</button><button type="button" onClick={onLogout} className="hidden rounded-full border border-light-outline-variant px-4 py-2 font-body text-label-lg text-light-primary transition hover:bg-light-primary-container sm:inline-flex">Sign out</button></div>
        </div>
      </header>
      <main className="mx-auto max-w-7xl px-gutter-md py-12 md:px-gutter-xl md:py-16">
        <div className="flex flex-col justify-between gap-gutter-md md:flex-row md:items-end">
          <div><span className="inline-flex items-center gap-2 rounded-full bg-light-tertiary-container px-3 py-1 font-body text-label-sm text-light-on-tertiary-container"><ShieldCheck className="h-4 w-4" />Administrator workspace</span><h1 className="mt-gutter-md text-balance font-headline text-headline-lg-mobile text-light-on-surface md:text-headline-lg">Platform overview</h1><p className="mt-gutter-sm font-body text-body-lg text-light-on-surface-variant">Signed in as {user?.email}. Review platform activity and recent founder validations.</p></div>
        </div>

        {loading && <p className="mt-gutter-xl rounded-md bg-light-surface-container-low p-gutter-lg font-body text-body-md text-light-on-surface-variant" role="status">Loading administrator overview…</p>}
        {error && <div className="mt-gutter-xl rounded-md bg-error-container p-gutter-lg text-on-error-container" role="alert"><p className="font-body text-title-md">{error}</p><button type="button" onClick={onBack} className="mt-gutter-sm font-body text-label-lg underline">Return to the website</button></div>}
        {data && <>
          <div className="mt-gutter-xl grid grid-cols-1 gap-gutter-md sm:grid-cols-2 lg:grid-cols-4">{cards.map(([label, value]) => <div key={label} className="rounded-lg border border-light-outline-variant bg-light-surface-container-lowest p-gutter-lg shadow-sm"><p className="font-body text-label-sm text-light-on-surface-variant">{label}</p><p className="mt-gutter-sm font-mono text-mono-lg tabular-nums text-light-primary">{Number(value).toLocaleString('en-IN')}</p></div>)}</div>
          <section className="mt-gutter-xl overflow-hidden rounded-xl border border-light-outline-variant bg-light-surface-container-lowest shadow-sm" aria-labelledby="recent-ideas-heading">
            <div className="border-b border-light-outline-variant p-gutter-lg"><h2 id="recent-ideas-heading" className="font-headline text-title-lg text-light-on-surface">Recent validations</h2><p className="mt-1 font-body text-label-sm text-light-on-surface-variant">The latest ideas saved across founder workspaces.</p></div>
            {data.recentIdeas.length ? <div className="overflow-x-auto"><table className="w-full min-w-[640px] text-left"><thead className="bg-light-surface-container-low font-body text-label-sm text-light-on-surface-variant"><tr><th className="px-gutter-lg py-3">Idea</th><th className="px-gutter-lg py-3">Category</th><th className="px-gutter-lg py-3">City</th><th className="px-gutter-lg py-3">Last updated</th></tr></thead><tbody className="divide-y divide-light-outline-variant font-body text-body-md">{data.recentIdeas.map((idea) => <tr key={idea.id}><td className="px-gutter-lg py-4 font-semibold text-light-on-surface">{idea.name}</td><td className="px-gutter-lg py-4">{idea.category}</td><td className="px-gutter-lg py-4">{idea.city}</td><td className="px-gutter-lg py-4 text-light-on-surface-variant">{new Date(idea.updatedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</td></tr>)}</tbody></table></div> : <p className="p-gutter-lg font-body text-body-md text-light-on-surface-variant">No saved ideas yet. New founder validations will appear here.</p>}
          </section>
          <p className="mt-gutter-lg font-body text-label-sm text-light-on-surface-variant">Administrator sessions are role-checked on every overview request. Founder workspaces remain isolated.</p>
        </>}
      </main>
    </div>
  )
}
