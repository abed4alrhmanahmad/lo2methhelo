import { ZodError } from 'zod'
import { ApiError, fail } from '../utils/http.js'
import { env } from '../config/env.js'

export function notFound(req, res) {
  return fail(res, 404, 'Not found')
}

// Centralized error handler. Never leaks stack traces or secrets to clients.
// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, next) {
  if (err instanceof ZodError) {
    const details = (err.issues || err.errors || []).map((e) => ({
      field: e.path.join('.'),
      message: e.message,
    }))
    return fail(res, 422, 'Validation failed', details)
  }

  if (err instanceof ApiError) {
    return fail(res, err.status, err.message, err.details)
  }

  // Malformed JSON body (body-parser) — a client error, not a server fault.
  if (err && (err.type === 'entity.parse.failed' || (err instanceof SyntaxError && 'body' in err))) {
    return fail(res, 400, 'Invalid JSON body')
  }
  // Payload too large
  if (err && err.type === 'entity.too.large') {
    return fail(res, 413, 'Request body too large')
  }

  // Postgres unique violation
  if (err && err.code === '23505') {
    return fail(res, 409, 'A record with the same unique value already exists')
  }
  // Postgres FK violation
  if (err && err.code === '23503') {
    return fail(res, 409, 'Related record constraint violated')
  }

  // Unknown / unexpected — log server-side only, return generic message.
  console.error('[error]', err && err.stack ? err.stack : err)
  return fail(res, 500, env.isProd ? 'Internal server error' : String(err?.message || err))
}
