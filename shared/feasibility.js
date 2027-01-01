export const FEASIBILITY_MONTHS = 12

export const FEASIBILITY_SCENARIOS = [
  {
    id: 'conservative',
    name: 'Conservative',
    description: 'Lower starting demand, declining sales and faster cost inflation',
    orderMultiplier: 0.75,
    monthlyOrderGrowth: -2,
    monthlyCostInflation: 6,
  },
  {
    id: 'expected',
    name: 'Expected',
    description: 'Your current demand with steady growth and moderate inflation',
    orderMultiplier: 1,
    monthlyOrderGrowth: 4,
    monthlyCostInflation: 3,
  },
  {
    id: 'optimistic',
    name: 'Optimistic',
    description: 'Higher starting demand, stronger growth and controlled costs',
    orderMultiplier: 1.25,
    monthlyOrderGrowth: 8,
    monthlyCostInflation: 2,
  },
]

export const DEFAULT_FEASIBILITY_INPUT = {
  name: 'My business idea',
  category: 'Other',
  city: 'Pune',
  targetCustomer: '',
  equipmentCost: 0,
  inventoryCost: 0,
  licenseCost: 0,
  marketingCost: 0,
  workingCapitalReserve: 180000,
  monthlyFixedCosts: 28000,
  averageOrderValue: 500,
  unitCost: 180,
  monthlyOrders: 200,
}

const round = (value) => Math.round(value)
const roundOne = (value) => Number(value.toFixed(1))
const sum = (values) => values.reduce((total, value) => total + value, 0)

export function formatFeasibilityINR(value) {
  const number = Number(value) || 0
  const sign = number < 0 ? '-' : ''
  return `${sign}₹${Math.round(Math.abs(number)).toLocaleString('en-IN')}`
}

/**
 * Existing idea capital is used as the opening working-capital reserve. One-time
 * setup costs can then be added to produce a more detailed investment estimate.
 */
export function feasibilityInputsFromIdea(idea = null) {
  return {
    ...DEFAULT_FEASIBILITY_INPUT,
    name: idea?.name || DEFAULT_FEASIBILITY_INPUT.name,
    category: idea?.category || DEFAULT_FEASIBILITY_INPUT.category,
    city: idea?.city || DEFAULT_FEASIBILITY_INPUT.city,
    targetCustomer: idea?.targetCustomer || '',
    equipmentCost: Number(idea?.equipmentCost ?? DEFAULT_FEASIBILITY_INPUT.equipmentCost),
    inventoryCost: Number(idea?.inventoryCost ?? DEFAULT_FEASIBILITY_INPUT.inventoryCost),
    licenseCost: Number(idea?.licenseCost ?? DEFAULT_FEASIBILITY_INPUT.licenseCost),
    marketingCost: Number(idea?.marketingCost ?? DEFAULT_FEASIBILITY_INPUT.marketingCost),
    workingCapitalReserve: Number(idea?.startingCapital ?? DEFAULT_FEASIBILITY_INPUT.workingCapitalReserve),
    monthlyFixedCosts: Number(idea?.monthlyFixedCosts ?? DEFAULT_FEASIBILITY_INPUT.monthlyFixedCosts),
    averageOrderValue: Number(idea?.averageOrderValue ?? DEFAULT_FEASIBILITY_INPUT.averageOrderValue),
    unitCost: Number(idea?.unitCost ?? DEFAULT_FEASIBILITY_INPUT.unitCost),
    monthlyOrders: Number(idea?.monthlyOrders ?? DEFAULT_FEASIBILITY_INPUT.monthlyOrders),
  }
}

function recoveryFor(months, initialInvestment) {
  let previousCashPosition = -initialInvestment
  for (const month of months) {
    const currentCashPosition = previousCashPosition + month.profitLoss
    if (previousCashPosition < 0 && currentCashPosition >= 0 && month.profitLoss > 0) {
      const period = (month.month - 1) + (-previousCashPosition / month.profitLoss)
      return { recoveryMonth: month.month, recoveryPeriod: roundOne(period) }
    }
    previousCashPosition = currentCashPosition
  }
  return { recoveryMonth: null, recoveryPeriod: null }
}

function buildScenario(input, config, initialInvestment) {
  let orders = input.monthlyOrders * config.orderMultiplier
  let fixedCosts = input.monthlyFixedCosts
  let unitCosts = input.unitCost
  let cumulativeProfit = 0
  const months = []

  for (let monthNumber = 1; monthNumber <= FEASIBILITY_MONTHS; monthNumber += 1) {
    if (monthNumber > 1) {
      orders *= 1 + config.monthlyOrderGrowth / 100
      fixedCosts *= 1 + config.monthlyCostInflation / 100
      unitCosts *= 1 + config.monthlyCostInflation / 100
    }
    const monthOrders = Math.max(0, round(orders))
    const monthFixedCosts = Math.max(0, round(fixedCosts))
    const monthUnitCost = Math.max(0, round(unitCosts))
    const revenue = round(monthOrders * input.averageOrderValue)
    const variableCosts = round(monthOrders * monthUnitCost)
    const totalExpenses = round(monthFixedCosts + variableCosts)
    const profitLoss = round(revenue - totalExpenses)
    cumulativeProfit += profitLoss
    const cumulativeCashPosition = round(-initialInvestment + cumulativeProfit)
    months.push({
      month: monthNumber,
      label: `Month ${monthNumber}`,
      orders: monthOrders,
      averageOrderValue: input.averageOrderValue,
      unitCost: monthUnitCost,
      revenue,
      fixedCosts: monthFixedCosts,
      variableCosts,
      totalExpenses,
      profitLoss,
      cumulativeProfit: round(cumulativeProfit),
      cumulativeCashPosition,
      operatingBreakEven: profitLoss >= 0,
    })
  }

  const totals = Object.fromEntries(
    ['revenue', 'fixedCosts', 'variableCosts', 'totalExpenses', 'profitLoss'].map((key) => [
      key,
      round(sum(months.map((month) => month[key]))),
    ]),
  )
  const recovery = recoveryFor(months, initialInvestment)
  const breakEvenMonth = months.find((month) => month.profitLoss >= 0)?.month || null
  const endingCashPosition = months.at(-1).cumulativeCashPosition
  const roi = initialInvestment > 0 ? roundOne(((totals.profitLoss - initialInvestment) / initialInvestment) * 100) : null

  return {
    id: config.id,
    name: config.name,
    description: config.description,
    assumptions: {
      orderMultiplier: config.orderMultiplier,
      monthlyOrderGrowth: config.monthlyOrderGrowth,
      monthlyCostInflation: config.monthlyCostInflation,
    },
    months,
    totals,
    endingCashPosition,
    roi,
    breakEvenMonth,
    ...recovery,
    status: recovery.recoveryMonth !== null ? 'recovered' : breakEvenMonth !== null ? 'operating_break_even' : 'funding_required',
  }
}

const CATEGORY_ACTIONS = {
  'Food & D2C': [
    'Use a small pre-order batch before buying packaging and ingredients.',
    'Compare supplier pricing by volume without exceeding demand.',
  ],
  'Services & EdTech': [
    'Run a paid beta with existing video and payment tools before custom development.',
    'Fill one focused cohort before adding more content or platform features.',
  ],
  'Textiles & Crafts': [
    'Confirm pre-orders and weaver capacity before releasing a larger production batch.',
    'Negotiate material and labour rates using a smaller first order.',
  ],
  'Beauty & Wellness': [
    'Test a curated discovery batch before purchasing a large inventory run.',
    'Confirm ingredient, packaging and compliance costs before scaling.',
  ],
  'B2B Supply': [
    'Secure anchor buyers and payment terms before ordering custom tooling.',
    'Keep the first SKU range small and validate repeat orders.',
  ],
  Other: [
    'Run a small paid pilot and track actual contribution before scaling.',
    'Set a spending cap and review fixed overhead after the first month.',
  ],
}

function buildCostSuggestions(input, expected) {
  const firstMonth = expected.months[0]
  const suggestions = []
  const addFixedSuggestion = (percentage, id) => {
    const value = Math.max(0, round(input.monthlyFixedCosts * (1 - percentage / 100)))
    const monthlySavings = Math.max(0, input.monthlyFixedCosts - value)
    if (!monthlySavings) return
    suggestions.push({
      id,
      title: `Review fixed overhead by ${percentage}%`,
      description: `Renegotiate rent, subscriptions or other recurring costs. This assumption would leave ${formatFeasibilityINR(firstMonth.profitLoss + monthlySavings)} in month-one profit/loss.`,
      monthlySavings,
      annualSavings: monthlySavings * 12,
      revisedMonthlyProfit: firstMonth.profitLoss + monthlySavings,
      input: 'monthlyFixedCosts',
      value,
      basis: `${formatFeasibilityINR(input.monthlyFixedCosts)} current monthly fixed costs`,
    })
  }
  const addVariableSuggestion = () => {
    const value = Math.max(0, round(input.unitCost * 0.95))
    const monthlySavings = Math.max(0, round((input.unitCost - value) * input.monthlyOrders))
    if (!monthlySavings) return
    suggestions.push({
      id: 'variable-cost',
      title: 'Reduce cost per order by 5%',
      description: `Negotiate materials, packaging or delivery rates. At the current order volume, this would leave ${formatFeasibilityINR(firstMonth.profitLoss + monthlySavings)} in month-one profit/loss.`,
      monthlySavings,
      annualSavings: monthlySavings * 12,
      revisedMonthlyProfit: firstMonth.profitLoss + monthlySavings,
      input: 'unitCost',
      value,
      basis: `${formatFeasibilityINR(input.unitCost)} current cost per order`,
    })
  }

  addFixedSuggestion(5, 'fixed-overhead-5')
  addVariableSuggestion()
  const fixedRatio = firstMonth.revenue > 0 ? input.monthlyFixedCosts / firstMonth.revenue : 0
  if (firstMonth.profitLoss < 0 || fixedRatio > 0.45) addFixedSuggestion(10, 'fixed-overhead-10')

  if (!suggestions.length) {
    suggestions.push({
      id: 'paid-pilot',
      title: 'Validate with a smaller paid pilot',
      description: 'Test demand with a capped batch before adding inventory or fixed overhead. Recalculate the plan with actual orders.',
      monthlySavings: 0,
      annualSavings: 0,
      revisedMonthlyProfit: firstMonth.profitLoss,
      input: null,
      value: null,
      basis: 'No direct savings assumed until actual costs are available',
    })
  }
  return suggestions
}

function buildAnalysis(input, initialInvestment, scenarios, monthly, breakEvenOrders) {
  const expected = scenarios.find((scenario) => scenario.id === 'expected')
  const conservative = scenarios.find((scenario) => scenario.id === 'conservative')
  const optimistic = scenarios.find((scenario) => scenario.id === 'optimistic')
  const firstMonth = expected.months[0]
  const contributionPerOrder = input.averageOrderValue - input.unitCost
  const fixedRatio = firstMonth.revenue > 0 ? input.monthlyFixedCosts / firstMonth.revenue : 0
  const risks = []
  const addRisk = (severity, id, title, message) => risks.push({ severity, id, title, message })

  if (contributionPerOrder <= 0) {
    addRisk('high', 'unit-economics', 'Selling price does not cover variable cost', 'Each order currently loses money before fixed expenses. Increase the price, reduce unit cost, or pause the launch until the contribution is positive.')
  }
  if (firstMonth.profitLoss <= 0) {
    addRisk('high', 'monthly-loss', 'Expected month-one result is a loss', 'Revenue does not cover variable and fixed expenses in the expected case. Test a smaller launch and revisit pricing or overhead before investing further.')
  }
  if (conservative.endingCashPosition < 0) {
    addRisk('moderate', 'downside-runway', 'The conservative case needs more runway', 'The downside scenario does not recover the initial investment within 12 months. Keep a cash buffer and avoid committing to a long-term lease or large inventory order.')
  }
  if (input.workingCapitalReserve < input.monthlyFixedCosts * 3) {
    addRisk('moderate', 'cash-buffer', 'Cash reserve is below three months of fixed costs', `Consider building a buffer of at least ${formatFeasibilityINR(input.monthlyFixedCosts * 3)} so a slow start does not force premature closure.`)
  }
  if (expected.recoveryPeriod === null || expected.recoveryPeriod > 9) {
    addRisk('moderate', 'payback', 'Investment recovery is slow', 'The expected case does not recover the investment quickly. Compare a lower-capital pilot with the full launch before committing.')
  }
  if (firstMonth.revenue > 0 && fixedRatio > 0.6) {
    addRisk('moderate', 'fixed-cost-ratio', 'Fixed costs take a large share of revenue', 'A small change in sales can materially affect profit. Review recurring overhead and keep the launch structure flexible.')
  }
  if (breakEvenOrders === null) {
    addRisk('high', 'no-break-even', 'No operating break-even volume is available', 'The contribution per order is not positive, so higher sales alone will not produce a profit.')
  }

  const positiveSignals = []
  if (firstMonth.profitLoss > 0) positiveSignals.push(`Expected month-one profit is ${formatFeasibilityINR(firstMonth.profitLoss)}.`)
  if (expected.recoveryPeriod !== null && expected.recoveryPeriod <= 6) positiveSignals.push(`Expected investment recovery is within ${expected.recoveryPeriod} months.`)
  if (firstMonth.revenue > 0 && firstMonth.profitLoss / firstMonth.revenue >= 0.3) positiveSignals.push('Expected month-one profit margin is at least 30%.')
  if (input.workingCapitalReserve >= input.monthlyFixedCosts * 3) positiveSignals.push('The opening reserve covers at least three months of fixed costs.')
  if (optimistic.endingCashPosition > conservative.endingCashPosition) positiveSignals.push('The optimistic case provides a meaningful upside buffer if demand exceeds expectations.')

  const overallRisk = risks.some((risk) => risk.severity === 'high') ? 'High' : risks.some((risk) => risk.severity === 'moderate') ? 'Moderate' : 'Lower'
  const expectedRecovery = expected.recoveryPeriod === null
    ? 'does not recover the initial investment within the 12-month horizon'
    : `recovers the ${formatFeasibilityINR(initialInvestment)} initial investment in approximately ${expected.recoveryPeriod} months`
  const conservativeRecovery = conservative.recoveryPeriod === null
    ? 'the conservative case still requires funding after 12 months'
    : `the conservative case recovers the investment in approximately ${conservative.recoveryPeriod} months`
  const summary = `In the expected case, month-one profit/loss is ${formatFeasibilityINR(firstMonth.profitLoss)} and the business ${expectedRecovery}. ${conservativeRecovery.charAt(0).toUpperCase()}${conservativeRecovery.slice(1)}. Review the risks and test the suggested cost assumptions before committing capital.`

  return {
    overallRisk,
    summary,
    risks: risks.slice(0, 6),
    positiveSignals,
    costSuggestions: buildCostSuggestions(input, expected),
    nextSteps: CATEGORY_ACTIONS[input.category] || CATEGORY_ACTIONS.Other,
    generatedBy: 'UDYAM HER AI-assisted financial review',
    arithmetic: 'All financial values are calculated deterministically on the backend; AI-assisted guidance does not perform arithmetic.',
  }
}

/**
 * Builds a complete, educational feasibility review from validated inputs.
 * Monetary values are rounded to the nearest rupee each month. The initial
 * investment is treated as an upfront cash outflow for payback and ROI.
 */
export function buildFeasibility(input) {
  const values = { ...DEFAULT_FEASIBILITY_INPUT, ...input }
  const investment = {
    equipmentCost: Number(values.equipmentCost) || 0,
    inventoryCost: Number(values.inventoryCost) || 0,
    licenseCost: Number(values.licenseCost) || 0,
    marketingCost: Number(values.marketingCost) || 0,
    workingCapitalReserve: Number(values.workingCapitalReserve) || 0,
  }
  const initialInvestment = round(sum(Object.values(investment)))
  const scenarios = FEASIBILITY_SCENARIOS.map((config) => buildScenario(values, config, initialInvestment))
  const expected = scenarios.find((scenario) => scenario.id === 'expected')
  const firstMonth = expected.months[0]
  const contributionPerOrder = values.averageOrderValue - values.unitCost
  const breakEvenOrders = contributionPerOrder > 0 ? Math.ceil(values.monthlyFixedCosts / contributionPerOrder) : null
  const breakEvenRevenue = contributionPerOrder > 0 && values.averageOrderValue > 0
    ? round(values.monthlyFixedCosts / (contributionPerOrder / values.averageOrderValue))
    : null
  const monthly = {
    ...firstMonth,
    contributionPerOrder: round(contributionPerOrder),
    contributionMargin: firstMonth.revenue > 0 ? roundOne((contributionPerOrder / values.averageOrderValue) * 100) : 0,
    profitMargin: firstMonth.revenue > 0 ? roundOne((firstMonth.profitLoss / firstMonth.revenue) * 100) : 0,
    breakEvenOrders,
    breakEvenRevenue,
    recommendedCashBuffer: round(values.monthlyFixedCosts * 3),
  }

  return {
    inputs: values,
    initialInvestment,
    investment,
    monthly,
    scenarios,
    analysis: buildAnalysis(values, initialInvestment, scenarios, monthly, breakEvenOrders),
    methodology: 'Educational estimate in Indian rupees. Scenario assumptions are shown explicitly. ROI is the 12-month ending cash position divided by initial investment; payback uses monthly profit after operating expenses. Taxes, seasonality and unexpected expenses are not included.',
  }
}
