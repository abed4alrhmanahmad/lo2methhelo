import crypto from 'node:crypto'
import { query } from '../db/pool.js'
import { env } from '../config/env.js'

export const COOKIE_NAME = 'lh_admin_session'

// The raw token goes to the client cookie; only its SHA-256 hash is stored in DB,
// so a database leak does not expose usable session tokens.
function hashToken(token) {
  return crypto.createHash('sha256').update(token + env.SESSION_SECRET).digest('hex')
}

export async function createSession(adminUserId) {
  const token = crypto.randomBytes(32).toString('hex')
  const id = hashToken(token)
  const expires = new Date(Date.now() + env.SESSION_TTL_DAYS * 24 * 60 * 60 * 1000)
  await query(
    'INSERT INTO sessions (id, admin_user_id, expires_at) VALUES ($1, $2, $3)',
    [id, adminUserId, expires]
  )
  return { token, expires }
}

export async function getSession(token) {
  if (!token) return null
  const id = hashToken(token)
  const { rows } = await query(
    `SELECT s.id, s.expires_at, a.id AS admin_id, a.email, a.name
       FROM sessions s JOIN admin_users a ON a.id = s.admin_user_id
      WHERE s.id = $1`,
    [id]
  )
  const row = rows[0]
  if (!row) return null
  if (new Date(row.expires_at) < new Date()) {
    await query('DELETE FROM sessions WHERE id = $1', [id])
    return null
  }
  return { adminId: row.admin_id, email: row.email, name: row.name }
}

export async function destroySession(token) {
  if (!token) return
  await query('DELETE FROM sessions WHERE id = $1', [hashToken(token)])
}

// Invalidate every session for an admin EXCEPT the current one (keepToken),
// e.g. after a password change. If no keepToken is given, all are removed.
export async function destroyOtherAdminSessions(adminUserId, keepToken) {
  const keepId = keepToken ? hashToken(keepToken) : null
  if (keepId) {
    await query('DELETE FROM sessions WHERE admin_user_id = $1 AND id <> $2', [adminUserId, keepId])
  } else {
    await query('DELETE FROM sessions WHERE admin_user_id = $1', [adminUserId])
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
