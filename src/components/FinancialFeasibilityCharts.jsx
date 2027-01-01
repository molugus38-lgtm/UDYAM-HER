import React, { useEffect, useMemo, useState } from 'react'
import { formatCompactINR, formatINR } from '../utils'

const WIDTH = 720
const HEIGHT = 250
const PADDING = { left: 64, right: 18, top: 22, bottom: 38 }
const PLOT_WIDTH = WIDTH - PADDING.left - PADDING.right
const PLOT_HEIGHT = HEIGHT - PADDING.top - PADDING.bottom

function axisMoney(value) {
  const number = Number(value) || 0
  return `${number < 0 ? '-' : ''}${formatCompactINR(Math.abs(number))}`
}

function cashAxisLabels(max, min, zeroY) {
  return [
    { value: 0, y: zeroY },
    { value: max, y: PADDING.top },
    { value: min, y: PADDING.top + PLOT_HEIGHT },
  ].filter((label, index, labels) => labels.findIndex((other) => other.value === label.value) === index)
}

function monthFromEvent(event, month, onActiveMonth) {
  onActiveMonth(month)
  if (event.type === 'keydown' && !['Enter', ' '].includes(event.key)) return
  if (event.type === 'keydown') event.preventDefault()
}

function CashPositionChart({ scenario, activeMonth, onActiveMonth }) {
  const chart = useMemo(() => {
    const values = scenario.months.map((month) => month.cumulativeCashPosition)
    const min = Math.min(0, ...values)
    const max = Math.max(0, ...values)
    const range = max - min || 1
    const points = scenario.months.map((month, index) => ({
      ...month,
      x: PADDING.left + (index / Math.max(1, scenario.months.length - 1)) * PLOT_WIDTH,
      y: PADDING.top + ((max - month.cumulativeCashPosition) / range) * PLOT_HEIGHT,
    }))
    return {
      min, max, points, zeroY: PADDING.top + (max / range) * PLOT_HEIGHT,
      line: points.map((point, index) => `${index === 0 ? 'M' : 'L'} ${point.x} ${point.y}`).join(' '),
    }
  }, [scenario])
  const axisLabels = cashAxisLabels(chart.max, chart.min, chart.zeroY)

  return <svg id="feasibility-cash-chart" viewBox={`0 0 ${WIDTH} ${HEIGHT}`} className="h-auto w-full min-w-[520px]" role="img" aria-label={`${scenario.name} cumulative cash position chart`}>
    <title>{scenario.name} cumulative cash position after recovering the initial investment</title>
    <line x1={PADDING.left} x2={WIDTH - PADDING.right} y1={chart.zeroY} y2={chart.zeroY} stroke="#82737A" strokeDasharray="5 5" />
    {axisLabels.map((label) => <text key={`${label.value}-${label.y}`} x="4" y={label.y + 4} fill="#50434A" fontSize="10">{axisMoney(label.value)}</text>)}
    <path d={chart.line} fill="none" stroke="#521B41" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    {chart.points.map((point) => <g
      key={point.month}
      data-chart-point={point.month}
      role="button"
      tabIndex={0}
      aria-label={`${point.label}: cash position ${formatINR(point.cumulativeCashPosition)}`}
      onMouseEnter={(event) => monthFromEvent(event, point.month, onActiveMonth)}
      onFocus={(event) => monthFromEvent(event, point.month, onActiveMonth)}
      onClick={(event) => monthFromEvent(event, point.month, onActiveMonth)}
      onKeyDown={(event) => monthFromEvent(event, point.month, onActiveMonth)}
      className="cursor-pointer outline-none"
    >
      <circle cx={point.x} cy={point.y} r={activeMonth === point.month ? 7 : 4} fill={point.cumulativeCashPosition >= 0 ? '#9F4031' : '#521B41'} stroke={activeMonth === point.month ? '#FAF5F0' : 'none'} strokeWidth="2"><title>{point.label}: {formatINR(point.cumulativeCashPosition)}</title></circle>
    </g>)}
    {scenario.months.map((month, index) => <text key={`label-${month.month}`} x={PADDING.left + (index / Math.max(1, scenario.months.length - 1)) * PLOT_WIDTH} y={HEIGHT - 8} textAnchor={index === 0 ? 'start' : index === scenario.months.length - 1 ? 'end' : 'middle'} fill="#50434A" fontSize="10">M{month.month}</text>)}
  </svg>
}

function RevenueExpenseChart({ scenario, activeMonth, onActiveMonth }) {
  const chart = useMemo(() => {
    const max = Math.max(1, ...scenario.months.flatMap((month) => [month.revenue, month.totalExpenses]))
    const groupWidth = PLOT_WIDTH / scenario.months.length
    const barWidth = Math.min(18, groupWidth * 0.3)
    return {
      max,
      groups: scenario.months.map((month, index) => {
        const center = PADDING.left + groupWidth * index + groupWidth / 2
        return {
          ...month,
          center,
          revenueX: center - barWidth - 2,
          expenseX: center + 2,
          revenueY: PADDING.top + (1 - month.revenue / max) * PLOT_HEIGHT,
          expenseY: PADDING.top + (1 - month.totalExpenses / max) * PLOT_HEIGHT,
          barWidth,
          revenueHeight: (month.revenue / max) * PLOT_HEIGHT,
          expenseHeight: (month.totalExpenses / max) * PLOT_HEIGHT,
        }
      }),
    }
  }, [scenario])

  return <svg id="feasibility-revenue-chart" viewBox={`0 0 ${WIDTH} ${HEIGHT}`} className="h-auto w-full min-w-[520px]" role="img" aria-label={`${scenario.name} monthly revenue and expenses chart`}>
    <title>{scenario.name} monthly revenue compared with total expenses</title>
    <line x1={PADDING.left} x2={WIDTH - PADDING.right} y1={PADDING.top + PLOT_HEIGHT} y2={PADDING.top + PLOT_HEIGHT} stroke="#D4C2CA" />
    <text x="4" y={PADDING.top + 4} fill="#50434A" fontSize="10">{axisMoney(chart.max)}</text>
    <text x="4" y={PADDING.top + PLOT_HEIGHT + 4} fill="#50434A" fontSize="10">{axisMoney(0)}</text>
    {chart.groups.map((month) => <g
      key={month.month}
      data-chart-bar={month.month}
      role="button"
      tabIndex={0}
      aria-label={`${month.label}: revenue ${formatINR(month.revenue)}, expenses ${formatINR(month.totalExpenses)}`}
      onMouseEnter={(event) => monthFromEvent(event, month.month, onActiveMonth)}
      onFocus={(event) => monthFromEvent(event, month.month, onActiveMonth)}
      onClick={(event) => monthFromEvent(event, month.month, onActiveMonth)}
      onKeyDown={(event) => monthFromEvent(event, month.month, onActiveMonth)}
      className="cursor-pointer outline-none"
    >
      <rect x={month.revenueX} y={month.revenueY} width={month.barWidth} height={month.revenueHeight} rx="3" fill="#521B41"><title>{month.label} revenue: {formatINR(month.revenue)}</title></rect>
      <rect x={month.expenseX} y={month.expenseY} width={month.barWidth} height={month.expenseHeight} rx="3" fill="#E87A68"><title>{month.label} expenses: {formatINR(month.totalExpenses)}</title></rect>
      {activeMonth === month.month && <rect x={month.center - month.barWidth - 5} y={PADDING.top} width={month.barWidth * 2 + 10} height={PLOT_HEIGHT} fill="none" stroke="#9F4031" strokeWidth="1" strokeDasharray="3 3" />}
    </g>)}
    {scenario.months.map((month, index) => <text key={`label-${month.month}`} x={chart.groups[index].center} y={HEIGHT - 8} textAnchor="middle" fill="#50434A" fontSize="10">M{month.month}</text>)}
  </svg>
}

export default function FinancialFeasibilityCharts({ scenario }) {
  const [activeMonth, setActiveMonth] = useState(1)
  useEffect(() => setActiveMonth(1), [scenario.id])
  const month = scenario.months.find((item) => item.month === activeMonth) || scenario.months[0]

  return <div>
    <div className="grid grid-cols-1 gap-gutter-md">
      <section className="rounded-lg border border-light-outline-variant bg-light-surface-container-low p-gutter-md" aria-labelledby="cash-chart-heading">
        <div className="mb-2 flex items-start justify-between gap-gutter-sm"><div><h3 id="cash-chart-heading" className="font-body text-title-md text-light-on-surface">Cumulative cash position</h3><p className="mt-1 font-body text-label-sm text-light-on-surface-variant">After the initial investment · hover or select a month</p></div><span className="rounded-full bg-light-primary-container px-2 py-1 font-body text-label-sm text-light-primary">{scenario.name}</span></div>
        <div className="overflow-x-auto"><CashPositionChart scenario={scenario} activeMonth={activeMonth} onActiveMonth={setActiveMonth} /></div>
      </section>
      <section className="rounded-lg border border-light-outline-variant bg-light-surface-container-low p-gutter-md" aria-labelledby="revenue-chart-heading">
        <div className="mb-2 flex items-start justify-between gap-gutter-sm"><div><h3 id="revenue-chart-heading" className="font-body text-title-md text-light-on-surface">Revenue vs. expenses</h3><p className="mt-1 font-body text-label-sm text-light-on-surface-variant">Monthly profit/loss is the difference between these bars</p></div><div className="flex shrink-0 gap-2 font-body text-label-sm text-light-on-surface-variant"><span className="flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-light-primary" />Revenue</span><span className="flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-[#E87A68]" />Expenses</span></div></div>
        <div className="overflow-x-auto"><RevenueExpenseChart scenario={scenario} activeMonth={activeMonth} onActiveMonth={setActiveMonth} /></div>
      </section>
    </div>
    <div id="feasibility-chart-detail" className="mt-gutter-md grid grid-cols-2 gap-gutter-md rounded-md bg-light-primary-container p-gutter-md sm:grid-cols-4" aria-live="polite">
      <ChartDetail label={month.label} value={formatINR(month.cumulativeCashPosition)} />
      <ChartDetail label="Revenue" value={formatINR(month.revenue)} />
      <ChartDetail label="Total expenses" value={formatINR(month.totalExpenses)} />
      <ChartDetail label="Profit / loss" value={formatINR(month.profitLoss)} />
    </div>
  </div>
}

function ChartDetail({ label, value }) {
  return <div><p className="font-body text-label-sm text-light-on-surface-variant">{label}</p><p className="mt-1 font-mono text-mono-md tabular-nums text-light-primary">{value}</p></div>
}
