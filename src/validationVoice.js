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
