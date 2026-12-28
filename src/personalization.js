export const CATEGORY_SECTORS = {
  'Food & D2C': 'd2c',
  'B2B Supply': 'b2b',
  'Services & EdTech': 'services',
  'Textiles & Crafts': 'crafts',
  'Beauty & Wellness': 'wellness',
  Other: 'other',
}

export function sectorForCategory(category) {
  return CATEGORY_SECTORS[category] || 'other'
}

export function firstName(user) {
  return user?.name?.trim().split(/\s+/)[0] || ''
}

// Validation form prefill for an illustrative founder playbook. IdeaForm fills
// category benchmarks for any numeric fields that a playbook does not specify.
export function playbookFromItem(item) {
  if (!item) return null
  return {
    name: item.ideaName || item.name || 'My next business idea',
    tagline: item.tagline || `${item.category || 'Other'} · ${item.city || 'India'}`,
    category: item.category || 'Other',
    city: item.city || 'Pune',
    description: item.description || item.quote || 'Run a small paid pilot to validate demand before investing in a full launch.',
    targetCustomer: item.targetCustomer || 'Women entrepreneurs and their target customers',
    ...(item.finance || {}),
  }
}
