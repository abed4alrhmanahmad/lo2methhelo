import { Router } from 'express'
import rateLimit from 'express-rate-limit'
import { loginSchema } from '../validators/schemas.js'
import { Admins } from '../repositories/admin.repo.js'
import { verifyPassword } from '../auth/password.js'
import { createSession, destroySession, cookieOptions, COOKIE_NAME } from '../auth/sessions.js'
import { getSession } from '../auth/sessions.js'
import { ok, fail, asyncHandler } from '../utils/http.js'

const router = Router()

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, error: { message: 'Too many login attempts, try again later' } },
})

router.post(
  '/login',
  loginLimiter,
  asyncHandler(async (req, res) => {
    const { email, password } = loginSchema.parse(req.body)
    const admin = await Admins.findByEmail(email)
    // Always run verify to reduce timing side-channel when user not found.
    const hash = admin?.password_hash || '$argon2id$v=19$m=19456,t=2,p=1$AAAAAAAAAAAAAAAAAAAAAA$AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA'
    const valid = await verifyPassword(hash, password)
    if (!admin || !valid) return fail(res, 401, 'Invalid email or password')

    const { token, expires } = await createSession(admin.id)
    res.cookie(COOKIE_NAME, token, cookieOptions(expires))
    return ok(res, { id: admin.id, email: admin.email, name: admin.name })
  })
)

router.post(
  '/logout',
  asyncHandler(async (req, res) => {
    const token = req.cookies?.[COOKIE_NAME]
    await destroySession(token)
    res.clearCookie(COOKIE_NAME, { path: '/' })
    return ok(res, { loggedOut: true })
  })
)

router.get(
  '/me',
  asyncHandler(async (req, res) => {
    const session = await getSession(req.cookies?.[COOKIE_NAME])
    if (!session) return fail(res, 401, 'Not authenticated')
    return ok(res, { id: session.adminId, email: session.email, name: session.name })
  })
)

export default router
