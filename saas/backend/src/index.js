import express from 'express'
import cors from 'cors'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { config } from './config.js'
import { openDb } from './db.js'
import { migrate } from './migrate.js'
import { seed } from './seed.js'
import { registerApi } from './api.js'

async function main() {
  const db = openDb()
  migrate(db)
  await seed(db)

  const app = express()
  app.use(
    cors({
      origin: config.corsOrigin,
      credentials: true,
    }),
  )
  app.use(express.json({ limit: '200mb' }))
  app.use(express.text({ limit: '200mb' }))

  registerApi(app, { db })

  const frontendDistPath = fileURLToPath(new URL('../../frontend/dist/', import.meta.url))
  if (fs.existsSync(frontendDistPath)) {
    app.use(express.static(frontendDistPath))
    app.get(/^(?!\/api).*/, (req, res) => {
      res.sendFile(path.join(frontendDistPath, 'index.html'))
    })
  }

  app.listen(config.port, () => {
    process.stdout.write(`backend listening on http://localhost:${config.port}\n`)
  })
}

void main()
