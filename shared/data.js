export const CATEGORY_NAMES = [
  'Food & D2C',
  'Services & EdTech',
  'Textiles & Crafts',
  'Beauty & Wellness',
  'B2B Supply',
  'Other',
]

export const CATEGORIES = {
  'Food & D2C': {
    demand: 84, margin: 64, competition: 72, averageOrderValue: 500, unitCost: 180,
    fixedCosts: 28000, capital: 180000, orders: 200,
    licenses: ['FSSAI registration', 'Udyam registration', 'GST registration if applicable'],
    checklist: [
      'Verify 15 pre-orders from target neighborhood',
      'Lock packaging supplier rates for 500 units',
      'Apply for Basic FSSAI & Udyam Registration',
    ],
  },
  'Services & EdTech': {
    demand: 88, margin: 78, competition: 68, averageOrderValue: 2500, unitCost: 400,
    fixedCosts: 18000, capital: 60000, orders: 60,
    licenses: ['Udyam registration', 'GST registration if applicable', 'Local service permit if required'],
    checklist: [
      'Run a paid beta cohort with 25 learners',
      'Verify completion and refund policy',
      'Apply for Udyam registration',
    ],
  },
  'Textiles & Crafts': {
    demand: 76, margin: 58, competition: 62, averageOrderValue: 1800, unitCost: 750,
    fixedCosts: 22000, capital: 120000, orders: 80,
    licenses: ['Udyam registration', 'GST registration if applicable', 'Handloom documentation if applicable'],
    checklist: [
      'Validate pre-orders with 20 target customers',
      'Confirm weaver capacity and material costs',
      'Apply for Udyam registration',
    ],
  },
  'Beauty & Wellness': {
    demand: 80, margin: 62, competition: 74, averageOrderValue: 1200, unitCost: 480,
    fixedCosts: 24000, capital: 100000, orders: 100,
    licenses: ['Udyam registration', 'Cosmetics licence if applicable', 'GST registration if applicable'],
    checklist: [
      'Test the offer with 20 target customers',
      'Confirm ingredient and packaging compliance',
      'Apply for Udyam registration',
    ],
  },
  'B2B Supply': {
    demand: 74, margin: 48, competition: 66, averageOrderValue: 12000, unitCost: 7000,
    fixedCosts: 35000, capital: 320000, orders: 40,
    licenses: ['Udyam registration', 'GST registration', 'MSME documentation'],
    checklist: [
      'Secure 3 anchor B2B buyers',
      'Confirm MOQ, tooling and delivery rates',
      'Apply for Udyam and GST registrations',
    ],
  },
  Other: {
    demand: 70, margin: 55, competition: 65, averageOrderValue: 1000, unitCost: 400,
    fixedCosts: 20000, capital: 80000, orders: 100,
    licenses: ['Udyam registration', 'GST registration if applicable', 'Check local municipal permits'],
    checklist: [
      'Interview 10 target customers',
      'Confirm your unit economics',
      'Check local licenses and registrations',
    ],
  },
}

export const CITIES = [
  { name: 'Pune', demand: 1.06, competition: -2 },
  { name: 'Mumbai', demand: 1.12, competition: 3 },
  { name: 'Bengaluru', demand: 1.1, competition: 2 },
  { name: 'Delhi', demand: 1.08, competition: 2 },
  { name: 'Hyderabad', demand: 1.05, competition: 0 },
  { name: 'Jaipur', demand: 1.01, competition: -2 },
  { name: 'Indore', demand: 0.98, competition: -3 },
  { name: 'Surat', demand: 1.03, competition: -1 },
  { name: 'Kochi', demand: 1.0, competition: -1 },
  { name: 'Coimbatore', demand: 0.97, competition: -2 },
  { name: 'Lucknow', demand: 0.94, competition: -3 },
  { name: 'Chennai', demand: 1.04, competition: 1 },
  { name: 'Ahmedabad', demand: 1.02, competition: 0 },
  { name: 'Nagpur', demand: 0.96, competition: -2 },
  { name: 'Bhopal', demand: 0.95, competition: -3 },
  { name: 'Chandigarh', demand: 1.0, competition: 0 },
  { name: 'Visakhapatnam', demand: 0.98, competition: -1 },
  { name: 'Guwahati', demand: 0.93, competition: -3 },
  { name: 'Patna', demand: 0.92, competition: -2 },
  { name: 'Raipur', demand: 0.93, competition: -2 },
  { name: 'Dehradun', demand: 0.96, competition: -1 },
  { name: 'Vijayawada', demand: 0.97, competition: -1 },
  { name: 'Madurai', demand: 0.95, competition: -2 },
  { name: 'Thrissur', demand: 0.96, competition: -2 },
  { name: 'Nashik', demand: 0.99, competition: -1 },
  { name: 'Aurangabad', demand: 0.97, competition: -1 },
  { name: 'Noida', demand: 1.07, competition: 2 },
  { name: 'Gurugram', demand: 1.09, competition: 3 },
]

const checklist = (labels, completed = [false, false, false]) => labels.map((label, index) => ({
  id: `task-${index + 1}`,
  label,
  completed: Boolean(completed[index]),
}))

export const SAMPLE_IDEAS = [
  {
    id: 'sample-millet', key: 'millet', isSample: true,
    name: 'Millet Cloud Kitchen', category: 'Food & D2C', city: 'Pune',
    description: 'Subscription tiffin and healthy snacks for working professionals.',
    targetCustomer: 'Working professionals and health-conscious families',
    startingCapital: 180000, monthlyFixedCosts: 28000, averageOrderValue: 500, unitCost: 180, monthlyOrders: 196,
    report: {
      title: 'Millet Cloud Kitchen', subtitle: 'Subscription tiffin & healthy snacks · Pune Metro',
      verdict: 'Ready to Pilot', score: 86, demand: 'High', capital: '₹1.8L', breakeven: '5.2 mo',
      barDemand: 88, barMargin: 82, barComp: 74,
      recommendation: 'Start with a 30-customer WhatsApp weekly subscription pilot from a home FSSAI kitchen before leasing commercial space. This trims upfront risk by 62%.',
      financial: { monthlySurplus: 34720, breakevenMonths: 5.2, recommendedBuffer: 84000 },
      compliance: CATEGORIES['Food & D2C'].licenses,
    },
    checklist: checklist(CATEGORIES['Food & D2C'].checklist, [true, false, false]),
  },
  {
    id: 'sample-bamboo', key: 'bamboo', isSample: true,
    name: 'Eco Bamboo Packaging', category: 'B2B Supply', city: 'Jaipur',
    description: 'Plastic-free mailers and boxes for direct-to-consumer brands.',
    targetCustomer: 'Skincare, gifting and D2C brands',
    startingCapital: 320000, monthlyFixedCosts: 32333, averageOrderValue: 9500, unitCost: 7000, monthlyOrders: 30,
    report: {
      title: 'Eco Bamboo Packaging', subtitle: 'Plastic-free mailers & boxes for D2C brands · Jaipur',
      verdict: 'Moderate Risk', score: 78, demand: 'Growing', capital: '₹3.2L', breakeven: '7.5 mo',
      barDemand: 81, barMargin: 72, barComp: 69,
      recommendation: 'Secure 3 anchor D2C gifting brands on 60-day contracts before ordering die-cut tooling. Keep initial SKU count to 4 standard box sizes.',
      financial: { monthlySurplus: 42667, breakevenMonths: 7.5, recommendedBuffer: 96999 },
      compliance: CATEGORIES['B2B Supply'].licenses,
    },
    checklist: checklist(CATEGORIES['B2B Supply'].checklist),
  },
  {
    id: 'sample-edtech', key: 'edtech', isSample: true,
    name: 'Vernacular Skill Studio', category: 'Services & EdTech', city: 'Kochi',
    description: 'Live cohort training for small business owners in their preferred language.',
    targetCustomer: 'Small business owners and early-career professionals',
    startingCapital: 60000, monthlyFixedCosts: 38000, averageOrderValue: 2500, unitCost: 400, monthlyOrders: 30,
    report: {
      title: 'Vernacular Skill Studio', subtitle: 'Live cohort training for small business owners · Kochi',
      verdict: 'High Confidence', score: 91, demand: 'Very High', capital: '₹0.6L', breakeven: '2.4 mo',
      barDemand: 93, barMargin: 90, barComp: 84,
      recommendation: 'Run a paid 2-week beta cohort of 25 learners using existing video tools before building a custom portal. Focus on word-of-mouth referrals.',
      financial: { monthlySurplus: 25000, breakevenMonths: 2.4, recommendedBuffer: 114000 },
      compliance: CATEGORIES['Services & EdTech'].licenses,
    },
    checklist: checklist(CATEGORIES['Services & EdTech'].checklist),
  },
]

export const MARKET_INSIGHTS = [
  {
    id: 'clean-label-snacks', sector: 'd2c', badge: 'Tier-2 Surge', growth: '+34% YoY',
    title: 'Clean-Label Regional Snacks',
    description: 'Jaipur, Indore, and Surat show strong repeat purchase rates for millet and preservative-free snacks priced between ₹120–₹240.',
    margin: '44% – 52%', tone: 'secondary',
  },
  {
    id: 'career-skill-studios', sector: 'services', badge: 'Low Capex', growth: '+29% YoY',
    title: 'Cohort-Based Career & Skill Studios',
    description: 'Bilingual design, bookkeeping, and AI-assisted productivity cohorts in Kochi, Coimbatore, and Pune achieve 70%+ completion rates.',
    margin: '68% – 76%', tone: 'tertiary',
  },
  {
    id: 'plastic-free-packaging', sector: 'd2c', badge: 'B2B Demand', growth: '+41% YoY',
    title: 'Plastic-Free Boutique Packaging',
    description: 'Direct-to-brand kraft, bamboo, and seed-paper mailers are seeing rising MOQ orders from skincare and gifting startups.',
    margin: '36% – 42%', tone: 'success',
  },
]
