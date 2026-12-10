import crypto from 'node:crypto'
import { query } from '../db/pool.js'
import { env } from '../config/env.js'

// Completely separate from the admin session system (different table + cookie),
// so a customer session can never satisfy admin auth and vice-versa.
export const COOKIE_NAME = 'lh_customer_session'

// Raw token goes to the cookie; only its salted SHA-256 hash is stored in DB.
function hashToken(token) {
  return crypto.createHash('sha256').update(token + env.SESSION_SECRET).digest('hex')
}

export async function createCustomerSession(customerId, { rememberDays } = {}) {
  const token = crypto.randomBytes(32).toString('hex')
  const id = hashToken(token)
  const days = rememberDays || env.SESSION_TTL_DAYS
  const expires = new Date(Date.now() + days * 24 * 60 * 60 * 1000)
  await query(
    'INSERT INTO customer_sessions (id, customer_id, expires_at) VALUES ($1, $2, $3)',
    [id, customerId, expires]
  )
  return { token, expires }
}

export async function getCustomerSession(token) {
  if (!token) return null
  const id = hashToken(token)
  const { rows } = await query(
    `SELECT s.id, s.expires_at, c.id AS customer_id, c.email, c.name, c.phone
       FROM customer_sessions s JOIN customers c ON c.id = s.customer_id
      WHERE s.id = $1`,
    [id]
  )
  const row = rows[0]
  if (!row) return null
  if (new Date(row.expires_at) < new Date()) {
    await query('DELETE FROM customer_sessions WHERE id = $1', [id])
    return null
  }
  return { customerId: row.customer_id, email: row.email, name: row.name, phone: row.phone, sessionId: id }
}

export async function destroyCustomerSession(token) {
  if (!token) return
  await query('DELETE FROM customer_sessions WHERE id = $1', [hashToken(token)])
}

// Invalidate every session for a customer except an optional one to keep (current session).
export async function destroyOtherCustomerSessions(customerId, keepToken) {
  const keepId = keepToken ? hashToken(keepToken) : null
  if (keepId) {
    await query('DELETE FROM customer_sessions WHERE customer_id = $1 AND id <> $2', [customerId, keepId])
  } else {
    await query('DELETE FROM customer_sessions WHERE customer_id = $1', [customerId])
  }
}

export function cookieOptions(expires) {
  return {
    httpOnly: true,
    secure: env.COOKIE_SECURE,
    sameSite: env.COOKIE_SECURE ? 'none' : 'lax',
    expires,
    path: '/',
  }
}
