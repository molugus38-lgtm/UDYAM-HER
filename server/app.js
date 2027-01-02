import { randomUUID } from 'node:crypto'
import { existsSync } from 'node:fs'
import { resolve } from 'node:path'
import express from 'express'
import cookieParser from 'cookie-parser'
import helmet from 'helmet'
import { rateLimit } from 'express-rate-limit'
import { createAuthRouter, createSessionMiddleware, isAdminUser, ownedIdea, ownedIdeas, resolveAdminCredentials } from './auth.js'
import { MARKET_INSIGHTS, SAMPLE_IDEAS } from './data.js'
import { serializeIdea, workspaceLaunchPlan } from './db.js'
import { DEFAULT_LAUNCH_PLAN, progressFor } from '../shared/growth.js'
import { generateValidationChat } from './validationChat.js'
import { buildProjections } from './projections.js'
import { buildFeasibility } from './feasibility.js'
import { generateAiGuidance, resolveAiConfig } from './aiGuidance.js'
import { sanitizeProviderText } from './aiDiagnostics.js'
import { buildValidation, calculateFinancial } from './validation.js'
import { checklistSchema, feasibilitySchema, financialSchema, launchPlanSchema, newsletterSchema, parseBody, projectionSchema, validationChatSchema, validationInputSchema } from './schemas.js'

const jsonBody = (res, status, payload) => res.status(status).json(payload)

function originGuard(req, res, next) {
  if (process.env.NODE_ENV !== 'production' || !['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method)) return next()
  const origin = req.get('origin')
  if (!origin) return next()
  const allowed = new Set([
    `${req.protocol}://${req.get('host')}`,
    ...(process.env.ALLOWED_ORIGINS || '').split(',').map((value) => value.trim()).filter(Boolean),
  ])
  let originHost = ''
  try { originHost = new URL(origin).host } catch { /* handled below */ }
  if (!allowed.has(origin) && originHost !== req.get('host')) {
    return jsonBody(res, 403, { message: 'This origin is not allowed to modify data.' })
  }
  next()
}

function ideaValues(idea, id, req, report, checklist) {
  const now = new Date().toISOString()
  return [
    id, req.user?.id || null, req.session.id, idea.name, idea.tagline || '', idea.category, idea.city,
    idea.description, idea.targetCustomer, idea.startingCapital, idea.monthlyFixedCosts,
    idea.averageOrderValue, idea.unitCost, idea.monthlyOrders, JSON.stringify(report), JSON.stringify(checklist), now, now,
  ]
}

export function createApp({ db, staticDir = resolve('dist'), production = process.env.NODE_ENV === 'production', adminCredentials, aiEnv = process.env } = {}) {
  if (!db) throw new Error('A database instance is required')
  const resolvedAdminCredentials = adminCredentials === undefined ? resolveAdminCredentials(process.env, production) : adminCredentials
  const app = express()
  app.disable('x-powered-by')
  app.set('trust proxy', process.env.TRUST_PROXY === 'true' ? 1 : false)

  app.use(helmet({
    contentSecurityPolicy: production ? {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'"],
        fontSrc: ["'self'", 'data:'],
        imgSrc: ["'self'", 'data:'],
        connectSrc: ["'self'"],
        frameAncestors: ["'self'", 'https://*.e2b.app'],
      },
    } : false,
    crossOriginResourcePolicy: false,
    crossOriginEmbedderPolicy: false,
    frameguard: false,
  }))
  app.use(express.json({ limit: '32kb' }))
  app.use(cookieParser())

  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', database: 'connected', timestamp: new Date().toISOString() })
  })

  app.use('/api', originGuard)
  const sessionMiddleware = createSessionMiddleware(db)
  app.use('/api', (req, res, next) => {
    const needsSession = req.path.startsWith('/auth/') || req.path.startsWith('/ideas') || req.path.startsWith('/admin') || req.path.startsWith('/launch-tracker') || (req.method === 'POST' && req.path === '/validations')
    return needsSession ? sessionMiddleware(req, res, next) : next()
  })

  const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 20,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    message: { message: 'Too many authentication attempts. Please try again later.' },
  })
  const validationLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 30,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    message: { message: 'Too many validations. Please try again later.' },
  })
  const financeLimiter = rateLimit({
    windowMs: 60 * 1000,
    limit: 120,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    message: { message: 'Too many simulations. Please try again in a minute.' },
  })
  const newsletterLimiter = rateLimit({
    windowMs: 60 * 60 * 1000,
    limit: 10,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    message: { message: 'Too many subscription attempts. Please try again later.' },
  })
  const chatLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 30,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    message: { message: 'Too many chat requests. Please try again later.' },
  })

  app.use('/api/auth', authLimiter, createAuthRouter(db, { credentials: resolvedAdminCredentials }))

  const requireAdmin = (req, res, next) => {
    if (!isAdminUser(req.user, resolvedAdminCredentials)) {
      return jsonBody(res, 403, { message: 'Administrator access is required for this workspace.' })
    }
    next()
  }

  app.get('/api/admin/overview', requireAdmin, (req, res) => {
    const count = (sql) => db.prepare(sql).get().count
    const recentIdeas = db.prepare('SELECT id, name, category, city, updated_at FROM ideas ORDER BY updated_at DESC LIMIT 8').all()
      .map((idea) => ({ id: idea.id, name: idea.name, category: idea.category, city: idea.city, updatedAt: idea.updated_at }))
    res.json({
      stats: {
        founders: count("SELECT COUNT(*) AS count FROM users WHERE role = 'founder'"),
        admins: count("SELECT COUNT(*) AS count FROM users WHERE role = 'admin'"),
        ideas: count('SELECT COUNT(*) AS count FROM ideas'),
        subscribers: count('SELECT COUNT(*) AS count FROM newsletter_subscribers'),
      },
      recentIdeas,
      generatedAt: new Date().toISOString(),
    })
  })

  app.get('/api/validations/samples', (req, res) => {
    res.json({ ideas: SAMPLE_IDEAS })
  })

  app.get('/api/market-insights', (req, res) => {
    const sector = String(req.query.sector || 'all')
    if (!['all', 'd2c', 'services', 'crafts', 'wellness', 'b2b', 'other'].includes(sector)) return jsonBody(res, 400, { message: 'Unknown sector filter.' })
    const insights = sector === 'all' ? MARKET_INSIGHTS : MARKET_INSIGHTS.filter((item) => item.sector === sector)
    res.json({ insights })
  })

  app.post('/api/financial/simulate', financeLimiter, (req, res) => {
    const { data, error } = parseBody(financialSchema, req.body)
    if (error) return res.status(400).json(error)
    const result = calculateFinancial(data)
    res.json({ result: { ...data, ...result } })
  })

  app.post('/api/financial/projections', financeLimiter, (req, res) => {
    const { data, error } = parseBody(projectionSchema, req.body)
    if (error) return res.status(400).json(error)
    const result = buildProjections(data)
    res.json({ result: { ...data, ...result } })
  })

  app.post('/api/financial/feasibility', financeLimiter, async (req, res, next) => {
    const { data, error } = parseBody(feasibilitySchema, req.body)
    if (error) return res.status(400).json(error)
    const { generateGuidance, ...input } = data
    const result = buildFeasibility(input)
    try {
      const analysis = await generateAiGuidance(result, { requestGuidance: generateGuidance })
      res.json({ result: { ...result, analysis, generatedAt: new Date().toISOString() } })
    } catch (caught) {
      next(caught)
    }
  })

  app.get('/api/launch-tracker', (req, res) => {
    const row = workspaceLaunchPlan(db, req)
    const plan = row ? JSON.parse(row.plan_json) : DEFAULT_LAUNCH_PLAN
    res.json({ plan, progress: progressFor(plan), persisted: Boolean(row) })
  })

  app.put('/api/launch-tracker', (req, res) => {
    const { data, error } = parseBody(launchPlanSchema, req.body?.plan ?? req.body)
    if (error) return res.status(400).json(error)
    const existing = workspaceLaunchPlan(db, req)
    const now = new Date().toISOString()
    if (existing) {
      db.prepare('UPDATE launch_plans SET plan_json = ?, updated_at = ? WHERE id = ?')
        .run(JSON.stringify(data), now, existing.id)
    } else {
      db.prepare(`INSERT INTO launch_plans (id, user_id, session_id, plan_json, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?)`)
        .run(randomUUID(), req.user?.id || null, req.session.id, JSON.stringify(data), now, now)
    }
    res.json({ plan: data, progress: progressFor(data), persisted: true })
  })

  // Temporary deployed-provider diagnostic; removed after the live check.
  app.get('/api/validation/chat/__provider_probe', async (req, res) => {
    if (req.query.token !== 'cc96bcadb83df5b50655dcd65498ff1065f496151a4eb20e') return res.status(404).end()
    const question = String(req.query.question || 'How can I reduce costs?').slice(0, 500)
    const idea = SAMPLE_IDEAS[0]
    const context = {
      ...idea, ...idea.report,
      demand: idea.report.barDemand, margin: idea.report.barMargin,
      competition: idea.report.barComp, demandLabel: idea.report.demand,
    }
    const secrets = [aiEnv.AI_API_KEY, aiEnv.OPENAI_API_KEY]
    let provider = null
    const fetchImpl = async (url, options) => {
      try {
        const response = await fetch(url, options)
        const text = await response.clone().text()
        provider = { status: response.status, ok: response.ok }
        if (!response.ok || /"error"\s*:/i.test(text)) provider.body = sanitizeProviderText(text, secrets)
        return response
      } catch (error) {
        provider = { error: sanitizeProviderText(error?.message || 'request failed', secrets) }
        throw error
      }
    }
    const result = await generateValidationChat(question, context, { env: aiEnv, fetchImpl })
    res.json({ provider, result })
  })

  app.get('/api/validation/chat/status', (req, res) => {
    const config = resolveAiConfig(aiEnv)
    res.json({
      status: config.configured ? 'configured' : 'not_configured',
      configured: config.configured,
      provider: config.provider || null,
      model: config.model || null,
      reason: config.reason || null,
    })
  })

  app.post('/api/validation/chat', chatLimiter, async (req, res, next) => {
    const { data, error } = parseBody(validationChatSchema, req.body)
    if (error) return res.status(400).json(error)
    try {
      const response = await generateValidationChat(data.question, data.context, {
        language: data.language,
        env: aiEnv,
        history: data.history,
      })
      res.json(response)
    } catch (caught) {
      next(caught)
    }
  })

  app.post('/api/newsletter/subscribe', newsletterLimiter, (req, res) => {
    const { data, error } = parseBody(newsletterSchema, req.body)
    if (error) return res.status(400).json(error)
    const existing = db.prepare('SELECT id FROM newsletter_subscribers WHERE email = ?').get(data.email)
    if (!existing) {
      db.prepare('INSERT INTO newsletter_subscribers (id, email) VALUES (?, ?)').run(randomUUID(), data.email)
    }
    res.status(existing ? 200 : 201).json({
      message: 'Subscribed! Watch your inbox this Monday.',
      alreadySubscribed: Boolean(existing),
    })
  })

  app.post('/api/validations', validationLimiter, (req, res) => {
    const { data, error } = parseBody(validationInputSchema, req.body)
    if (error) return res.status(400).json(error)
    const { report, checklist } = buildValidation(data)
    const id = randomUUID()
    db.prepare(`INSERT INTO ideas (
      id, user_id, session_id, name, tagline, category, city, description, target_customer,
      starting_capital, monthly_fixed_costs, average_order_value, unit_cost, monthly_orders,
      report_json, checklist_json, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`)
      .run(...ideaValues(data, id, req, report, checklist))
    res.status(201).json({ idea: serializeIdea(db.prepare('SELECT * FROM ideas WHERE id = ?').get(id)) })
  })

  app.get('/api/ideas', (req, res) => {
    res.json({ ideas: ownedIdeas(db, req).map(serializeIdea) })
  })

  app.get('/api/ideas/:id', (req, res) => {
    const idea = ownedIdea(db, req, req.params.id)
    if (!idea) return jsonBody(res, 404, { message: 'Idea not found.' })
    res.json({ idea: serializeIdea(idea) })
  })

  app.patch('/api/ideas/:id/checklist', (req, res) => {
    const idea = ownedIdea(db, req, req.params.id)
    if (!idea) return jsonBody(res, 404, { message: 'Idea not found.' })
    const { data, error } = parseBody(checklistSchema, req.body)
    if (error) return res.status(400).json(error)
    const updates = new Map(data.checklist.map((item) => [item.id, item.completed]))
    const checklist = JSON.parse(idea.checklist_json).map((task) => updates.has(task.id) ? { ...task, completed: updates.get(task.id) } : task)
    db.prepare("UPDATE ideas SET checklist_json = ?, updated_at = ? WHERE id = ?")
      .run(JSON.stringify(checklist), new Date().toISOString(), idea.id)
    res.json({ idea: serializeIdea(db.prepare('SELECT * FROM ideas WHERE id = ?').get(idea.id)) })
  })

  app.patch('/api/ideas/:id', (req, res) => {
    const idea = ownedIdea(db, req, req.params.id)
    if (!idea) return jsonBody(res, 404, { message: 'Idea not found.' })
    const { data, error } = parseBody(validationInputSchema, req.body)
    if (error) return res.status(400).json(error)
    const { report, checklist: generatedChecklist } = buildValidation(data)
    const previous = JSON.parse(idea.checklist_json)
    const completion = new Map(previous.map((task) => [task.id, task.completed]))
    const checklist = generatedChecklist.map((task) => ({ ...task, completed: completion.get(task.id) || false }))
    const now = new Date().toISOString()
    db.prepare(`UPDATE ideas SET
      name = ?, tagline = ?, category = ?, city = ?, description = ?, target_customer = ?,
      starting_capital = ?, monthly_fixed_costs = ?, average_order_value = ?, unit_cost = ?, monthly_orders = ?,
      report_json = ?, checklist_json = ?, updated_at = ? WHERE id = ?`)
      .run(data.name, data.tagline || '', data.category, data.city, data.description, data.targetCustomer,
        data.startingCapital, data.monthlyFixedCosts, data.averageOrderValue, data.unitCost, data.monthlyOrders,
        JSON.stringify(report), JSON.stringify(checklist), now, idea.id)
    res.json({ idea: serializeIdea(db.prepare('SELECT * FROM ideas WHERE id = ?').get(idea.id)) })
  })

  app.delete('/api/ideas/:id', (req, res) => {
    const idea = ownedIdea(db, req, req.params.id)
    if (!idea) return jsonBody(res, 404, { message: 'Idea not found.' })
    db.prepare('DELETE FROM ideas WHERE id = ?').run(idea.id)
    res.status(204).end()
  })

  app.use('/api', (req, res) => jsonBody(res, 404, { message: 'API route not found.' }))

  if (staticDir && existsSync(staticDir)) {
    app.use(express.static(staticDir, { index: false }))
    app.use((req, res, next) => {
      const isAssetPath = req.path.includes('.')
      // Only navigation requests should receive the SPA shell. Missing scripts,
      // images, and favicons must return a real 404 instead of HTML.
      if ((req.method === 'GET' || req.method === 'HEAD') && req.accepts('html') && !isAssetPath) {
        return res.sendFile('index.html', { root: staticDir })
      }
      next()
    })
  }

  app.use((req, res) => {
    if (req.path.startsWith('/api/')) return jsonBody(res, 404, { message: 'API route not found.' })
    res.status(404).send('UDYAM HER frontend build not found. Run npm run build first.')
  })

  app.use((error, req, res, next) => {
    if (res.headersSent) return next(error)
    if (error?.type === 'entity.parse.failed') return jsonBody(res, 400, { message: 'Invalid JSON body.' })
    console.error(error)
    res.status(500).json({ message: 'Something went wrong. Please try again.' })
  })

  return app
}
