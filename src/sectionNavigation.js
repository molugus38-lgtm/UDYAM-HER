export const SECTION_TABS = [
  ['hero', 'Home'],
  ['about', 'About'],
  ['how-it-works', 'How it works'],
  ['features', 'Features'],
  ['dashboard', 'Validation'],
  ['market-insights', 'Market'],
  ['financial-planning', 'Financials'],
  ['ai-assistant', 'AI Finance'],
  ['feedback', 'Feedback'],
  ['stories', 'Stories'],
]

export const SECTION_IDS = SECTION_TABS.map(([id]) => id)

export function sectionFromHash(hash = '') {
  const id = hash.replace(/^#/, '')
  return SECTION_IDS.includes(id) ? id : 'hero'
}
