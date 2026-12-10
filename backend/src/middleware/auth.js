import { getSession, COOKIE_NAME } from '../auth/sessions.js'
import { fail } from '../utils/http.js'

// Requires a valid admin session; attaches req.admin.
export async function requireAdmin(req, res, next) {
  try {
    const token = req.cookies?.[COOKIE_NAME]
    const session = await getSession(token)
    if (!session) return fail(res, 401, 'Authentication required')
    req.admin = session
    next()
  } catch (err) {
    next(err)
  }
}
