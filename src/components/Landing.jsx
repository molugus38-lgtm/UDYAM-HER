import React, { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { api } from '../api'
import { STORIES, TESTIMONIALS } from '../data'
import { Icon, Logo } from './UI'
import ValidationLab from './ValidationLab'
import MarketInsights from './MarketInsights'
import FinancialPlanner from './FinancialPlanner'
import { SECTION_TABS } from '../sectionNavigation'

const navItems = [
  ['About', 'about'], ['How It Works', 'how-it-works'], ['Validation Lab', 'dashboard'],
  ['Market Insights', 'market-insights'], ['Financials', 'financial-planning'], ['Stories', 'stories'],
]

export default function Landing({
  activeSection, onSectionChange,
  user, samples, activeIdea, savedIdeas, onValidate, onAuth, onLogout, onOpenSaved,
  onSelectIdea, onToggleChecklist, onSimulate, onEditIdea, onRetrySamples,
  samplesLoading, samplesError, financeSeed, onLegal, onOpenFinance, onOpenAdmin,
}) {
  const [menuOpen, setMenuOpen] = useState(false)
  const [quickIdea, setQuickIdea] = useState('')
  const tabListRef = useRef(null)
  const closeMenu = () => setMenuOpen(false)
  const selectSection = (id) => {
    onSectionChange(id)
    closeMenu()
  }
  const handleTabKeyDown = (event) => {
    const currentIndex = SECTION_TABS.findIndex(([id]) => id === activeSection)
    let nextIndex
    if (event.key === 'ArrowRight') nextIndex = (currentIndex + 1) % SECTION_TABS.length
    else if (event.key === 'ArrowLeft') nextIndex = (currentIndex - 1 + SECTION_TABS.length) % SECTION_TABS.length
    else if (event.key === 'Home') nextIndex = 0
    else if (event.key === 'End') nextIndex = SECTION_TABS.length - 1
    else return
    event.preventDefault()
    const nextId = SECTION_TABS[nextIndex][0]
    selectSection(nextId)
    tabListRef.current?.querySelector(`[data-section-tab="${nextId}"]`)?.focus()
  }

  useEffect(() => {
    const tabList = tabListRef.current
    const activeTab = tabList?.querySelector(`[data-section-tab="${activeSection}"]`)
    if (tabList && activeTab) {
      const left = activeTab.offsetLeft - (tabList.clientWidth - activeTab.offsetWidth) / 2
      tabList.scrollTo?.({ left: Math.max(0, left), behavior: 'smooth' })
    }
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [activeSection])

  return (
    <div className="flex min-h-screen flex-col bg-light-surface font-body text-light-on-surface antialiased">
      <header className="sticky top-0 z-40 border-b border-light-outline-variant bg-light-surface">
        <div className="mx-auto flex h-20 max-w-7xl items-center justify-between gap-gutter-md px-gutter-md md:px-gutter-xl">
          <Logo onClick={() => selectSection('hero')} />
          <nav aria-label="Primary navigation" className="hidden items-center gap-gutter-lg lg:flex">
            {navItems.map(([label, id]) => <a key={id} href={`#${id}`} onClick={(event) => { event.preventDefault(); selectSection(id) }} className="font-body text-label-lg text-light-on-surface-variant transition-colors duration-state-change hover:text-light-primary">{label}</a>)}
          </nav>
          <div className="flex items-center gap-gutter-sm">
            {user ? <>{user.role === 'admin' ? <button type="button" onClick={onOpenAdmin} className="hidden rounded-full px-3 py-2 font-body text-label-lg text-light-tertiary transition hover:bg-light-tertiary-container sm:inline-flex">Admin overview</button> : <button type="button" onClick={onOpenSaved} className="hidden rounded-full px-3 py-2 font-body text-label-lg text-light-primary transition hover:bg-light-primary-container sm:inline-flex">My ideas</button>}<button type="button" onClick={onLogout} className="hidden h-10 w-10 place-items-center rounded-full text-light-primary transition hover:bg-light-primary-container sm:grid" aria-label="Sign out"><Icon name="log_out" className="h-4 w-4" /></button></> : <button type="button" onClick={onAuth} className="hidden rounded-full px-3 py-2 font-body text-label-lg text-light-primary transition hover:bg-light-primary-container sm:inline-flex">Sign in</button>}
            <a href="#dashboard" onClick={(event) => { event.preventDefault(); onValidate() }} className="hidden items-center justify-center gap-gutter-sm rounded-full bg-light-primary px-gutter-lg py-2.5 font-body text-label-lg text-light-on-primary transition-transform duration-state-change ease-state-change hover:-translate-y-0.5 hover:opacity-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2 sm:inline-flex">Validate Your Idea</a>
            <button id="mobile-menu-btn" type="button" aria-label="Toggle navigation menu" aria-expanded={menuOpen} aria-controls="mobile-nav-drawer" onClick={() => setMenuOpen(!menuOpen)} className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-light-outline-variant bg-light-surface-container-lowest text-light-primary transition-colors duration-state-change hover:bg-light-primary-container lg:hidden"><Icon name={menuOpen ? 'close' : 'menu'} className="h-5 w-5" /></button>
          </div>
        </div>
        <div id="mobile-nav-drawer" hidden={!menuOpen} className="border-t border-light-outline-variant bg-light-surface-container-low px-gutter-lg py-gutter-md lg:hidden">
          <nav aria-label="Mobile navigation" className="flex flex-col gap-gutter-sm">
            {navItems.map(([label, id]) => <a key={id} href={`#${id}`} onClick={(event) => { event.preventDefault(); selectSection(id) }} className="py-2 text-left font-body text-label-lg text-light-on-surface hover:text-light-primary">{label}</a>)}
            <button type="button" onClick={() => { closeMenu(); if (user?.role === 'admin') onOpenAdmin(); else if (user) onOpenSaved(); else onAuth() }} className="py-2 text-left font-body text-label-lg text-light-primary">{user?.role === 'admin' ? 'Admin overview' : user ? 'My saved ideas' : 'Sign in'}</button>
            <a href="#dashboard" onClick={(event) => { event.preventDefault(); closeMenu(); onValidate() }} className="mt-gutter-sm inline-flex items-center justify-center rounded-full bg-light-primary px-gutter-lg py-3 font-body text-label-lg text-light-on-primary">Validate Your Idea</a>
          </nav>
        </div>
      </header>

      <nav ref={tabListRef} id="section-tabs" aria-label="Website sections" aria-orientation="horizontal" role="tablist" onKeyDown={handleTabKeyDown} className="no-scrollbar sticky top-20 z-30 flex gap-2 overflow-x-auto border-b border-light-outline-variant bg-light-surface px-gutter-md py-3 md:px-gutter-xl">
        {SECTION_TABS.map(([id, label]) => {
          const selected = activeSection === id
          return <button key={id} id={`tab-${id}`} type="button" role="tab" data-section-tab={id} aria-selected={selected} aria-controls={id} tabIndex={selected ? 0 : -1} onClick={() => selectSection(id)} className={`shrink-0 rounded-full px-4 py-2 font-body text-label-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary ${selected ? 'bg-light-primary text-light-on-primary' : 'border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface-variant hover:border-light-primary hover:text-light-primary'}`}>{label}</button>
        })}
      </nav>

      <main className="flex-1">
        <section id="hero" role="tabpanel" aria-labelledby="tab-hero" tabIndex={0} hidden={activeSection !== 'hero'} className="mx-auto max-w-7xl px-gutter-md py-12 md:px-gutter-xl md:py-20">
          <div className="grid grid-cols-1 items-center gap-gutter-xl lg:grid-cols-12">
            <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} className="flex flex-col gap-gutter-lg lg:col-span-6">
              <div className="inline-flex items-center gap-gutter-sm self-start rounded-full bg-light-tertiary-container px-3.5 py-1.5"><span className="h-2 w-2 rounded-full bg-light-secondary" aria-hidden="true" /><span className="font-body text-label-sm">Built for Women Founders Across India</span></div>
              <h1 className="text-balance font-headline text-display-lg-mobile text-light-on-surface md:text-display-lg">Test your business idea before you invest a single rupee.</h1>
              <p className="max-w-prose text-pretty font-body text-body-lg text-light-on-surface-variant">UDYAM HER turns early-stage intuition into clear feasibility scores, city-level demand data, and realistic break-even timelines—so you launch with certainty.</p>
              <form id="hero-quick-check" onSubmit={(event) => { event.preventDefault(); onValidate(quickIdea) }} className="flex flex-col items-stretch gap-gutter-sm rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-2 shadow-sm sm:flex-row sm:items-center md:rounded-full">
                <div className="flex flex-1 items-center gap-gutter-sm px-gutter-md"><Icon name="lightbulb" className="h-5 w-5 shrink-0 text-light-primary" /><label htmlFor="hero-idea-input" className="sr-only">Enter your business idea</label><input id="hero-idea-input" type="text" value={quickIdea} onChange={(event) => setQuickIdea(event.target.value)} placeholder="Try: Millet snack brand in Pune..." className="w-full border-0 bg-transparent py-2.5 font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:outline-none focus:ring-0" /></div>
                <button type="submit" className="inline-flex items-center justify-center gap-gutter-sm rounded-full bg-light-primary px-gutter-lg py-3 font-body text-label-lg text-light-on-primary transition-transform duration-state-change ease-state-change hover:-translate-y-0.5 hover:opacity-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"><Icon name="insights" className="h-5 w-5" /><span>Check Feasibility</span></button>
              </form>
              <div className="grid grid-cols-3 gap-gutter-md border-t border-light-outline-variant pt-gutter-sm">
                <TrustMetric value="14,200+" label="Ideas validated" /><TrustMetric value="₹42 Cr" label="Capital protected" /><TrustMetric value="28 Cities" label="Local benchmarks" />
              </div>
            </motion.div>
            <motion.div initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.7, delay: 0.1 }} className="relative lg:col-span-6">
              <div className="overflow-hidden rounded-xl border border-light-outline-variant bg-light-surface-container-low shadow-md"><img src="/images/hero.jpg" alt="Indian woman entrepreneur reviewing her business feasibility plan on a laptop in a sunlit studio" className="h-80 w-full object-cover md:h-[440px]" /></div>
              <div className="mt-gutter-md flex max-w-xs items-center gap-gutter-md rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-gutter-md shadow-lg sm:absolute sm:-bottom-6 sm:left-6 sm:mt-0"><div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-light-primary-container text-light-primary"><span className="font-mono text-title-md font-semibold tabular-nums">86</span></div><div><div className="flex items-center gap-gutter-xs"><span className="font-body text-label-lg text-light-on-surface">Feasibility Score</span><span className="rounded-full bg-success-container px-2 py-0.5 font-body text-label-sm text-on-success-container">Strong</span></div><p className="font-body text-label-sm text-light-on-surface-variant">Break-even projected in 5.2 months</p></div></div>
            </motion.div>
          </div>
        </section>

        <section id="about" role="tabpanel" aria-labelledby="tab-about" tabIndex={0} hidden={activeSection !== 'about'} className="reveal-section border-y border-light-outline-variant bg-light-surface-container-low py-16 md:py-20">
          <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-gutter-xl px-gutter-md lg:grid-cols-12 md:px-gutter-xl">
            <div className="order-2 lg:order-1 lg:col-span-5"><div className="overflow-hidden rounded-xl border border-light-outline-variant shadow-sm"><img src="/images/about.jpg" alt="Two Indian women co-founders reviewing market demand charts and product samples together" loading="lazy" className="h-72 w-full object-cover md:h-96" /></div></div>
            <div className="order-1 flex flex-col gap-gutter-md lg:order-2 lg:col-span-7">
              <span className="font-body text-label-sm uppercase tracking-wider text-light-secondary">Why UDYAM HER Exists</span>
              <h2 className="text-balance font-headline text-headline-lg-mobile text-light-on-surface md:text-headline-lg">Great ambitions deserve real numbers, not blind leaps.</h2>
              <p className="text-pretty font-body text-body-lg text-light-on-surface-variant">Too many first-time founders drain personal savings on inventory, rent, or marketing before knowing whether customers will actually buy at a profitable price.</p>
              <p className="text-pretty font-body text-body-md text-light-on-surface-variant">UDYAM HER combines localized Indian market intelligence, unit-economics stress testing, and real peer benchmarks into one calm workspace—giving women entrepreneurs the clarity to refine, pivot, or greenlight their venture with confidence.</p>
              <div className="grid grid-cols-1 gap-gutter-md pt-gutter-sm sm:grid-cols-2"><AboutCard icon="verified_user" title="Zero Jargon" text="Plain-language insights built for action, not MBA spreadsheets." /><AboutCard icon="currency_rupee" title="India-First Data" text="Calibrated for Tier-1, Tier-2, and Tier-3 Indian purchasing power." secondary /></div>
            </div>
          </div>
        </section>

        <section id="how-it-works" role="tabpanel" aria-labelledby="tab-how-it-works" tabIndex={0} hidden={activeSection !== 'how-it-works'} className="reveal-section mx-auto max-w-7xl px-gutter-md py-16 md:px-gutter-xl md:py-20">
          <div className="mb-12 max-w-2xl"><span className="font-body text-label-sm uppercase tracking-wider text-light-tertiary">How It Works</span><h2 className="mt-gutter-xs text-balance font-headline text-headline-lg-mobile text-light-on-surface md:text-headline-lg">From raw idea to a clear launch decision in three steps.</h2></div>
          <div className="grid grid-cols-1 items-stretch gap-gutter-lg md:grid-cols-3">
            <Step number="1" icon="edit_note" title="Share your concept & city" text="Describe what you plan to sell, your target customer, and your starting budget in under three minutes." />
            <Step number="2" icon="analytics" title="Stress-test demand & costs" text="Our engine benchmarks local competition, seasonal demand curves, and hidden operational expenses." tertiary />
            <Step number="3" icon="task_alt" title="Get your go/no-go roadmap" text="Receive a clear Feasibility Score, break-even month, and low-risk pilot steps before spending capital." secondary />
          </div>
        </section>

        <section id="features" role="tabpanel" aria-labelledby="tab-features" tabIndex={0} hidden={activeSection !== 'features'} className="reveal-section border-y border-light-outline-variant bg-light-surface-container-low py-16 md:py-20">
          <div className="mx-auto max-w-7xl px-gutter-md md:px-gutter-xl">
            <div className="mb-12 flex flex-col justify-between gap-gutter-md md:flex-row md:items-end"><div className="max-w-2xl"><span className="font-body text-label-sm uppercase tracking-wider text-light-secondary">Key Features</span><h2 className="mt-gutter-xs text-balance font-headline text-headline-lg-mobile text-light-on-surface md:text-headline-lg">Everything you need to validate smarter.</h2></div><p className="max-w-md font-body text-body-md text-light-on-surface-variant">Built around the four questions every investor and smart founder asks before day one.</p></div>
            <div className="grid grid-cols-1 gap-gutter-lg md:grid-cols-12">
              <Feature className="md:col-span-7" badge="Core Engine" title="Local Demand & Competition Radar" icon="radar" text="See real search momentum, neighborhood saturation, and typical customer willingness-to-pay across 28 Indian cities before signing a lease or buying stock." />
              <Feature className="md:col-span-5 bg-light-primary-container" badge="Unit Economics" title="Rupee-First Break-Even" icon="calculate" text="Factor in packaging, delivery commissions, GST, and working capital buffers automatically." titleLight />
              <Feature className="md:col-span-5" badge="Compliance" title="Risk & Licensing Checklist" icon="fact_check" text="Know upfront if your idea needs FSSAI, Udyam registration, trademarking, or municipal permits." secondary />
              <Feature className="md:col-span-7" badge="Community" title="Women-Led Peer Benchmarks & Grants" icon="diversity_3" text="Compare your projected margins against anonymized real businesses in your sector, and discover Mudra, Stand-Up India, and state-level women entrepreneur grants." tertiary />
            </div>
          </div>
        </section>

        <ValidationLab hidden={activeSection !== 'dashboard'} samples={samples} activeIdea={activeIdea} onSelect={onSelectIdea} onToggleChecklist={onToggleChecklist} onSimulate={onSimulate} onEdit={onEditIdea} onOpenSaved={onOpenSaved} savedCount={savedIdeas.length} loading={samplesLoading} error={samplesError} onRetry={onRetrySamples} />
        <MarketInsights hidden={activeSection !== 'market-insights'} />
        <FinancialPlanner hidden={activeSection !== 'financial-planning'} seed={financeSeed} onOpenFull={onOpenFinance} />

        <section id="feedback" role="tabpanel" aria-labelledby="tab-feedback" tabIndex={0} hidden={activeSection !== 'feedback'} className="reveal-section border-y border-light-outline-variant bg-light-surface-container-low py-16 md:py-20">
          <div className="mx-auto max-w-7xl px-gutter-md md:px-gutter-xl"><div className="mb-12 max-w-2xl"><span className="font-body text-label-sm uppercase tracking-wider text-light-primary">Founder Feedback</span><h2 className="mt-gutter-xs text-balance font-headline text-headline-lg-mobile text-light-on-surface md:text-headline-lg">Trusted by women building real businesses.</h2></div><div className="grid grid-cols-1 items-stretch gap-gutter-lg md:grid-cols-3">{TESTIMONIALS.map((item) => <blockquote key={item.name} className="flex flex-col justify-between gap-gutter-md rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-gutter-lg"><p className="text-pretty font-body text-body-md text-light-on-surface">{item.quote}</p><footer className="flex items-center justify-between border-t border-light-outline-variant pt-gutter-sm"><div><p className="font-body text-title-md text-light-on-surface">{item.name}</p><p className="font-body text-label-sm text-light-on-surface-variant">{item.role}</p></div><Icon name="format_quote" className="h-5 w-5 text-light-secondary" /></footer></blockquote>)}</div></div>
        </section>

        <section id="stories" role="tabpanel" aria-labelledby="tab-stories" tabIndex={0} hidden={activeSection !== 'stories'} className="reveal-section mx-auto max-w-7xl px-gutter-md py-16 md:px-gutter-xl md:py-20">
          <div className="mb-12 flex flex-col justify-between gap-gutter-md md:flex-row md:items-end"><div className="max-w-2xl"><span className="font-body text-label-sm uppercase tracking-wider text-light-secondary">Success Stories</span><h2 className="mt-gutter-xs text-balance font-headline text-headline-lg-mobile text-light-on-surface md:text-headline-lg">Validated early. Profitable faster.</h2></div></div>
          <div className="grid grid-cols-1 items-stretch gap-gutter-lg md:grid-cols-3">{STORIES.map((story) => <StoryCard key={story.name} story={story} />)}</div>
        </section>
      </main>
      <Footer onLegal={onLegal} onOpenFinance={onOpenFinance} onSectionChange={selectSection} />
    </div>
  )
}

function TrustMetric({ value, label }) {
  return <div><p className="font-mono text-title-lg tabular-nums text-light-primary md:text-mono-lg">{value}</p><p className="font-body text-label-sm text-light-on-surface-variant">{label}</p></div>
}

function AboutCard({ icon, title, text, secondary = false }) {
  return <div className="flex items-start gap-gutter-sm rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-gutter-md"><Icon name={icon} className={`h-5 w-5 ${secondary ? 'text-light-secondary' : 'text-light-primary'}`} /><div><h3 className="font-body text-title-md text-light-on-surface">{title}</h3><p className="font-body text-body-md text-light-on-surface-variant">{text}</p></div></div>
}

function Step({ number, icon, title, text, tertiary = false, secondary = false }) {
  const color = secondary ? 'bg-light-secondary-container text-light-on-secondary-container' : tertiary ? 'bg-light-tertiary-container text-light-on-tertiary-container' : 'bg-light-primary-container text-light-primary'
  return <article className="flex flex-col gap-gutter-md rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-gutter-lg"><div className="flex items-center justify-between"><span className={`inline-flex h-11 w-11 items-center justify-center rounded-full ${color}`}><Icon name={icon} className="h-5 w-5" /></span><span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-light-primary font-mono text-label-sm text-light-on-primary">{number}</span></div><h3 className="font-body text-title-lg text-light-on-surface">{title}</h3><p className="font-body text-body-md text-light-on-surface-variant">{text}</p></article>
}

function Feature({ className = '', badge, title, icon, text, secondary = false, tertiary = false, titleLight = false }) {
  const badgeClass = secondary ? 'bg-light-secondary-container text-light-on-secondary-container' : tertiary ? 'bg-light-tertiary-container text-light-on-tertiary-container' : 'bg-light-tertiary-container text-light-on-tertiary-container'
  const primary = className.includes('bg-light-primary-container')
  return <article className={`flex flex-col justify-between gap-gutter-md rounded-md border border-light-outline-variant ${primary ? '' : 'bg-light-surface-container-lowest'} p-gutter-lg shadow-sm ${className}`}><header className="flex items-start justify-between gap-gutter-md"><div><span className={`mb-gutter-sm inline-block rounded-full px-3 py-1 font-body text-label-sm ${titleLight ? 'bg-light-surface-container-lowest text-light-primary' : badgeClass}`}>{badge}</span><h3 className={`font-body text-title-lg ${titleLight ? 'text-light-on-primary-container' : 'text-light-on-surface'}`}>{title}</h3></div><Icon name={icon} className={`h-7 w-7 ${secondary ? 'text-light-secondary' : tertiary ? 'text-light-tertiary' : 'text-light-primary'}`} /></header><p className="font-body text-body-md text-light-on-surface-variant">{text}</p></article>
}

function StoryCard({ story }) {
  return <article className="flex flex-col justify-between overflow-hidden rounded-md border border-light-outline-variant bg-light-surface-container-lowest shadow-sm"><div><img src={story.image} alt={story.alt} loading="lazy" className="h-56 w-full object-cover" /><div className="p-gutter-lg"><span className="mb-gutter-sm inline-block rounded-full bg-light-primary-container px-3 py-1 font-body text-label-sm text-light-primary">{story.category}</span><h3 className="mb-gutter-xs font-headline text-title-lg text-light-on-surface">{story.name}</h3><p className="font-body text-body-md text-light-on-surface-variant">{story.description}</p></div></div><div className="flex items-center justify-between border-t border-light-outline-variant bg-light-surface-container-low px-gutter-lg py-gutter-md"><span className="font-body text-label-sm text-light-on-surface-variant">{story.metricLabel}</span><span className="font-mono text-mono-md font-semibold tabular-nums text-light-primary">{story.metric}</span></div></article>
}

function Footer({ onLegal, onOpenFinance, onSectionChange }) {
  const [email, setEmail] = useState('')
  const [feedback, setFeedback] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const subscribe = async (event) => {
    event.preventDefault()
    setSubmitting(true); setError(''); setFeedback('')
    try { const data = await api.post('/api/newsletter/subscribe', { email }); setFeedback(data.message); setEmail('') } catch (caught) { setError(caught.message) } finally { setSubmitting(false) }
  }
  return <footer className="bg-light-primary px-gutter-md pb-10 pt-16 text-light-on-primary md:px-gutter-xl"><div className="mx-auto max-w-7xl"><div className="grid grid-cols-1 gap-gutter-xl border-b border-light-outline pb-12 md:grid-cols-12"><div className="flex flex-col gap-gutter-md md:col-span-5"><Logo light onClick={() => onSectionChange('hero')} /><p className="max-w-sm font-body text-body-md text-light-primary-container">Helping women entrepreneurs across India validate market demand, unit economics, and launch readiness before investing capital.</p></div><div className="flex flex-col gap-gutter-sm md:col-span-3"><h3 className="font-body text-label-lg text-light-on-primary">Platform</h3>{[['About UDYAM HER', 'about'], ['Validation Lab', 'dashboard'], ['Market Insights', 'market-insights'], ['Break-Even Planner', 'financial-planning']].map(([label, id]) => <a key={id} href={`#${id}`} onClick={(event) => { event.preventDefault(); onSectionChange(id) }} className="text-left font-body text-body-md text-light-primary-container hover:text-light-on-primary">{label}</a>)}<button type="button" onClick={onOpenFinance} className="text-left font-body text-body-md text-light-primary-container hover:text-light-on-primary">Financial Planning &amp; Projections</button></div><div className="flex flex-col gap-gutter-sm md:col-span-4"><h3 className="font-body text-label-lg text-light-on-primary">Get the Weekly Founder Brief</h3><p className="font-body text-body-md text-light-primary-container">City-level demand trends and grant deadlines, once a week.</p><form id="footer-newsletter" onSubmit={subscribe} className="mt-gutter-xs flex flex-col gap-gutter-sm sm:flex-row"><label htmlFor="footer-email" className="sr-only">Email address</label><input id="footer-email" type="email" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" className="flex-1 rounded-full border-0 bg-light-surface-container-lowest px-gutter-md py-2.5 font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:ring-2 focus:ring-light-tertiary-container" /><button type="submit" disabled={submitting} className="rounded-full bg-light-secondary-container px-gutter-lg py-2.5 font-body text-label-lg text-light-on-secondary-container transition-opacity hover:opacity-95 disabled:opacity-60">{submitting ? 'Subscribing…' : 'Subscribe'}</button></form>{feedback && <p id="footer-feedback" role="status" className="font-body text-label-sm text-light-primary-container">{feedback}</p>}{error && <p role="alert" className="font-body text-label-sm text-light-secondary-container">{error}</p>}</div></div><div className="flex flex-col items-center justify-between gap-gutter-md pt-8 font-body text-label-sm text-light-primary-container sm:flex-row"><p>© 2026 UDYAM HER Technologies Pvt. Ltd. Built in India.</p><div className="flex items-center gap-gutter-lg"><a href="#hero" onClick={(event) => { event.preventDefault(); onLegal('privacy') }} className="hover:text-light-on-primary">Privacy Policy</a><a href="#hero" onClick={(event) => { event.preventDefault(); onLegal('terms') }} className="hover:text-light-on-primary">Terms of Use</a></div></div></div></footer>
}
