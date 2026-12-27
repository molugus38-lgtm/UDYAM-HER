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
