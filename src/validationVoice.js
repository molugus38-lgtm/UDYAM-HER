export const SPEECH_LANGUAGES = {
  en: 'en-IN',
  hi: 'hi-IN',
  te: 'te-IN',
  ta: 'ta-IN',
}

export function speechLanguage(language) {
  return SPEECH_LANGUAGES[language] || SPEECH_LANGUAGES.en
}

/** Prefer an exact regional voice, then a voice for the same language. */
export function selectSpeechVoice(voices = [], language = 'en') {
  if (!SPEECH_LANGUAGES[language]) return null
  const wanted = speechLanguage(language).toLowerCase()
  const primary = wanted.split('-')[0]
  const list = Array.isArray(voices) ? voices : []
  const locale = (voice) => String(voice?.lang || '').toLowerCase().replace('_', '-')
  return list.find((voice) => locale(voice) === wanted)
    || list.find((voice) => locale(voice).startsWith(`${primary}-`))
    || list.find((voice) => locale(voice) === primary)
    || null
}

/** Combine final and interim Web Speech API results into the input value. */
export function recognitionTranscript(results) {
  return Array.from(results || [])
    .map((result) => result?.[0]?.transcript || '')
    .join(' ')
    .replace(/\s+/g, ' ')
    .trim()
}

/** Map browser recognition errors to actionable UI states. */
export function recognitionErrorKind(error) {
  const code = typeof error === 'string' ? error : error?.error || error?.name || ''
  if (['not-allowed', 'service-not-allowed', 'NotAllowedError', 'SecurityError'].includes(code)) return 'permission-denied'
  if (['audio-capture', 'NotFoundError', 'DevicesNotFoundError', 'NotReadableError', 'TrackStartError'].includes(code)) return 'microphone-unavailable'
  if (['network', 'NetworkError'].includes(code)) return 'speech-service-unavailable'
  if (code === 'no-speech') return 'no-speech'
  if (code === 'language-not-supported') return 'language-unsupported'
  if (code === 'aborted') return 'aborted'
  return 'unknown'
}

/** Map speech-synthesis failures without treating a user stop as an error. */
export function speechErrorKind(error) {
  const code = typeof error === 'string' ? error : error?.error || error?.name || ''
  if (['canceled', 'interrupted'].includes(code)) return 'interrupted'
  if (['not-allowed', 'NotAllowedError', 'SecurityError'].includes(code)) return 'permission-denied'
  if (['audio-busy', 'audio-hardware', 'NotReadableError'].includes(code)) return 'audio-unavailable'
  if (['language-unavailable', 'voice-unavailable'].includes(code)) return 'voice-unavailable'
  return 'unknown'
}
