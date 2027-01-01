import test from 'node:test'
import assert from 'node:assert/strict'
import { SECTION_TABS, normalizeSection, sectionFromHash } from '../src/sectionNavigation.js'

test('financial modules have one navigation item and legacy hashes resolve to it', () => {
  const financeTabs = SECTION_TABS.filter(([id]) => ['financial-feasibility', 'financial-planning', 'ai-assistant'].includes(id))
  assert.deepEqual(financeTabs, [['financial-feasibility', 'Financial Feasibility']])
  assert.equal(normalizeSection('financial-planning'), 'financial-feasibility')
  assert.equal(normalizeSection('ai-assistant'), 'financial-feasibility')
  assert.equal(sectionFromHash('#financial-planning'), 'financial-feasibility')
  assert.equal(sectionFromHash('#ai-assistant'), 'financial-feasibility')
  assert.equal(sectionFromHash('#feedback'), 'feedback')
  assert.equal(sectionFromHash('#not-a-section'), 'hero')
})
