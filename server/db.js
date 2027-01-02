import Database from 'better-sqlite3'
import { mkdirSync } from 'node:fs'
import { dirname, resolve } from 'node:path'

export function createDatabase(filename = process.env.DATABASE_PATH || resolve('data/udyam.db')) {
  if (filename !== ':memory:') mkdirSync(dirname(resolve(filename)), { recursive: true })
  const db = new Database(filename)
  db.pragma('foreign_keys = ON')
  if (filename !== ':memory:') db.pragma('journal_mode = WAL')
  db.pragma('busy_timeout = 5000')
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL COLLATE NOCASE UNIQUE,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'founder',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS sessions (
      id TEXT PRIMARY KEY,
      token_hash TEXT NOT NULL UNIQUE,
      user_id TEXT REFERENCES users(id) ON DELETE CASCADE,
      expires_at INTEGER NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS ideas (
      id TEXT PRIMARY KEY,
      user_id TEXT REFERENCES users(id) ON DELETE CASCADE,
      session_id TEXT NOT NULL,
      name TEXT NOT NULL,
      tagline TEXT NOT NULL DEFAULT '',
      category TEXT NOT NULL,
      city TEXT NOT NULL,
      description TEXT NOT NULL,
      target_customer TEXT NOT NULL,
      starting_capital INTEGER NOT NULL,
      monthly_fixed_costs INTEGER NOT NULL,
      average_order_value INTEGER NOT NULL,
      unit_cost INTEGER NOT NULL,
      monthly_orders INTEGER NOT NULL,
      report_json TEXT NOT NULL,
      checklist_json TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS newsletter_subscribers (
      id TEXT PRIMARY KEY,
      email TEXT NOT NULL COLLATE NOCASE UNIQUE,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS launch_plans (
      id TEXT PRIMARY KEY,
      user_id TEXT REFERENCES users(id) ON DELETE CASCADE,
      session_id TEXT NOT NULL,
      plan_json TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE INDEX IF NOT EXISTS idx_sessions_user ON sessions(user_id);
    CREATE INDEX IF NOT EXISTS idx_sessions_expiry ON sessions(expires_at);
    CREATE INDEX IF NOT EXISTS idx_ideas_user ON ideas(user_id);
    CREATE INDEX IF NOT EXISTS idx_ideas_session ON ideas(session_id);
    CREATE UNIQUE INDEX IF NOT EXISTS idx_launch_plans_user ON launch_plans(user_id) WHERE user_id IS NOT NULL;
    CREATE UNIQUE INDEX IF NOT EXISTS idx_launch_plans_guest_session ON launch_plans(session_id) WHERE user_id IS NULL;
  `)
  // Keep existing databases compatible when adding role-based access.
  const userColumns = db.pragma('table_info(users)')
  if (!userColumns.some((column) => column.name === 'role')) {
    db.exec("ALTER TABLE users ADD COLUMN role TEXT NOT NULL DEFAULT 'founder'")
  }
  return db
}

export function workspaceLaunchPlan(db, req) {
  if (req.user) {
    return db.prepare('SELECT * FROM launch_plans WHERE user_id = ?').get(req.user.id) || null
  }
  return db.prepare('SELECT * FROM launch_plans WHERE session_id = ? AND user_id IS NULL').get(req.session.id) || null
}

// Keep a guest plan when it can become the account's first plan. If the
// account already has a plan, leave the guest plan intact for the next guest
// session rather than silently overwriting either workspace.
export function claimGuestLaunchPlan(db, sessionId, userId) {
  const accountPlan = db.prepare('SELECT id FROM launch_plans WHERE user_id = ?').get(userId)
  if (accountPlan) return
  db.prepare('UPDATE launch_plans SET user_id = ? WHERE session_id = ? AND user_id IS NULL').run(userId, sessionId)
}

export function serializeIdea(row) {
  if (!row) return null
  return {
    id: row.id,
    isSample: false,
    name: row.name,
    tagline: row.tagline,
    category: row.category,
    city: row.city,
    description: row.description,
    targetCustomer: row.target_customer,
    startingCapital: row.starting_capital,
    monthlyFixedCosts: row.monthly_fixed_costs,
    averageOrderValue: row.average_order_value,
    unitCost: row.unit_cost,
    monthlyOrders: row.monthly_orders,
    report: JSON.parse(row.report_json),
    checklist: JSON.parse(row.checklist_json),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }
}
