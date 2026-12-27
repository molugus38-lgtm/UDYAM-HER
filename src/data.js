export { MARKET_INSIGHTS, SAMPLE_IDEAS } from '../shared/data.js'

export const TESTIMONIALS = [
  {
    quote: '“I was ready to sign a ₹45,000/month shop lease in Indiranagar. UDYAM HER’s break-even simulator showed me I needed 600 monthly orders just to cover rent—so I launched cloud-first instead.”',
    name: 'Shreya Kulkarni', role: 'Founder, MilletBite · Bengaluru',
  },
  {
    quote: '“Having city-specific pricing benchmarks gave me the confidence to pitch my first B2B hospitality clients without underpricing my margins.”',
    name: 'Kavita Sharma', role: 'Founder, Aravalli Craft · Jaipur',
  },
  {
    quote: '“The compliance checklist alone saved me weeks of confusion around Udyam registration and GST thresholds before my first cohort.”',
    name: 'Deepika Nair', role: 'Founder, Koode Learn · Kochi',
  },
]

export const STORIES = [
  {
    name: 'Priya Deshmukh — SpiceCraft', category: 'Food & D2C · Pune', image: '/images/story-spice.jpg',
    alt: 'Indian woman entrepreneur in her spice and food studio',
    description: 'Tested 3 price tiers on UDYAM HER before ordering jars; pivoted to refill pouches and cut unit packaging cost by 28%.',
    metricLabel: 'Capital Saved', metric: '₹2,40,000',
  },
  {
    name: 'Ananya Verma — FinSakhi', category: 'EdTech · Lucknow', image: '/images/story-edtech.jpg',
    alt: 'Indian woman entrepreneur in her modern coworking office',
    description: 'Used local demand radar to focus on Hindi-medium bookkeeping workshops for small shop owners, hitting break-even in Month 3.',
    metricLabel: 'Break-Even', metric: 'Month 3',
  },
  {
    name: 'Meera Krishnan — Loom & Leaf', category: 'Textiles · Coimbatore', image: '/images/story-textiles.jpg',
    alt: 'Indian woman entrepreneur in her sustainable handloom studio',
    description: 'Validated pre-order demand for organic cotton workwear before committing to her first 200-piece weaver batch.',
    metricLabel: 'First-Batch Sellout', metric: '19 Days',
  },
]

export const DEFAULT_FINANCE = {
  startingCapital: 180000,
  monthlyFixedCosts: 28000,
  profitPerOrder: 320,
  monthlyOrders: 200,
}
