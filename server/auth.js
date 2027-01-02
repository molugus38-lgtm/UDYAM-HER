import { createHash, randomBytes, randomUUID } from 'node:crypto'
import { Router } from 'express'
import bcrypt from 'bcryptjs'
import { loginSchema, parseBody, registerSchema } from './schemas.js'
import { claimGuestLaunchPlan } from './db.js'

export const SESSION_COOKIE = 'udyam_session'
export const DEMO_ADMIN_EMAIL = 'admin@udyamher.in'
export const DEMO_ADMIN_PASSWORD = 'Admin@123'
const SESSION_DAYS = 30
const SESSION_MS = SESSION_DAYS * 24 * 60 * 60 * 1000
const SHORT_SESSION_MS = 24 * 60 * 60 * 1000

const hashToken = (token) => createHash('sha256').update(token).digest('hex')
const newToken = () => randomBytes(32).toString('base64url')
const expiry = (duration = SESSION_MS) => Date.now() + duration

function secureCookie() {
  if (process.env.COOKIE_SECURE === 'true') return true
  if (process.env.COOKIE_SECURE === 'false') return false
  return process.env.NODE_ENV === 'production'
}

function setSessionCookie(res, token, maxAge = SESSION_MS) {
  res.cookie(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: secureCookie(),
    path: '/',
    maxAge,
  })
}

/**
 * Production administrators must be explicitly configured. Local development
 * has a documented demo account so the admin experience can be evaluated.
 */
export function resolveAdminCredentials(env = process.env, production = env.NODE_ENV === 'production') {
  const email = String(env.ADMIN_EMAIL || '').trim().toLowerCase()
  const password = String(env.ADMIN_PASSWORD || '')
  if (email && password) {
    return { email, password, name: String(env.ADMIN_NAME || '').trim() || 'Platform Administrator', demo: false }
  }
  if (production) return null
  return { email: DEMO_ADMIN_EMAIL, password: DEMO_ADMIN_PASSWORD, name: 'UDYAM HER Administrator', demo: true }
}

export function isAdminUser(user, credentials) {
  return Boolean(user && user.role === 'admin' && credentials && credentials.email === user.email)
}

function publicUser(user) {
  if (!user) return null
  return { id: user.id, name: user.name, email: user.email, role: user.role || 'founder', createdAt: user.created_at }
}

function ensureAdminUser(db, credentials) {
  if (!credentials) return
  const existing = db.prepare('SELECT * FROM users WHERE email = ?').get(credentials.email)
  if (existing) {
    // Never promote an existing founder account into an administrator by
    // configuring the same email. Configured admins can rotate their password.
    if (existing.role === 'admin' && !credentials.demo) {
      const passwordHash = bcrypt.hashSync(credentials.password, 12)
      db.prepare('UPDATE users SET password_hash = ?, name = ? WHERE id = ?')
        .run(passwordHash, credentials.name, existing.id)
    }
    return
  }
  const passwordHash = bcrypt.hashSync(credentials.password, 12)
  db.prepare('INSERT INTO users (id, name, email, password_hash, role, created_at) VALUES (?, ?, ?, ?, ?, ?)')
    .run(randomUUID(), credentials.name, credentials.email, passwordHash, 'admin', new Date().toISOString())
}

export function createSessionMiddleware(db) {
  return (req, res, next) => {
    const token = req.cookies?.[SESSION_COOKIE]
    let session = token ? db.prepare('SELECT * FROM sessions WHERE token_hash = ?').get(hashToken(token)) : null
    if (session && session.expires_at <= Date.now()) {
      db.prepare('DELETE FROM sessions WHERE id = ?').run(session.id)
      session = null
    }
    if (!session) {
      const id = randomUUID()
      const freshToken = newToken()
      db.prepare('INSERT INTO sessions (id, token_hash, user_id, expires_at) VALUES (?, ?, NULL, ?)')
        .run(id, hashToken(freshToken), expiry())
      session = { id, user_id: null }
      setSessionCookie(res, freshToken)
    }
    req.session = session
    req.user = session.user_id ? db.prepare('SELECT * FROM users WHERE id = ?').get(session.user_id) : null
    next()
  }
}

export function rotateSession(req, res, db, userId = null, remember = true) {
  const token = newToken()
  const duration = userId && remember === false ? SHORT_SESSION_MS : SESSION_MS
  db.prepare('UPDATE sessions SET token_hash = ?, user_id = ?, expires_at = ? WHERE id = ?')
    .run(hashToken(token), userId, expiry(duration), req.session.id)
  req.session = { ...req.session, user_id: userId }
  req.user = userId ? db.prepare('SELECT * FROM users WHERE id = ?').get(userId) : null
  setSessionCookie(res, token, duration)
}

export function createAuthRouter(db, { credentials = resolveAdminCredentials() } = {}) {
  const router = Router()
  ensureAdminUser(db, credentials)

  router.get('/config', (req, res) => {
    res.json({ adminDemo: Boolean(credentials?.demo) })
  })

  router.get('/me', (req, res) => {
    res.json({ user: publicUser(req.user) })
  })

  router.post('/register', async (req, res, next) => {
    try {
      const { data, error } = parseBody(registerSchema, req.body)
      if (error) return res.status(400).json(error)
      if (db.prepare('SELECT id FROM users WHERE email = ?').get(data.email)) {
        return res.status(409).json({ message: 'An account with this email already exists.' })
      }
      const passwordHash = await bcrypt.hash(data.password, 12)
      const user = { id: randomUUID(), name: data.name, email: data.email, role: 'founder', created_at: new Date().toISOString() }
      db.transaction(() => {
        db.prepare('INSERT INTO users (id, name, email, password_hash, role, created_at) VALUES (?, ?, ?, ?, ?, ?)')
          .run(user.id, user.name, user.email, passwordHash, 'founder', user.created_at)
        // A guest workspace belongs to the account after registration.
        db.prepare('UPDATE ideas SET user_id = ? WHERE session_id = ? AND user_id IS NULL').run(user.id, req.session.id)
        claimGuestLaunchPlan(db, req.session.id, user.id)
      })()
      rotateSession(req, res, db, user.id)
      res.status(201).json({ user: publicUser(user) })
    } catch (error) {
      next(error)
    }
  })

  router.post('/login', async (req, res, next) => {
    try {
      const { data, error } = parseBody(loginSchema, req.body)
      if (error) return res.status(400).json(error)
      const user = db.prepare('SELECT * FROM users WHERE email = ?').get(data.email)
      const valid = user ? await bcrypt.compare(data.password, user.password_hash) : false
      if (!valid) return res.status(401).json({ message: 'Email or password is incorrect.' })
      db.prepare('UPDATE ideas SET user_id = ? WHERE session_id = ? AND user_id IS NULL').run(user.id, req.session.id)
      claimGuestLaunchPlan(db, req.session.id, user.id)
      rotateSession(req, res, db, user.id, data.remember)
      res.json({ user: publicUser(user) })
    } catch (error) {
      next(error)
    }
  })

  router.post('/admin/login', async (req, res, next) => {
    try {
      const { data, error } = parseBody(loginSchema, req.body)
      if (error) return res.status(400).json(error)
      const user = db.prepare('SELECT * FROM users WHERE email = ?').get(data.email)
      const valid = user ? await bcrypt.compare(data.password, user.password_hash) : false
      if (!valid || !isAdminUser(user, credentials)) {
        return res.status(401).json({ message: 'Admin email or password is incorrect, or this account is not configured as an administrator.' })
      }
      db.prepare('UPDATE ideas SET user_id = ? WHERE session_id = ? AND user_id IS NULL').run(user.id, req.session.id)
      claimGuestLaunchPlan(db, req.session.id, user.id)
      rotateSession(req, res, db, user.id, data.remember)
      res.json({ user: publicUser(user) })
    } catch (error) {
      next(error)
    }
  })

  router.post('/logout', (req, res) => {
    rotateSession(req, res, db, null)
    res.json({ message: 'Logged out successfully.' })
  })

  return router
}

export function ownedIdea(db, req, id) {
  if (req.user) return db.prepare('SELECT * FROM ideas WHERE id = ? AND user_id = ?').get(id, req.user.id)
  return db.prepare('SELECT * FROM ideas WHERE id = ? AND session_id = ? AND user_id IS NULL').get(id, req.session.id)
}

export function ownedIdeas(db, req) {
  if (req.user) return db.prepare('SELECT * FROM ideas WHERE user_id = ? ORDER BY updated_at DESC').all(req.user.id)
  return db.prepare('SELECT * FROM ideas WHERE session_id = ? AND user_id IS NULL ORDER BY updated_at DESC').all(req.session.id)
}
