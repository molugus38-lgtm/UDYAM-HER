export const DEFAULT_PROJECTION = {
  startingCapital: 180000,
  monthlyFixedCosts: 28000,
  averageOrderValue: 500,
  unitCost: 180,
  monthlyOrders: 200,
  monthlyGrowth: 5,
  monthlyCostInflation: 3,
  projectionMonths: 12,
}

export const PROJECTION_SCENARIOS = [
  {
    id: 'conservative',
    name: 'Conservative',
    description: 'Flat demand with higher cost inflation',
    monthlyGrowth: 0,
    monthlyCostInflation: 5,
  },
  {
    id: 'base',
    name: 'Base case',
    description: 'Steady demand and moderate inflation',
    monthlyGrowth: 5,
    monthlyCostInflation: 3,
  },
  {
    id: 'growth',
    name: 'Growth',
    description: 'Faster sales momentum with controlled costs',
    monthlyGrowth: 12,
    monthlyCostInflation: 2,
  },
]

const round = (value) => Math.round(value)

/**
 * Builds an educational cash-flow projection. Starting capital is treated as
 * the upfront investment to recover, matching the break-even model elsewhere
 * in UDYAM HER. The first month uses the supplied order volume; growth and
 * inflation begin in month two.
 */
export function buildProjections(input) {
  const startingCapital = Number(input.startingCapital) || 0
  const averageOrderValue = Number(input.averageOrderValue) || 0
  const unitCost = Number(input.unitCost) || 0
  const monthlyGrowth = Number(input.monthlyGrowth) || 0
  const monthlyCostInflation = Number(input.monthlyCostInflation) || 0
  const projectionMonths = Math.max(1, Math.min(24, Number(input.projectionMonths) || 12))
  let orders = Number(input.monthlyOrders) || 0
  let fixedCosts = Number(input.monthlyFixedCosts) || 0
  let cumulativeCashFlow = -startingCapital
  let breakEvenMonth = cumulativeCashFlow >= 0 ? 0 : null
  const totals = { revenue: 0, contribution: 0, fixedCosts: 0, netCashFlow: 0 }
  const months = []

  for (let month = 1; month <= projectionMonths; month += 1) {
    if (month > 1) {
      orders *= 1 + monthlyGrowth / 100
      fixedCosts *= 1 + monthlyCostInflation / 100
    }
    const monthOrders = Math.max(0, round(orders))
    const monthFixedCosts = Math.max(0, round(fixedCosts))
    const revenue = round(monthOrders * averageOrderValue)
    const contribution = round(monthOrders * (averageOrderValue - unitCost))
    const netCashFlow = contribution - monthFixedCosts
    cumulativeCashFlow += netCashFlow
    if (breakEvenMonth === null && cumulativeCashFlow >= 0) breakEvenMonth = month
    totals.revenue += revenue
    totals.contribution += contribution
    totals.fixedCosts += monthFixedCosts
    totals.netCashFlow += netCashFlow
    months.push({
      month,
      label: `Month ${month}`,
      orders: monthOrders,
      revenue,
      contribution,
      fixedCosts: monthFixedCosts,
      netCashFlow,
      cumulativeCashFlow: round(cumulativeCashFlow),
    })
  }

  return {
    months,
    totals: Object.fromEntries(Object.entries(totals).map(([key, value]) => [key, round(value)])),
    breakEvenMonth,
    endingCashPosition: round(cumulativeCashFlow),
    status: cumulativeCashFlow >= 0 ? 'recovered' : 'funding_required',
  }
}
