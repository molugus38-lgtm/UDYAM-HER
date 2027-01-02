import { z } from 'zod'
import { CATEGORIES } from './data.js'

const money = (min = 0, max = 100000000) => z.coerce.number().int().min(min).max(max)
const text = (min, max) => z.string().trim().min(min).max(max)

export const validationInputSchema = z.object({
  name: text(2, 80),
  tagline: z.string().trim().max(140).optional().default(''),
  category: z.string().refine((value) => Object.hasOwn(CATEGORIES, value), { message: 'Choose a supported category' }),
  city: text(2, 80),
  description: text(20, 1200),
  targetCustomer: text(2, 180),
  startingCapital: money(1000, 10000000),
  monthlyFixedCosts: money(0, 5000000),
  averageOrderValue: money(1, 10000000),
  unitCost: money(0, 10000000),
  monthlyOrders: z.coerce.number().int().min(1).max(1000000),
})

export const financialSchema = z.object({
  startingCapital: money(0, 100000000),
  monthlyFixedCosts: money(0, 10000000),
  profitPerOrder: z.coerce.number().int().min(-1000000).max(10000000),
  monthlyOrders: z.coerce.number().int().min(0).max(10000000),
})

export const projectionSchema = z.object({
  startingCapital: money(0, 100000000),
  monthlyFixedCosts: money(0, 10000000),
  averageOrderValue: money(1, 10000000),
  unitCost: money(0, 10000000),
  monthlyOrders: z.coerce.number().int().min(0).max(10000000),
  monthlyGrowth: z.coerce.number().min(-50).max(100).default(5),
  monthlyCostInflation: z.coerce.number().min(0).max(30).default(3),
  projectionMonths: z.coerce.number().int().min(6).max(24).default(12),
})

export const feasibilitySchema = z.object({
  name: text(2, 80).optional().default('My business idea'),
  category: z.string().refine((value) => Object.hasOwn(CATEGORIES, value), { message: 'Choose a supported category' }).optional().default('Other'),
  city: text(2, 80).optional().default('Pune'),
  targetCustomer: z.string().trim().max(180).optional().default(''),
  equipmentCost: money(0, 10000000).optional().default(0),
  inventoryCost: money(0, 10000000).optional().default(0),
  licenseCost: money(0, 10000000).optional().default(0),
  marketingCost: money(0, 10000000).optional().default(0),
  workingCapitalReserve: money(0, 100000000),
  monthlyFixedCosts: money(0, 10000000),
  averageOrderValue: money(1, 10000000),
  unitCost: money(0, 10000000),
  monthlyOrders: z.coerce.number().int().min(0).max(1000000),
  // AI narrative is requested explicitly so ordinary edits do not incur
  // provider calls. Financial inputs and arithmetic remain deterministic.
  generateGuidance: z.boolean().optional().default(false),
}).superRefine((data, context) => {
  const initialInvestment = data.equipmentCost + data.inventoryCost + data.licenseCost + data.marketingCost + data.workingCapitalReserve
  if (initialInvestment < 1000) {
    context.addIssue({
      code: 'custom',
      path: ['workingCapitalReserve'],
      message: 'The estimated initial investment must be at least ₹1,000.',
    })
  }
})

export const registerSchema = z.object({
  name: text(2, 80),
  email: z.string().trim().toLowerCase().email('Enter a valid email address').max(254),
  password: z.string().min(8, 'Use at least 8 characters').max(72),
})

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email('Enter a valid email address').max(254),
  password: z.string().min(1).max(72),
  remember: z.boolean().optional().default(true),
})

export const newsletterSchema = z.object({
  email: z.string().trim().toLowerCase().email('Enter a valid email address').max(254),
})

export const checklistSchema = z.object({
  checklist: z.array(z.object({
    id: z.string().min(1).max(80),
    completed: z.boolean(),
  })).max(30),
})

const planItem = (maxTitle = 200) => z.object({
  id: z.string().trim().min(1).max(80),
  title: z.string().trim().min(1).max(maxTitle),
  completed: z.boolean(),
})

export const launchPlanSchema = z.object({
  title: z.string().trim().min(1).max(120),
  tasks: z.array(planItem()).max(100),
  milestones: z.array(planItem().extend({
    date: z.string().trim().max(10).refine((value) => value === '' || /^\d{4}-\d{2}-\d{2}$/.test(value), { message: 'Use a valid date or leave it blank' }).optional().default(''),
  })).max(50),
})

const chatText = (max) => z.string().trim().max(max).optional().default('')
const chatMoney = (max = 100000000) => z.coerce.number().int().min(0).max(max).optional()
const chatPillar = () => z.coerce.number().min(0).max(100).optional().default(0)

export const validationChatSchema = z.object({
  question: z.string().trim().min(1).max(500),
  language: z.enum(['en', 'hi', 'te', 'ta']).optional().default('en'),
  context: z.object({
    name: chatText(80),
    tagline: chatText(140),
    description: chatText(1200),
    targetCustomer: chatText(180),
    category: chatText(80),
    city: chatText(80),
    score: chatPillar(),
    demand: chatPillar(),
    margin: chatPillar(),
    competition: z.coerce.number().min(0).max(100).optional(),
    readiness: z.coerce.number().min(0).max(100).optional(),
    demandLabel: chatText(80),
    verdict: chatText(80),
    capital: chatText(80),
    breakeven: chatText(80),
    recommendation: chatText(1000),
    compliance: z.array(z.string().trim().max(200)).max(10).optional().default([]),
    checklist: z.array(z.object({
      id: z.string().trim().min(1).max(80),
      label: z.string().trim().min(1).max(200),
      completed: z.boolean(),
    })).max(30).optional().default([]),
    // Raw inputs are validated here. The chat backend recalculates all derived
    // financial values with the canonical feasibility engine.
    startingCapital: chatMoney(),
    workingCapitalReserve: chatMoney(),
    monthlyFixedCosts: chatMoney(10000000),
    averageOrderValue: z.coerce.number().int().min(1).max(10000000).optional(),
    unitCost: chatMoney(10000000),
    monthlyOrders: z.coerce.number().int().min(0).max(1000000).optional(),
    equipmentCost: chatMoney(10000000),
    inventoryCost: chatMoney(10000000),
    licenseCost: chatMoney(10000000),
    marketingCost: chatMoney(10000000),
  }).optional().default({}),
  history: z.array(z.object({
    role: z.enum(['user', 'assistant']),
    text: z.string().trim().min(1).max(1200),
  })).max(10).optional().default([]),
})

export function parseBody(schema, body) {
  const result = schema.safeParse(body)
  if (result.success) return { data: result.data }
  return {
    error: {
      message: 'Please check the submitted details.',
      fields: result.error.issues.map((issue) => ({
        path: issue.path.join('.'),
        message: issue.message,
      })),
    },
  }
}
