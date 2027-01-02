export const DIRECTORY_SOURCE = 'illustrative-demo'
export const VERIFICATION_REQUIRED = true

// Future verified providers can implement this contract without changing the
// UI. Demo records must never be presented as verified people or organizations.
export const VERIFIED_INTEGRATION_CONTRACT = Object.freeze({
  source: 'verified-directory-provider',
  requiredFields: ['id', 'name', 'category', 'location', 'verificationStatus'],
  allowedVerificationStatus: 'verified',
  contactPolicy: 'Resolve contact details only after provider verification; never use placeholder contact data.',
  normalization: 'Map provider records to the same integrationReady record shape used by the local demo directory.',
})

// These records are deliberately generic demo listings. They contain no real
// people's names, phone numbers, email addresses, prices, or availability claims.
// The shape is integration-ready so a verified provider can replace the source.
export const CONNECTIONS = [
  {
    id: 'demo-government-dic', category: 'government', name: 'District industries & startup desk — demo listing',
    location: 'Pune', focus: ['Funding scheme navigation', 'Udyam registration guidance'],
    contact: null, verificationStatus: 'unverified-demo', integrationReady: true,
  },
  {
    id: 'demo-government-women', category: 'government', name: 'Women entrepreneur funding desk — demo listing',
    location: 'Hyderabad', focus: ['Scheme eligibility checklist', 'Application document checklist'],
    contact: null, verificationStatus: 'unverified-demo', integrationReady: true,
  },
  {
    id: 'demo-government-officer', category: 'government', name: 'Government officer funding-scheme desk — demo listing',
    location: 'Hyderabad', focus: ['Funding scheme navigation', 'Eligibility verification'],
    contact: null, verificationStatus: 'unverified-demo', integrationReady: true,
  },
  {
    id: 'demo-government-partner-referral', category: 'government', name: 'Government partner-referral desk — demo listing',
    location: 'Pune', focus: ['Right partner referrals', 'Pilot partnership guidance'],
    contact: null, verificationStatus: 'unverified-demo', integrationReady: true,
  },
  {
    id: 'demo-partner-retail', category: 'partners', name: 'Local retail partnership network — demo listing',
    location: 'Bengaluru', focus: ['Retail pilots', 'B2B supply'],
    contact: null, verificationStatus: 'unverified-demo', integrationReady: true,
  },
  {
    id: 'demo-partner-supply', category: 'partners', name: 'Women-led supplier collective — demo listing',
    location: 'Jaipur', focus: ['Craft supply', 'Bulk orders'],
    contact: null, verificationStatus: 'unverified-demo', integrationReady: true,
  },
  {
    id: 'demo-supplier-packaging', category: 'suppliers', name: 'Packaging equipment supplier network — demo listing',
    location: 'Mumbai', focus: ['Packaging equipment', 'Pilot batches'],
    contact: null, verificationStatus: 'unverified-demo', integrationReady: true,
  },
  {
    id: 'demo-supplier-kitchen', category: 'suppliers', name: 'Commercial kitchen equipment network — demo listing',
    location: 'Pune', focus: ['Kitchen equipment', 'Installation guidance'],
    contact: null, verificationStatus: 'unverified-demo', integrationReady: true,
  },
  {
    id: 'demo-contact-compliance', category: 'contacts', name: 'Compliance guidance contact — demo listing',
    location: 'Delhi', focus: ['Licences', 'Compliance documents'],
    contact: null, verificationStatus: 'unverified-demo', integrationReady: true,
  },
  {
    id: 'demo-contact-mentor', category: 'contacts', name: 'Founder mentorship contact — demo listing',
    location: 'Coimbatore', focus: ['Mentorship', 'Pilot planning'],
    contact: null, verificationStatus: 'unverified-demo', integrationReady: true,
  },
]

export const COLLABORATORS = [
  {
    id: 'demo-influencer-food', kind: 'influencer', name: 'Regional food creator — demo profile',
    niche: 'Food & D2C', location: 'Pune', audience: 'Local food enthusiasts',
    collaboration: 'Product review and short-form video', contact: null,
    verificationStatus: 'unverified-demo', integrationReady: true,
  },
  {
    id: 'demo-influencer-craft', kind: 'influencer', name: 'Craft and sustainable living creator — demo profile',
    niche: 'Textiles & Crafts', location: 'Jaipur', audience: 'Design-conscious shoppers',
    collaboration: 'Studio visit and collaborative post', contact: null,
    verificationStatus: 'unverified-demo', integrationReady: true,
  },
  {
    id: 'demo-brand-packaging', kind: 'brand', name: 'Sustainable packaging brand — demo profile',
    niche: 'B2B Supply', location: 'Mumbai', audience: 'Small food brands',
    collaboration: 'Co-branded pilot campaign', contact: null,
    verificationStatus: 'unverified-demo', integrationReady: true,
  },
  {
    id: 'demo-brand-wellness', kind: 'brand', name: 'Women-led wellness retailer — demo profile',
    niche: 'Beauty & Wellness', location: 'Hyderabad', audience: 'Wellness customers',
    collaboration: 'Discovery batch promotion', contact: null,
    verificationStatus: 'unverified-demo', integrationReady: true,
  },
]

export const OPPORTUNITIES = [
  {
    id: 'demo-role-tailor', title: 'Tailoring assistant', employer: 'Women-led tailoring unit — demo',
    location: 'Pune', employmentType: 'Part-time / pilot — demo', skills: ['Sewing', 'Finishing', 'Quality check'],
    contact: null, verificationStatus: 'unverified-demo', integrationReady: true,
  },
  {
    id: 'demo-role-food', title: 'Food service assistant', employer: 'Cloud kitchen team — demo',
    location: 'Hyderabad', employmentType: 'Weekend / pilot — demo', skills: ['Food preparation', 'Packing', 'Hygiene'],
    contact: null, verificationStatus: 'unverified-demo', integrationReady: true,
  },
  {
    id: 'demo-role-bookkeeping', title: 'Digital bookkeeping assistant', employer: 'Small business services team — demo',
    location: 'Remote', employmentType: 'Contract — demo', skills: ['Bookkeeping', 'Spreadsheets', 'Communication'],
    contact: null, verificationStatus: 'unverified-demo', integrationReady: true,
  },
  {
    id: 'demo-role-weaving', title: 'Handloom weaving assistant', employer: 'Women-led weaving workshop — demo',
    location: 'Coimbatore', employmentType: 'Part-time — demo', skills: ['Weaving', 'Textiles', 'Finishing'],
    contact: null, verificationStatus: 'unverified-demo', integrationReady: true,
  },
  {
    id: 'demo-role-support', title: 'Customer support trainee', employer: 'Women-led services startup — demo',
    location: 'Remote', employmentType: 'Entry-level / training — demo', skills: ['Communication', 'Customer service', 'Basic computer'],
    contact: null, verificationStatus: 'unverified-demo', integrationReady: true,
  },
]

export const DEFAULT_LAUNCH_PLAN = {
  title: 'My launch plan',
  tasks: [
    { id: 'task-validate', title: 'Validate the idea and customer need', completed: false },
    { id: 'task-costs', title: 'Review startup and monthly costs', completed: false },
    { id: 'task-suppliers', title: 'Find and verify equipment suppliers', completed: false },
    { id: 'task-pilot', title: 'Plan a small paid pilot', completed: false },
    { id: 'task-review', title: 'Review the first-month results', completed: false },
  ],
  milestones: [
    { id: 'milestone-validation', title: 'Validation complete', date: '', completed: false },
    { id: 'milestone-pilot', title: 'Pilot launch', date: '', completed: false },
    { id: 'milestone-review', title: 'First progress review', date: '', completed: false },
  ],
}

export function progressFor(plan) {
  const tasks = Array.isArray(plan?.tasks) ? plan.tasks : []
  const milestones = Array.isArray(plan?.milestones) ? plan.milestones : []
  const completedTasks = tasks.filter((task) => task.completed).length
  const completedMilestones = milestones.filter((milestone) => milestone.completed).length
  const totalItems = tasks.length + milestones.length
  const completedItems = completedTasks + completedMilestones
  return {
    completedTasks,
    totalTasks: tasks.length,
    completedMilestones,
    totalMilestones: milestones.length,
    progress: totalItems ? Math.round((completedItems / totalItems) * 100) : 0,
    taskProgress: tasks.length ? Math.round((completedTasks / tasks.length) * 100) : 0,
    milestoneProgress: milestones.length ? Math.round((completedMilestones / milestones.length) * 100) : 0,
  }
}
