import { CATEGORIES, CITIES } from './data.js'

export const clamp = (value, min = 0, max = 100) => Math.min(max, Math.max(min, value))

export function formatINR(value) {
  const sign = value < 0 ? '-' : ''
  return `${sign}₹${Math.round(Math.abs(value)).toLocaleString('en-IN')}`
}

export function formatCompactINR(value) {
  if (value >= 10000000) return `₹${(value / 10000000).toFixed(1).replace('.0', '')} Cr`
  if (value >= 100000) return `₹${(value / 100000).toFixed(1).replace('.0', '')}L`
  if (value >= 1000) return `₹${Math.round(value / 1000)}K`
  return formatINR(value)
}

export function calculateFinancial({ startingCapital, monthlyFixedCosts, profitPerOrder, monthlyOrders }) {
  const monthlyContribution = profitPerOrder * monthlyOrders
  const monthlySurplus = monthlyContribution - monthlyFixedCosts
  const recommendedBuffer = monthlyFixedCosts * 3
  const rawBreakeven = monthlySurplus > 0 ? startingCapital / monthlySurplus : null
  return {
    monthlyContribution,
    monthlySurplus,
    recommendedBuffer,
    breakevenMonths: rawBreakeven === null ? null : Number(rawBreakeven.toFixed(1)),
    status: monthlySurplus > 0 ? 'profitable' : 'not_profitable',
  }
}

function demandLabel(score) {
  if (score >= 85) return 'Very High'
  if (score >= 70) return 'High'
  if (score >= 55) return 'Growing'
  return 'Moderate'
}

function recommendationFor(category, city, financial) {
  if (financial.monthlySurplus <= 0) {
    return `Pause large spending in ${city} and test the offer with a small paid pilot. Reduce fixed costs or improve the contribution per order before committing to a full launch.`
  }
  if (category === 'Food & D2C') {
    return `Start with a 30-customer WhatsApp weekly subscription pilot from a home FSSAI kitchen in ${city} before leasing commercial space. Keep the first menu focused and track repeat orders weekly.`
  }
  if (category === 'B2B Supply') {
    return `Secure 3 anchor buyers in ${city} on written contracts before ordering custom tooling. Keep the initial SKU count small and confirm payment terms before scaling inventory.`
  }
  if (category === 'Services & EdTech') {
    return `Run a paid 2-week beta cohort of 25 learners in ${city} using existing video tools before building a custom portal. Focus on completion, referrals and word-of-mouth demand.`
  }
  if (category === 'Textiles & Crafts') {
    return `Validate pre-orders with 20 target customers in ${city} before committing to your first production batch. Confirm material costs and weaver capacity in writing.`
  }
  if (category === 'Beauty & Wellness') {
    return `Test a small curated offer with 20 customers in ${city} before buying inventory. Confirm ingredient, packaging and local licence requirements first.`
  }
  return `Run a small paid pilot with 10–20 target customers in ${city}, then review demand and contribution before investing in a larger launch.`
}

export function buildValidation(input) {
  const category = CATEGORIES[input.category] || CATEGORIES.Other
  const city = CITIES.find((item) => item.name.toLowerCase() === input.city.toLowerCase()) || { name: input.city, demand: 1, competition: 0 }
  const profitPerOrder = input.averageOrderValue - input.unitCost
  const marginPercent = input.averageOrderValue > 0 ? (profitPerOrder / input.averageOrderValue) * 100 : 0
  const financial = calculateFinancial({
    startingCapital: input.startingCapital,
    monthlyFixedCosts: input.monthlyFixedCosts,
    profitPerOrder,
    monthlyOrders: input.monthlyOrders,
  })

  const orderSignal = ((input.monthlyOrders - category.orders) / category.orders) * 8
  const capitalSignal = input.startingCapital >= category.capital * 0.75 ? 2 : -3
  const demand = clamp(Math.round(category.demand * city.demand + orderSignal + capitalSignal), 25, 98)
  const margin = clamp(Math.round(50 + marginPercent * 0.55 + (category.margin - 50) * 0.2), 15, 98)
  const competition = clamp(Math.round(category.competition + city.competition - (input.targetCustomer.length > 35 ? 2 : 0)), 25, 96)
  const descriptionSignal = Math.min(12, Math.floor(input.description.length / 25))
  const customerSignal = input.targetCustomer.length >= 10 ? 6 : 2
  const budgetSignal = input.startingCapital >= category.capital * 0.75 ? 8 : 3
  const financialSignal = financial.monthlySurplus > 0 ? 10 : 2
  const readiness = clamp(55 + descriptionSignal + customerSignal + budgetSignal + financialSignal, 35, 96)
  const score = clamp(Math.round(demand * 0.35 + margin * 0.3 + competition * 0.2 + readiness * 0.15), 10, 98)
  const verdict = score >= 85 ? 'Ready to Pilot' : score >= 72 ? 'Pilot with Guardrails' : score >= 58 ? 'Needs Validation' : 'High Risk'
  const breakeven = financial.breakevenMonths === null ? 'Not profitable' : `${financial.breakevenMonths.toFixed(1)} mo`
  const checklist = category.checklist.map((label, index) => ({ id: `task-${index + 1}`, label, completed: false }))

  return {
    report: {
      title: input.name,
      subtitle: input.tagline || `${input.category} · ${city.name}`,
      verdict,
      score,
      demand: demandLabel(demand),
      capital: formatCompactINR(input.startingCapital),
      breakeven,
      barDemand: demand,
      barMargin: margin,
      barComp: competition,
      readiness,
      recommendation: recommendationFor(input.category, city.name, financial),
      financial,
      compliance: category.licenses,
      methodology: 'Deterministic demo benchmarks using category, city, pricing and capacity inputs. Not a substitute for professional financial or legal advice.',
    },
    checklist,
  }
}
