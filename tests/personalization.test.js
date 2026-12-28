import test from 'node:test'
import assert from 'node:assert/strict'
import { firstName, playbookFromItem, sectorForCategory } from '../src/personalization.js'
import { CATEGORY_NAMES } from '../shared/data.js'

const expectedSectors = {
  'Food & D2C': 'd2c',
  'Services & EdTech': 'services',
  'Textiles & Crafts': 'crafts',
  'Beauty & Wellness': 'wellness',
  'B2B Supply': 'b2b',
  Other: 'other',
}

test('every founder category maps to its market sector', () => {
  assert.deepEqual(CATEGORY_NAMES, Object.keys(expectedSectors))
  for (const category of CATEGORY_NAMES) assert.equal(sectorForCategory(category), expectedSectors[category])
  assert.equal(sectorForCategory('Unknown category'), 'other')
})

test('founder playbooks prefill a complete, non-mutating validation idea', () => {
  const source = {
    name: 'Illustrative founder', category: 'Food & D2C', city: 'Pune',
    quote: 'A useful quote.', ideaName: 'Pune lunch pilot', targetCustomer: 'Local professionals',
    finance: { startingCapital: 180000, monthlyFixedCosts: 28000, averageOrderValue: 500, unitCost: 180, monthlyOrders: 196 },
  }
  const snapshot = structuredClone(source)
  const idea = playbookFromItem(source)
  assert.equal(idea.name, 'Pune lunch pilot')
  assert.equal(idea.description, 'A useful quote.')
  assert.equal(idea.targetCustomer, 'Local professionals')
  assert.equal(idea.monthlyOrders, 196)
  assert.equal(idea.averageOrderValue, 500)
  assert.deepEqual(source, snapshot)
  assert.equal(firstName({ name: '  Asha  Verma ' }), 'Asha')
  assert.equal(firstName(null), '')
})
