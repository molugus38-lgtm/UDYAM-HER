import { createApp } from '../server/app.js'
import { createDatabase } from '../server/db.js'

let app

function getApp() {
  if (!app) {
    // Vercel functions have a read-only project filesystem and an ephemeral
    // /tmp directory. Persistent Node hosts can override DATABASE_PATH.
    const databasePath = process.env.DATABASE_PATH || '/tmp/udyam-her-vercel.db'
    const db = createDatabase(databasePath)
    app = createApp({
      db,
      staticDir: null,
      production: process.env.NODE_ENV === 'production',
    })
  }
  return app
}

// Vercel routes every /api depth to this function. Express receives the
// original request URL, so its existing /api routes continue to work.
export default function handler(req, res) {
  return getApp()(req, res)
}
