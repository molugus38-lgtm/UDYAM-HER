import React from 'react'
import { Icon } from './UI'
import { ABOUT_IMAGES } from '../imageRotation'
import RotatingImage from './RotatingImage'

const principles = [
  {
    icon: 'radar', title: 'Built around your next decision',
    text: 'Demand, margins, competition, and compliance come together in one scorecard—so you know what to test before you spend.',
  },
  {
    icon: 'currency_rupee', title: 'Rooted in Indian reality',
    text: 'Rupee-first unit economics and city-level signals make the plan relevant to Tier-1, Tier-2, and Tier-3 founders.',
  },
  {
    icon: 'diversity_3', title: 'Confidence through community',
    text: 'Founder playbooks and peer experiences turn abstract advice into a practical next step for your own business.',
  },
]

const audiences = [
  'First-time founders with a new idea',
  'Women re-entering work or building a side business',
  'Small businesses ready to validate their next move',
]

export default function AboutSection({ hidden = false, onValidate, onSectionChange }) {
  return (
    <section id="about" role="tabpanel" aria-labelledby="tab-about" tabIndex={0} hidden={hidden} className="reveal-section border-y border-light-outline-variant bg-light-surface-container-low py-16 md:py-20">
      <div className="mx-auto max-w-7xl px-gutter-md md:px-gutter-xl">
        <div className="grid grid-cols-1 items-center gap-gutter-xl lg:grid-cols-12">
          <div className="order-2 lg:order-1 lg:col-span-5">
            <div className="overflow-hidden rounded-xl border border-light-outline-variant shadow-sm"><RotatingImage images={ABOUT_IMAGES} alt="Women founders reviewing business charts" className="h-72 w-full md:h-96" /></div>
            <p className="mt-gutter-sm font-body text-label-sm text-light-on-surface-variant">A calm workspace for women turning early-stage ideas into evidence-backed plans.</p>
          </div>
          <div className="order-1 flex flex-col gap-gutter-md lg:order-2 lg:col-span-7">
            <span className="font-body text-label-sm uppercase tracking-wider text-light-secondary">Why UDYAM HER Exists</span>
            <h2 className="text-balance font-headline text-headline-lg-mobile text-light-on-surface md:text-headline-lg">Great ambitions deserve real numbers—and a community behind them.</h2>
            <p className="text-pretty font-body text-body-lg text-light-on-surface-variant">Too many first-time founders drain personal savings on inventory, rent, or marketing before they know whether customers will actually buy at a profitable price.</p>
            <p className="text-pretty font-body text-body-md text-light-on-surface-variant">UDYAM HER brings localized market intelligence, unit-economics stress testing, compliance guidance, and founder playbooks into one place. The goal is not to remove uncertainty; it is to help you make a smaller, smarter next decision with more confidence.</p>
            <div className="rounded-md border border-light-outline-variant bg-light-primary-container p-gutter-md text-light-on-primary-container">
              <p className="font-body text-body-md"><strong>Our belief:</strong> a woman building a business should not have to choose between bold ambition and financial caution. You can test the idea, protect your cash, and move forward deliberately.</p>
            </div>
          </div>
        </div>

        <div id="about-principles" className="mt-gutter-xl grid grid-cols-1 gap-gutter-lg md:grid-cols-3">
          {principles.map((principle) => <AboutPrinciple key={principle.title} {...principle} />)}
        </div>

        <div className="mt-gutter-xl grid grid-cols-1 gap-gutter-lg rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-gutter-lg md:p-gutter-xl lg:grid-cols-12">
          <div className="lg:col-span-7">
            <span className="font-body text-label-sm uppercase tracking-wider text-light-primary">Who it is for</span>
            <h3 className="mt-gutter-xs font-headline text-title-lg text-light-on-surface">Built for your next chapter, wherever you are starting from.</h3>
            <p className="mt-gutter-sm font-body text-body-md text-light-on-surface-variant">You do not need a registered company or a perfect plan to begin. Start with a realistic idea, a target customer, and numbers you can test.</p>
            <ul className="mt-gutter-md space-y-2">
              {audiences.map((audience) => <li key={audience} className="flex items-start gap-2 font-body text-body-md text-light-on-surface"><Icon name="check" className="mt-0.5 h-4 w-4 shrink-0 text-light-primary" />{audience}</li>)}
            </ul>
          </div>
          <div className="rounded-md bg-light-tertiary-container p-gutter-lg text-light-on-tertiary-container lg:col-span-5">
            <h3 className="font-headline text-title-md">What you leave with</h3>
            <ul className="mt-gutter-sm space-y-2 font-body text-body-md">
              <li>· A feasibility score and a plain-language recommendation</li>
              <li>· A break-even view and a cash-buffer target</li>
              <li>· A compliance checklist and a low-risk next move</li>
            </ul>
            <div className="mt-gutter-lg flex flex-col gap-3 sm:flex-row lg:flex-col xl:flex-row">
              <button type="button" onClick={() => onValidate?.()} className="inline-flex items-center justify-center gap-2 rounded-full bg-light-primary px-gutter-lg py-3 font-body text-label-lg text-light-on-primary transition hover:opacity-95"><Icon name="insights" className="h-4 w-4" />Validate your idea</button>
              <button type="button" onClick={() => onSectionChange?.('market-insights')} className="inline-flex items-center justify-center gap-2 rounded-full border border-light-outline-variant px-gutter-lg py-3 font-body text-label-lg text-light-primary transition hover:bg-light-primary-container">Explore market signals<Icon name="arrow_up_right" className="h-4 w-4" /></button>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

function AboutPrinciple({ icon, title, text }) {
  return <article className="flex flex-col gap-gutter-sm rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-gutter-lg"><span className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-light-primary-container text-light-primary"><Icon name={icon} className="h-5 w-5" /></span><h3 className="font-body text-title-md text-light-on-surface">{title}</h3><p className="font-body text-body-md text-light-on-surface-variant">{text}</p></article>
}
