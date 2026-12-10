import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import cookieParser from 'cookie-parser'
import path from 'node:path'
import fs from 'node:fs'
import { fileURLToPath } from 'node:url'
import { env } from './config/env.js'
import { pool } from './db/pool.js'
import authRoutes from './routes/auth.routes.js'
import publicRoutes from './routes/public.routes.js'
import adminRoutes, { UPLOAD_DIR } from './routes/admin.routes.js'
import customerRoutes from './routes/customer.routes.js'
import { notFound, errorHandler } from './middleware/error.js'
import { ok } from './utils/http.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

export function createApp() {
  const app = express()
  app.set('trust proxy', 1)

  // Security headers. crossOriginResourcePolicy relaxed so images load cross-origin in dev.
  app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }))
  app.use(cors({ origin: env.CORS_ORIGIN, credentials: true }))
  app.use(express.json({ limit: '1mb' }))
  app.use(cookieParser())

  // Static images (seed + user uploads) served at /images
  app.use('/images', express.static(UPLOAD_DIR, { maxAge: '7d', fallthrough: true }))

  // Health check (verifies DB connectivity)
  app.get('/api/health', async (req, res) => {
    try {
      await pool.query('SELECT 1')
      return ok(res, { status: 'ok', db: 'up', time: new Date().toISOString() })
    } catch {
      return res.status(503).json({ success: false, error: { message: 'database unavailable' } })
    }
  })

  app.use('/api/auth', authRoutes)
  app.use('/api/admin', adminRoutes)
  app.use('/api/customer', customerRoutes)
  app.use('/api', publicRoutes)

  // In production, serve the built Vite frontend from backend.
  const distDir = path.resolve(__dirname, '../../dist')
  if (env.isProd && fs.existsSync(distDir)) {
    app.use(express.static(distDir))
    app.get('*', (req, res, next) => {
      if (req.path.startsWith('/api') || req.path.startsWith('/images')) return next()
      res.sendFile(path.join(distDir, 'index.html'))
    })
  }

  app.use(notFound)
  app.use(errorHandler)
  return app
}
