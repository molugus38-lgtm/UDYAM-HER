import React, { useCallback, useEffect, useState } from 'react'
import { api } from './api'
import { SAMPLE_IDEAS } from './data'
import Landing from './components/Landing'
import IdeaForm from './components/IdeaForm'
import AuthModal from './components/AuthModal'
import SavedIdeasModal from './components/SavedIdeasModal'
import FinancialPlanningScreen from './components/FinancialPlanningScreen'
import AdminDashboard from './components/AdminDashboard'
import { Modal, Toast } from './components/UI'
import { SECTION_IDS, normalizeSection, sectionFromHash } from './sectionNavigation'

export default function App() {
  const [user, setUser] = useState(null)
  const [samples, setSamples] = useState(SAMPLE_IDEAS)
  const [savedIdeas, setSavedIdeas] = useState([])
  const [activeIdea, setActiveIdea] = useState(SAMPLE_IDEAS[0])
  const [samplesLoading, setSamplesLoading] = useState(true)
  const [samplesError, setSamplesError] = useState('')
  const [ideaForm, setIdeaForm] = useState({ open: false, initial: null })
  const [authOpen, setAuthOpen] = useState(false)
  const [screen, setScreen] = useState('home')
  const [activeSection, setActiveSection] = useState(() => sectionFromHash(window.location.hash))
  const [savedOpen, setSavedOpen] = useState(false)
  const [legal, setLegal] = useState(null)
  const [financeSeed, setFinanceSeed] = useState(null)
  const [toast, setToast] = useState('')

  const notify = useCallback((message) => setToast(message), [])
  const showSection = useCallback((id) => {
    const section = normalizeSection(id)
    if (!SECTION_IDS.includes(section)) return
    setScreen('home')
    setActiveSection(section)
    const hash = `#${section}`
    if (window.location.hash !== hash) window.history.pushState({ section }, '', hash)
  }, [])

  useEffect(() => {
    const handleLocationChange = () => {
      setScreen('home')
      setActiveSection(sectionFromHash(window.location.hash))
    }
    window.addEventListener('popstate', handleLocationChange)
    window.addEventListener('hashchange', handleLocationChange)
    return () => {
      window.removeEventListener('popstate', handleLocationChange)
      window.removeEventListener('hashchange', handleLocationChange)
    }
  }, [])

  useEffect(() => {
    if (!toast) return undefined
    const timer = window.setTimeout(() => setToast(''), 4500)
    return () => window.clearTimeout(timer)
  }, [toast])

  const loadSamples = useCallback(async () => {
    setSamplesLoading(true)
    setSamplesError('')
    try {
      const data = await api.get('/api/validations/samples')
      setSamples(data.ideas)
    } catch (error) {
      setSamplesError(error.message)
    } finally {
      setSamplesLoading(false)
    }
  }, [])

  const refreshIdeas = useCallback(async () => {
    const data = await api.get('/api/ideas')
    setSavedIdeas(data.ideas)
    return data.ideas
  }, [])

  const loadAccount = useCallback(async () => {
    try {
      const me = await api.get('/api/auth/me')
      setUser(me.user)
      await refreshIdeas()
    } catch {
      // The public sample workspace remains usable if the account API is unavailable.
    }
  }, [refreshIdeas])

  useEffect(() => {
    loadSamples()
    loadAccount()
  }, [loadSamples, loadAccount])

  const openValidation = (prefill = '') => {
    const initial = prefill && typeof prefill === 'object' && !prefill.nativeEvent
      ? prefill
      : { name: typeof prefill === 'string' ? prefill : '' }
    setIdeaForm({ open: true, initial })
  }

  const handleAuthenticated = async (nextUser) => {
    setUser(nextUser)
    setScreen(nextUser.role === 'admin' ? 'admin' : 'home')
    try { await refreshIdeas(); notify(nextUser.role === 'admin' ? 'Administrator workspace is ready.' : `Welcome, ${nextUser.name}. Your workspace is ready.`) } catch (error) { notify(error.message) }
  }

  const handleLogout = async () => {
    try {
      await api.post('/api/auth/logout', {})
      setUser(null)
      setScreen('home')
      setSavedIdeas([])
      setActiveIdea(SAMPLE_IDEAS[0])
      setFinanceSeed(null)
      notify('You have been signed out.')
    } catch (error) { notify(error.message) }
  }

  const handleSaved = (idea, editing) => {
    setActiveIdea(idea)
    setFinanceSeed(null)
    setSavedIdeas((previous) => [idea, ...previous.filter((item) => item.id !== idea.id)])
    notify(editing ? 'Your validation has been updated.' : 'Your validation workspace is ready.')
    showSection('dashboard')
  }

  const handleSelect = (idea) => {
    setActiveIdea(idea)
    setFinanceSeed(null)
    setSavedOpen(false)
    showSection('dashboard')
  }

  const handleAssistantIdeaSelect = useCallback((idea) => {
    setActiveIdea(idea)
    setFinanceSeed(null)
    setSavedOpen(false)
  }, [])

  const handleToggleChecklist = async (idea, taskId, completed) => {
    if (idea.isSample) {
      setActiveIdea((current) => current?.id === idea.id ? { ...current, checklist: current.checklist.map((task) => task.id === taskId ? { ...task, completed } : task) } : current)
      return
    }
    try {
      const data = await api.patch(`/api/ideas/${idea.id}/checklist`, { checklist: [{ id: taskId, completed }] })
      setActiveIdea(data.idea)
      setSavedIdeas((previous) => previous.map((item) => item.id === data.idea.id ? data.idea : item))
    } catch (error) { notify(error.message) }
  }

  const handleSimulate = (idea) => {
    setFinanceSeed({
      startingCapital: idea.startingCapital,
      monthlyFixedCosts: idea.monthlyFixedCosts,
      profitPerOrder: idea.averageOrderValue - idea.unitCost,
      averageOrderValue: idea.averageOrderValue,
      unitCost: idea.unitCost,
      monthlyOrders: idea.monthlyOrders,
    })
    showSection('financial-planning')
  }

  const handleDelete = async (idea) => {
    if (!window.confirm(`Delete “${idea.name}” from your workspace?`)) return
    try {
      await api.delete(`/api/ideas/${idea.id}`)
      setSavedIdeas((previous) => previous.filter((item) => item.id !== idea.id))
      if (activeIdea?.id === idea.id) {
        setActiveIdea(SAMPLE_IDEAS[0])
        setFinanceSeed(null)
      }
      notify('Idea deleted from your workspace.')
    } catch (error) { notify(error.message) }
  }

  const closeIdeaForm = () => setIdeaForm({ open: false, initial: null })

  return (
    <>
      {screen === 'finance' ? (
        <FinancialPlanningScreen seed={financeSeed} user={user} onBack={() => setScreen('home')} onLogout={handleLogout} />
      ) : screen === 'admin' ? (
        <AdminDashboard user={user} onBack={() => setScreen('home')} onLogout={handleLogout} />
      ) : (
        <Landing
          activeSection={activeSection} onSectionChange={showSection}
          user={user} samples={samples} activeIdea={activeIdea} savedIdeas={savedIdeas}
          onValidate={openValidation} onAuth={() => setAuthOpen(true)} onLogout={handleLogout}
          onOpenSaved={() => setSavedOpen(true)} onSelectIdea={handleSelect}
          onToggleChecklist={handleToggleChecklist} onSimulate={handleSimulate}
          onEditIdea={(idea) => setIdeaForm({ open: true, initial: idea })}
          onRetrySamples={loadSamples} samplesLoading={samplesLoading} samplesError={samplesError}
          financeSeed={financeSeed} onLegal={setLegal}
          assistantIdeas={[...samples, ...savedIdeas]} onAssistantIdeaSelect={handleAssistantIdeaSelect}
          onOpenFinance={() => setScreen('finance')}
          onOpenFinancialProjections={(seed) => {
            if (seed) setFinanceSeed(seed)
            setScreen('finance')
          }}
          onOpenAdmin={() => setScreen('admin')}
        />
      )}
      <IdeaForm open={ideaForm.open} onClose={closeIdeaForm} onSaved={handleSaved} initialIdea={ideaForm.initial} />
      <AuthModal open={authOpen} onClose={() => setAuthOpen(false)} onAuthenticated={handleAuthenticated} />
      <SavedIdeasModal open={savedOpen} onClose={() => setSavedOpen(false)} ideas={savedIdeas} onSelect={handleSelect} onDelete={handleDelete} onNew={() => { setSavedOpen(false); openValidation() }} />
      <Modal open={Boolean(legal)} onClose={() => setLegal(null)} title={legal === 'privacy' ? 'Privacy Policy' : 'Terms of Use'} className="max-w-xl">
        <div className="space-y-4 font-body text-body-md leading-7 text-light-on-surface-variant">
          {legal === 'privacy' ? <><p>UDYAM HER stores the account details, idea inputs, validation reports and newsletter subscription you provide so the product can function.</p><p>Passwords are hashed, session cookies are httpOnly, and idea ownership is checked on every saved-workspace request. This demo does not sell personal data.</p><p>You can delete a saved idea from your workspace at any time. Newsletter emails are stored for the founder brief.</p></> : <><p>UDYAM HER provides illustrative business-validation benchmarks and educational planning tools.</p><p>Scores and financial outputs are estimates, not guaranteed outcomes, investment advice, or legal advice. Verify licences, taxes and financial assumptions with qualified professionals before investing.</p><p>Do not misuse the service or attempt to access another founder’s workspace.</p></>}
        </div>
      </Modal>
      <Toast message={toast} onClose={() => setToast('')} />
    </>
  )
}
