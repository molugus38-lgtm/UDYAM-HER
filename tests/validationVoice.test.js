import test from 'node:test'
import assert from 'node:assert/strict'
import { recognitionTranscript, selectSpeechVoice, speechLanguage } from '../src/validationVoice.js'

test('Voice recognition uses Indian English, Hindi, Telugu, and Tamil locales', () => {
  assert.equal(speechLanguage('en'), 'en-IN')
  assert.equal(speechLanguage('hi'), 'hi-IN')
  assert.equal(speechLanguage('te'), 'te-IN')
  assert.equal(speechLanguage('ta'), 'ta-IN')
  assert.equal(speechLanguage('unknown'), 'en-IN')
})

test('Voice output prefers an exact regional voice and then the same language', () => {
  const voices = [
    { name: 'English UK', lang: 'en-GB' },
    { name: 'Hindi India', lang: 'hi-IN' },
    { name: 'Telugu India', lang: 'te-IN' },
  ]
  assert.equal(selectSpeechVoice(voices, 'hi')?.name, 'Hindi India')
  assert.equal(selectSpeechVoice(voices, 'te')?.name, 'Telugu India')
  assert.equal(selectSpeechVoice(voices, 'en')?.name, 'English UK')
  assert.equal(selectSpeechVoice(voices, 'unknown'), null)
})

test('Speech recognition combines final and interim transcripts into editable text', () => {
  const results = [
    [{ transcript: 'How can I' }],
    [{ transcript: 'reduce costs?' }],
  ]
  assert.equal(recognitionTranscript(results), 'How can I reduce costs?')
  assert.equal(recognitionTranscript([]), '')
})
