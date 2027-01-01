export const SECTION_TABS = [
  ['hero', 'Home'],
  ['about', 'About'],
  ['how-it-works', 'How it works'],
  ['features', 'Features'],
  ['dashboard', 'Validation'],
  ['market-insights', 'Market'],
  ['financial-feasibility', 'Financial Feasibility'],
  ['feedback', 'Feedback'],
  ['stories', 'Stories'],
]

export const SECTION_IDS = SECTION_TABS.map(([id]) => id)

// Existing bookmarks and simulation links keep working, but there is only one
// Financial Feasibility navigation item and one shared financial workspace.
const SECTION_ALIASES = {
  'financial-planning': 'financial-feasibility',
  'ai-assistant': 'financial-feasibility',
}

export function normalizeSection(id) {
  return SECTION_ALIASES[id] || id
}

export function sectionFromHash(hash = '') {
  const id = normalizeSection(hash.replace(/^#/, ''))
  return SECTION_IDS.includes(id) ? id : 'hero'
}
