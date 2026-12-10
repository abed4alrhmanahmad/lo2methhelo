// Consistent API response envelope + helpers.

export function ok(res, data, status = 200) {
  return res.status(status).json({ success: true, data })
}

export function created(res, data) {
  return ok(res, data, 201)
}

export function fail(res, status, message, details) {
  const body = { success: false, error: { message } }
  if (details) body.error.details = details
  return res.status(status).json(body)
}

// Wrap async route handlers so thrown errors reach the error middleware.
export const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next)

// Throwable API error with a status code.
export class ApiError extends Error {
  constructor(status, message, details) {
    super(message)
    this.status = status
    this.details = details
  }
}
