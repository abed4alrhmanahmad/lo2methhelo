import dotenv from 'dotenv'
import { fileURLToPath } from 'node:url'
import path from 'node:path'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
// backend/.env
dotenv.config({ path: path.resolve(__dirname, '../../.env') })

function required(name) {
  const v = process.env[name]
  if (!v || !v.trim()) {
    console.error(`[config] Missing required environment variable: ${name}`)
    process.exit(1)
  }
  return v.trim()
}

const SESSION_SECRET = required('SESSION_SECRET')
if (SESSION_SECRET.length < 32) {
  console.error('[config] SESSION_SECRET must be at least 32 characters.')
  process.exit(1)
}

export const env = {
  DATABASE_URL: required('DATABASE_URL'),
  PORT: Number(process.env.PORT || 4000),
  NODE_ENV: process.env.NODE_ENV || 'development',
  SESSION_SECRET,
  SESSION_TTL_DAYS: Number(process.env.SESSION_TTL_DAYS || 7),
  CORS_ORIGIN: (process.env.CORS_ORIGIN || 'http://localhost:5173')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean),
  PUBLIC_BASE_URL: process.env.PUBLIC_BASE_URL || '',
  COOKIE_SECURE: String(process.env.COOKIE_SECURE).toLowerCase() === 'true',
  isProd: (process.env.NODE_ENV || 'development') === 'production',
}
