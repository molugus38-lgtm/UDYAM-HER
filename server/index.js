import 'dotenv/config'
import { createServer } from 'node:http'
import { createApp } from './app.js'
import { createDatabase } from './db.js'

const port = Number(process.env.PORT || 8000)
const db = createDatabase()
const app = createApp({ db })
const server = createServer(app)

server.listen(port, '0.0.0.0', () => {
  console.log(`UDYAM HER API listening on http://0.0.0.0:${port}`)
})

function shutdown() {
  server.close(() => {
    db.close()
    process.exit(0)
  })
}

process.on('SIGTERM', shutdown)
process.on('SIGINT', shutdown)
