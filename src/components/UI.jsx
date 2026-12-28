import React, { useEffect } from 'react'
import { motion } from 'framer-motion'
import {
  AlertCircle, ArrowDown, ArrowLeft, ArrowUpRight, BarChart3, Calculator, Check,
  CheckCircle2, ChevronRight, ClipboardCheck, FolderOpen, HeartHandshake, Lightbulb,
  LoaderCircle, LogOut, Menu, NotebookPen, Pencil, PiggyBank, Plus, Quote,
  Radar, ShieldCheck, Sparkles, Trash2, UserRound, UsersRound, X, IndianRupee,
} from 'lucide-react'
import { cx } from '../utils'

const icons = {
  spa: HeartHandshake, menu: Menu, lightbulb: Lightbulb, insights: BarChart3,
  verified_user: ShieldCheck, currency_rupee: IndianRupee, edit_note: NotebookPen,
  analytics: BarChart3, task_alt: CheckCircle2, radar: Radar, calculate: Calculator,
  fact_check: ClipboardCheck, diversity_3: UsersRound, tips_and_updates: Lightbulb,
  arrow_downward: ArrowDown, savings: PiggyBank, format_quote: Quote,
  arrow_up_right: ArrowUpRight, close: X, user: UserRound, folder: FolderOpen,
  log_out: LogOut, plus: Plus, check: Check, loader: LoaderCircle, trash: Trash2,
  edit: Pencil, chevron_right: ChevronRight, sparkles: Sparkles, alert: AlertCircle,
  arrow_left: ArrowLeft,
}

export function Icon({ name, className = 'h-5 w-5', ...props }) {
  const Component = icons[name] || Sparkles
  return <Component className={className} aria-hidden="true" {...props} />
}

export function Logo({ light = false, onClick, compact = false }) {
  return (
    <a href="#hero" onClick={(event) => { if (onClick) { event.preventDefault(); onClick() } }} className="flex items-center gap-gutter-sm rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary" aria-label="UDYAM HER home">
      <span title="Women entrepreneurs growing together" className={cx('inline-flex h-9 w-9 items-center justify-center rounded', light ? 'bg-light-primary-container text-light-primary' : 'bg-light-primary text-light-on-primary')}>
        <Icon name="spa" className="h-5 w-5" />
      </span>
      <span className={cx('font-headline text-title-lg tracking-tight', compact && 'hidden sm:inline', light ? 'text-light-on-primary' : 'text-light-primary')}>UDYAM HER</span>
    </a>
  )
}

export function Reveal({ children, className = '', delay = 0 }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.55, delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >{children}</motion.div>
  )
}

export function Modal({ open, onClose, title, children, className = '' }) {
  useEffect(() => {
    if (!open) return undefined
    const onKeyDown = (event) => { if (event.key === 'Escape') onClose?.() }
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.style.overflow = previous
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [open, onClose])
  if (!open) return null
  return (
    <motion.div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-light-inverse-surface/60 p-4 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} onMouseDown={(event) => { if (event.target === event.currentTarget) onClose?.() }}>
      <motion.div role="dialog" aria-modal="true" aria-label={title} initial={{ opacity: 0, y: 18, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: 0.25 }} className={cx('relative my-auto w-full max-w-2xl rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-6 shadow-soft sm:p-8', className)}>
        <div className="mb-6 flex items-start justify-between gap-4">
          <h2 className="font-headline text-headline-md text-light-on-surface">{title}</h2>
          <button type="button" onClick={onClose} className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-light-outline-variant text-light-primary transition hover:bg-light-primary-container" aria-label="Close dialog"><Icon name="close" className="h-5 w-5" /></button>
        </div>
        {children}
      </motion.div>
    </motion.div>
  )
}

export function Toast({ message, onClose }) {
  if (!message) return null
  return (
    <div className="fixed bottom-5 left-5 right-5 z-[60] flex items-center gap-gutter-sm rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-4 shadow-soft sm:left-auto sm:right-6 sm:max-w-sm" role="status">
      <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-success-container text-on-success-container"><Icon name="check" className="h-4 w-4" /></span>
      <p className="flex-1 font-body text-label-lg text-light-on-surface">{message}</p>
      <button type="button" onClick={onClose} className="text-light-on-surface-variant hover:text-light-primary" aria-label="Dismiss notification"><Icon name="close" className="h-4 w-4" /></button>
    </div>
  )
}
