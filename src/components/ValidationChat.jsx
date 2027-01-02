import React, { useEffect, useRef, useState } from 'react'
import { LoaderCircle, Mic, Pause, Play, Square, Volume2 } from 'lucide-react'
import { api } from '../api'
import { useI18n } from '../i18n'
import { recognitionTranscript, selectSpeechVoice, speechLanguage } from '../validationVoice'
import { Icon } from './UI'
import { cx } from '../utils'

const finiteNumber = (value) => {
  if (value === undefined || value === null || value === '') return undefined
  const number = Number(value)
  return Number.isFinite(number) ? number : undefined
}

export function contextFor(idea) {
  const report = idea?.report
  if (!idea || !report) return {}
  return {
    name: idea.name || '', tagline: idea.tagline || '', description: idea.description || '',
    category: idea.category || '', city: idea.city || '', targetCustomer: idea.targetCustomer || '',
    startingCapital: finiteNumber(idea.startingCapital), workingCapitalReserve: finiteNumber(idea.workingCapitalReserve ?? idea.startingCapital), monthlyFixedCosts: finiteNumber(idea.monthlyFixedCosts),
    averageOrderValue: finiteNumber(idea.averageOrderValue), unitCost: finiteNumber(idea.unitCost),
    monthlyOrders: finiteNumber(idea.monthlyOrders), equipmentCost: finiteNumber(idea.equipmentCost),
    inventoryCost: finiteNumber(idea.inventoryCost), licenseCost: finiteNumber(idea.licenseCost),
    marketingCost: finiteNumber(idea.marketingCost),
    score: report.score ?? 0, demand: report.barDemand ?? 0, margin: report.barMargin ?? 0,
    competition: report.barComp ?? 0, readiness: report.readiness ?? 0,
    demandLabel: report.demand || '', verdict: report.verdict || '', capital: report.capital || '',
    breakeven: report.breakeven || '', recommendation: report.recommendation || '',
    compliance: Array.isArray(report.compliance) ? report.compliance : [],
    checklist: Array.isArray(idea.checklist) ? idea.checklist.map((item) => ({
      id: item.id, label: item.label, completed: Boolean(item.completed),
    })) : [],
  }
}

function historyFor(messages) {
  return messages
    .filter((message) => !message.id?.startsWith('welcome-') && message.source !== 'error' && message.text)
    .slice(-8)
    .map((message) => ({ role: message.role === 'user' ? 'user' : 'assistant', text: message.text }))
}

export default function ValidationChat({ idea = null }) {
  const { t, language } = useI18n()
  const idRef = useRef(0)
  const recognitionRef = useRef(null)
  const utteranceRef = useRef(null)
  const welcome = () => ({
    id: `welcome-${Date.now()}-${idRef.current++}`, role: 'assistant', source: 'welcome',
    text: t('chat.welcome', 'Hello! Ask me about your validation score, customer evidence, costs, or the next step.'),
  })
  const [messages, setMessages] = useState(() => [welcome()])
  const [input, setInput] = useState('')
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')
  const [providerStatus, setProviderStatus] = useState('checking')
  const [listening, setListening] = useState(false)
  const [speechStatus, setSpeechStatus] = useState('idle')
  const [spokenMessageId, setSpokenMessageId] = useState(null)
  const [voiceError, setVoiceError] = useState('')

  const stopListening = () => {
    const recognition = recognitionRef.current
    recognitionRef.current = null
    if (recognition) {
      try { recognition.stop() } catch { recognition.abort?.() }
    }
    setListening(false)
  }

  const stopSpeech = () => {
    utteranceRef.current = null
    if (typeof window !== 'undefined' && window.speechSynthesis) window.speechSynthesis.cancel()
    setSpokenMessageId(null)
    setSpeechStatus('idle')
  }

  useEffect(() => {
    recognitionRef.current?.abort()
    recognitionRef.current = null
    if (typeof window !== 'undefined' && window.speechSynthesis) window.speechSynthesis.cancel()
    setMessages([welcome()]); setInput(''); setError(''); setVoiceError('')
    setListening(false); setSpeechStatus('idle'); setSpokenMessageId(null)
  }, [idea?.id]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    let active = true
    setProviderStatus('checking')
    api.get('/api/validation/chat/status')
      .then((data) => { if (active) setProviderStatus(data.configured ? 'configured' : 'not_configured') })
      .catch(() => { if (active) setProviderStatus('unavailable') })
    return () => { active = false }
  }, [idea?.id])

  useEffect(() => () => {
    recognitionRef.current?.abort()
    if (typeof window !== 'undefined' && window.speechSynthesis) window.speechSynthesis.cancel()
  }, [])

  const send = async (value = input) => {
    const question = value.trim()
    if (!question || sending || !idea?.report) return
    stopListening(); stopSpeech()
    const previousMessages = historyFor(messages)
    setSending(true); setError(''); setInput(''); setVoiceError('')
    setMessages((current) => [...current, { id: `user-${Date.now()}-${idRef.current++}`, role: 'user', text: question }])
    try {
      const response = await api.post('/api/validation/chat', {
        question, language, context: contextFor(idea), history: previousMessages,
      })
      setMessages((current) => [...current, {
        id: `assistant-${Date.now()}-${idRef.current++}`, role: 'assistant', text: response.message,
        source: response.source, status: response.status, provider: response.provider, model: response.model,
      }])
    } catch (caught) {
      setError(caught.message)
      setMessages((current) => [...current, { id: `error-${Date.now()}-${idRef.current++}`, role: 'assistant', text: t('chat.error', 'The chat could not be reached. Please try again.'), source: 'error' }])
    } finally { setSending(false) }
  }

  const toggleListening = () => {
    if (listening) { stopListening(); return }
    if (typeof window === 'undefined') return
    const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!Recognition) {
      setVoiceError(t('chat.voiceUnsupported', 'Voice input is not supported in this browser.'))
      return
    }
    stopSpeech(); setVoiceError('')
    const recognition = new Recognition()
    recognitionRef.current = recognition
    recognition.lang = speechLanguage(language)
    recognition.continuous = false
    recognition.interimResults = true
    recognition.onstart = () => {
      if (recognitionRef.current === recognition) setListening(true)
    }
    recognition.onresult = (event) => {
      if (recognitionRef.current === recognition) setInput(recognitionTranscript(event.results))
    }
    recognition.onerror = (event) => {
      if (recognitionRef.current !== recognition) return
      if (event.error !== 'aborted') setVoiceError(t('chat.voiceError', 'Voice input could not start. Check microphone permission and try again.'))
      setListening(false)
    }
    recognition.onend = () => {
      if (recognitionRef.current !== recognition) return
      recognitionRef.current = null
      setListening(false)
    }
    try {
      recognition.start()
      setListening(true)
    } catch {
      recognitionRef.current = null
      setListening(false)
      setVoiceError(t('chat.voiceError', 'Voice input could not start. Check microphone permission and try again.'))
    }
  }

  const speak = (text, messageId) => {
    if (!text || typeof window === 'undefined') return
    const synthesis = window.speechSynthesis
    const Utterance = window.SpeechSynthesisUtterance || globalThis.SpeechSynthesisUtterance
    if (!synthesis || !Utterance) {
      setVoiceError(t('chat.speechUnsupported', 'Voice output is not supported in this browser.'))
      return
    }
    synthesis.cancel()
    utteranceRef.current = null
    const utterance = new Utterance(text)
    utterance.lang = speechLanguage(language)
    try {
      const voice = selectSpeechVoice(Array.from(synthesis.getVoices?.() || []), language)
      if (voice) utterance.voice = voice
    } catch { /* The browser can still speak with its default voice. */ }
    utterance.onstart = () => {
      if (utteranceRef.current !== utterance) return
      setSpeechStatus('speaking'); setSpokenMessageId(messageId)
    }
    utterance.onend = () => {
      if (utteranceRef.current !== utterance) return
      setSpeechStatus('idle'); setSpokenMessageId(null); utteranceRef.current = null
    }
    utterance.onerror = (event) => {
      if (utteranceRef.current !== utterance) return
      utteranceRef.current = null
      setSpeechStatus('idle'); setSpokenMessageId(null)
      if (!['canceled', 'interrupted'].includes(event?.error)) setVoiceError(t('chat.speechError', 'Voice output could not play. Try again.'))
    }
    utteranceRef.current = utterance
    setVoiceError(''); setSpeechStatus('speaking'); setSpokenMessageId(messageId)
    try { synthesis.speak(utterance) } catch {
      utteranceRef.current = null
      setSpeechStatus('idle'); setSpokenMessageId(null)
      setVoiceError(t('chat.speechError', 'Voice output could not play. Try again.'))
    }
  }

  const pauseOrResume = () => {
    if (typeof window === 'undefined' || !window.speechSynthesis) return
    if (speechStatus === 'paused') {
      window.speechSynthesis.resume()
      setSpeechStatus('speaking')
    } else if (speechStatus === 'speaking') {
      window.speechSynthesis.pause()
      setSpeechStatus('paused')
    }
  }

  const clear = () => {
    stopListening(); stopSpeech()
    setMessages([welcome()]); setInput(''); setError(''); setVoiceError('')
  }

  const suggestions = [t('chat.suggestion1', 'What should I validate next?'), t('chat.suggestion2', 'How can I reduce costs?'), t('chat.suggestion3', 'Which funding options should I check?')]
  const latestAssistant = [...messages].reverse().find((message) => message.role === 'assistant' && message.source !== 'error')
  const providerLabel = providerStatus === 'configured'
    ? t('chat.providerConfigured', 'AI provider configured')
    : providerStatus === 'not_configured'
      ? t('chat.providerNotConfigured', 'Rule-based fallback available')
      : providerStatus === 'unavailable'
        ? t('chat.providerUnavailable', 'AI status unavailable')
        : t('chat.providerChecking', 'Checking AI provider…')
  const voiceStatus = listening
    ? t('chat.listening', 'Listening… speak now')
    : voiceError || (speechStatus === 'speaking'
      ? t('chat.speaking', 'Reading response…')
      : speechStatus === 'paused' ? t('chat.paused', 'Response paused') : t('chat.voiceDisclaimer', 'Voice availability depends on your browser and installed voices.'))

  return <section id="validation-chat" aria-labelledby="validation-chat-heading" className="mt-gutter-xl rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-gutter-lg shadow-sm">
    <div className="flex flex-col justify-between gap-gutter-md sm:flex-row sm:items-start">
      <div><span className="font-body text-label-sm uppercase tracking-wider text-light-primary">{t('chat.title', 'Validation AI chat')}</span><h3 id="validation-chat-heading" className="mt-1 font-headline text-title-lg text-light-on-surface">{t('chat.title', 'Validation AI chat')}</h3><p className="mt-1 font-body text-body-md text-light-on-surface-variant">{t('chat.subtitle', 'Ask about your idea, validation score, risks, or next step.')}</p></div>
      <div className="flex flex-wrap items-center gap-2 self-start">
        <span data-ai-provider-status={providerStatus} className="rounded-full bg-light-secondary-container px-3 py-1.5 font-body text-label-sm text-light-on-secondary-container">{providerLabel}</span>
        <button id="clear-validation-chat" type="button" onClick={clear} className="rounded-full border border-light-outline-variant px-4 py-2 font-body text-label-lg text-light-primary hover:bg-light-primary-container">{t('chat.clear', 'Clear chat')}</button>
      </div>
    </div>
    <div id="validation-chat-messages" aria-live="polite" aria-busy={sending} className="mt-gutter-lg max-h-96 space-y-3 overflow-y-auto rounded-lg bg-light-surface-container-low p-gutter-md">
      {messages.map((message) => {
        const sourceLabel = message.source === 'ai' ? t('chat.ai', 'AI response')
          : message.source === 'deterministic-fallback' ? t('chat.fallback', 'Rule-based fallback')
            : message.source === 'error' ? t('chat.error', 'The chat could not be reached. Please try again.')
              : message.source === 'welcome' ? t('chat.welcomeLabel', 'Welcome') : ''
        return <div key={message.id} data-chat-role={message.role} data-chat-source={message.source || ''} className={cx('max-w-[92%] rounded-lg p-3 font-body text-body-md', message.role === 'user' ? 'ml-auto bg-light-primary text-light-on-primary' : 'bg-light-surface-container-lowest text-light-on-surface')}>
          {message.role === 'assistant' && <div className="mb-1 flex flex-wrap items-center gap-2"><span className="font-body text-label-sm font-semibold">{sourceLabel}</span>{message.source === 'deterministic-fallback' && <span data-chat-status={message.status} className="rounded-full bg-warning-container px-2 py-0.5 font-body text-label-sm text-on-warning-container">{message.status}</span>}{message.source !== 'error' && <button type="button" data-speak-message={message.id} data-speaking={spokenMessageId === message.id ? 'true' : 'false'} aria-pressed={spokenMessageId === message.id} onClick={() => speak(message.text, message.id)} aria-label={t('chat.speakMessage', 'Read this response aloud')} title={t('chat.speakMessage', 'Read this response aloud')} className="ml-auto inline-flex h-8 w-8 items-center justify-center rounded-full text-light-primary hover:bg-light-primary-container"><Volume2 className="h-4 w-4" aria-hidden="true" /></button>}</div>}
          <p className="whitespace-pre-wrap">{message.text}</p>
        </div>
      })}
      {sending && <div role="status" data-chat-loading="true" className="flex items-center gap-2 font-body text-label-lg text-light-on-surface-variant"><LoaderCircle className="h-4 w-4 animate-spin text-light-primary" aria-hidden="true" />{t('chat.thinking', 'Thinking…')}</div>}
    </div>
    <div className="mt-gutter-md flex flex-wrap gap-2">{suggestions.map((suggestion) => <button key={suggestion} type="button" data-chat-suggestion={suggestion} disabled={sending || !idea?.report} onClick={() => send(suggestion)} className="rounded-full border border-light-outline-variant px-3 py-1.5 text-left font-body text-label-sm text-light-primary hover:bg-light-primary-container disabled:opacity-50">{suggestion}</button>)}</div>
    <form onSubmit={(event) => { event.preventDefault(); send() }} className="mt-gutter-md flex flex-col gap-2 sm:flex-row">
      <label htmlFor="validation-chat-input" className="sr-only">{t('chat.placeholder', 'Write your question…')}</label>
      <div className="flex min-w-0 flex-1 items-center gap-2"><input id="validation-chat-input" value={input} onChange={(event) => setInput(event.target.value)} disabled={sending || !idea?.report} placeholder={t('chat.placeholder', 'Write your question…')} className="input-field min-w-0 flex-1" /><button id="microphone-input" data-microphone type="button" aria-label={listening ? t('chat.stopListening', 'Stop listening') : t('chat.microphone', 'Speak question')} aria-pressed={listening} title={listening ? t('chat.stopListening', 'Stop listening') : t('chat.microphone', 'Speak question')} disabled={sending || !idea?.report} onClick={toggleListening} className={cx('inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border', listening ? 'border-light-primary bg-light-primary text-light-on-primary' : 'border-light-outline-variant text-light-primary hover:bg-light-primary-container disabled:opacity-50')}><Mic className="h-5 w-5" aria-hidden="true" /></button></div>
      <button id="send-validation-chat" type="submit" disabled={sending || !input.trim() || !idea?.report} className="inline-flex items-center justify-center gap-2 rounded-full bg-light-primary px-gutter-lg py-3 font-body text-label-lg text-light-on-primary disabled:opacity-50"><Icon name="sparkles" className="h-4 w-4" />{t('chat.send', 'Send')}</button>
    </form>
    <div className="mt-3 flex flex-wrap items-center gap-2" aria-label={t('chat.voiceControls', 'Voice controls')}>
      <button id="speak-latest-response" data-speak-latest type="button" disabled={!latestAssistant || sending} onClick={() => latestAssistant && speak(latestAssistant.text, latestAssistant.id)} className="inline-flex items-center gap-2 rounded-full border border-light-primary px-3 py-2 font-body text-label-sm text-light-primary hover:bg-light-primary-container disabled:opacity-50"><Volume2 className="h-4 w-4" aria-hidden="true" />{t('chat.listen', 'Listen')}</button>
      <button id="pause-speech" data-pause-speech type="button" disabled={!latestAssistant || !['speaking', 'paused'].includes(speechStatus)} onClick={pauseOrResume} className="inline-flex items-center gap-2 rounded-full border border-light-outline-variant px-3 py-2 font-body text-label-sm text-light-primary hover:bg-light-primary-container disabled:opacity-50">{speechStatus === 'paused' ? <Play className="h-4 w-4" aria-hidden="true" /> : <Pause className="h-4 w-4" aria-hidden="true" />}{speechStatus === 'paused' ? t('chat.resume', 'Resume') : t('chat.pause', 'Pause')}</button>
      <button id="stop-speech" data-stop-speech type="button" disabled={!latestAssistant && !listening && speechStatus === 'idle'} onClick={() => { stopListening(); stopSpeech(); setVoiceError('') }} className="inline-flex items-center gap-2 rounded-full border border-light-outline-variant px-3 py-2 font-body text-label-sm text-light-primary hover:bg-light-primary-container disabled:opacity-50"><Square className="h-4 w-4" aria-hidden="true" />{t('chat.stop', 'Stop')}</button>
    </div>
    <p role={voiceError ? 'alert' : 'status'} data-voice-status={speechStatus} data-listening={listening} className="mt-2 font-body text-label-sm text-light-on-surface-variant">{voiceStatus}</p>
    {error && <p role="alert" className="mt-3 font-body text-label-lg text-error">{error}</p>}
    <p className="mt-3 font-body text-label-sm text-light-on-surface-variant">{t('chat.aiDisclaimer', 'AI guidance is educational. Deterministic fallback guidance is shown when the provider is unavailable; verify professional, legal, tax, and funding advice.')}</p>
  </section>
}
