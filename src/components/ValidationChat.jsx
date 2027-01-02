import React, { useEffect, useState } from 'react'
import { api } from '../api'
import { useI18n } from '../i18n'
import { Icon } from './UI'
import { cx } from '../utils'

function contextFor(idea) {
  const report = idea?.report
  if (!report) return {}
  return {
    name: idea.name || '', category: idea.category || '', city: idea.city || '',
    score: report.score || 0, demand: report.barDemand || 0, margin: report.barMargin || 0,
    verdict: report.verdict || '', breakeven: report.breakeven || '',
    recommendation: report.recommendation || '', compliance: report.compliance || [],
  }
}

export default function ValidationChat({ idea = null }) {
  const { t, language } = useI18n()
  const welcome = () => ({ id: `welcome-${Date.now()}`, role: 'assistant', text: t('chat.welcome', 'Hello! Ask me about your validation score, customer evidence, costs, or the next step.') })
  const [messages, setMessages] = useState(() => [welcome()])
  const [input, setInput] = useState('')
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => { setMessages([welcome()]); setInput(''); setError('') }, [idea?.id]) // eslint-disable-line react-hooks/exhaustive-deps

  const send = async (value = input) => {
    const question = value.trim()
    if (!question || sending || !idea?.report) return
    setSending(true); setError(''); setInput('')
    setMessages((current) => [...current, { id: `user-${Date.now()}`, role: 'user', text: question }])
    try {
      const response = await api.post('/api/validation/chat', { question, language, context: contextFor(idea) })
      setMessages((current) => [...current, { id: `assistant-${Date.now()}`, role: 'assistant', text: response.message, source: response.source, status: response.status }])
    } catch (caught) {
      setError(caught.message)
      setMessages((current) => [...current, { id: `error-${Date.now()}`, role: 'assistant', text: t('chat.error', 'The chat could not be reached. Please try again.'), source: 'error' }])
    } finally { setSending(false) }
  }

  const clear = () => { setMessages([welcome()]); setInput(''); setError('') }
  const suggestions = [t('chat.suggestion1', 'What should I validate next?'), t('chat.suggestion2', 'How can I reduce costs?'), t('chat.suggestion3', 'Which funding options should I check?')]

  return <section id="validation-chat" aria-labelledby="validation-chat-heading" className="mt-gutter-xl rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-gutter-lg shadow-sm">
    <div className="flex flex-col justify-between gap-gutter-md sm:flex-row sm:items-start">
      <div><span className="font-body text-label-sm uppercase tracking-wider text-light-primary">{t('chat.title', 'Validation AI chat')}</span><h3 id="validation-chat-heading" className="mt-1 font-headline text-title-lg text-light-on-surface">{t('chat.title', 'Validation AI chat')}</h3><p className="mt-1 font-body text-body-md text-light-on-surface-variant">{t('chat.subtitle', 'Ask about your idea, validation score, risks, or next step.')}</p></div>
      <button id="clear-validation-chat" type="button" onClick={clear} className="self-start rounded-full border border-light-outline-variant px-4 py-2 font-body text-label-lg text-light-primary hover:bg-light-primary-container">{t('chat.clear', 'Clear chat')}</button>
    </div>
    <div id="validation-chat-messages" aria-live="polite" className="mt-gutter-lg max-h-96 space-y-3 overflow-y-auto rounded-lg bg-light-surface-container-low p-gutter-md">
      {messages.map((message) => <div key={message.id} data-chat-role={message.role} data-chat-source={message.source || ''} className={cx('max-w-[92%] rounded-lg p-3 font-body text-body-md', message.role === 'user' ? 'ml-auto bg-light-primary text-light-on-primary' : 'bg-light-surface-container-lowest text-light-on-surface')}>
        {message.role === 'assistant' && <div className="mb-1 flex flex-wrap items-center gap-2"><span className="font-body text-label-sm font-semibold">{message.source === 'ai' ? t('chat.ai', 'AI response') : message.source === 'error' ? t('chat.error', 'The chat could not be reached. Please try again.') : t('chat.fallback', 'Rule-based fallback')}</span>{message.source === 'deterministic-fallback' && <span data-chat-status={message.status} className="rounded-full bg-warning-container px-2 py-0.5 font-body text-label-sm text-on-warning-container">{message.status}</span>}</div>}
        <p className="whitespace-pre-wrap">{message.text}</p>
      </div>)}
      {sending && <p role="status" className="font-body text-label-lg text-light-on-surface-variant">{t('chat.thinking', 'Thinking…')}</p>}
    </div>
    <div className="mt-gutter-md flex flex-wrap gap-2">{suggestions.map((suggestion) => <button key={suggestion} type="button" data-chat-suggestion={suggestion} disabled={sending || !idea?.report} onClick={() => send(suggestion)} className="rounded-full border border-light-outline-variant px-3 py-1.5 text-left font-body text-label-sm text-light-primary hover:bg-light-primary-container disabled:opacity-50">{suggestion}</button>)}</div>
    <form onSubmit={(event) => { event.preventDefault(); send() }} className="mt-gutter-md flex flex-col gap-2 sm:flex-row"><label htmlFor="validation-chat-input" className="sr-only">{t('chat.placeholder', 'Write your question…')}</label><input id="validation-chat-input" value={input} onChange={(event) => setInput(event.target.value)} disabled={sending || !idea?.report} placeholder={t('chat.placeholder', 'Write your question…')} className="input-field flex-1" /><button id="send-validation-chat" type="submit" disabled={sending || !input.trim() || !idea?.report} className="inline-flex items-center justify-center gap-2 rounded-full bg-light-primary px-gutter-lg py-3 font-body text-label-lg text-light-on-primary disabled:opacity-50"><Icon name="sparkles" className="h-4 w-4" />{t('chat.send', 'Send')}</button></form>
    {error && <p role="alert" className="mt-3 font-body text-label-lg text-error">{error}</p>}
    <p className="mt-3 font-body text-label-sm text-light-on-surface-variant">AI guidance is educational. Deterministic fallback guidance is shown when the provider is unavailable; verify professional, legal, tax, and funding advice.</p>
  </section>
}
