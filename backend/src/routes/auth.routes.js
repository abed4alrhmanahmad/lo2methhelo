import { Router } from 'express'
import rateLimit from 'express-rate-limit'
import { loginSchema, changePasswordSchema, changeEmailSchema } from '../validators/schemas.js'
import { Admins } from '../repositories/admin.repo.js'
import { verifyPassword, hashPassword } from '../auth/password.js'
import { createSession, destroySession, destroyOtherAdminSessions, cookieOptions, COOKIE_NAME } from '../auth/sessions.js'
import { getSession } from '../auth/sessions.js'
import { requireAdmin } from '../middleware/auth.js'
import { ok, fail, asyncHandler } from '../utils/http.js'

const router = Router()

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, error: { message: 'Too many login attempts, try again later' } },
})

const changePwLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, error: { message: 'Too many attempts, try again later' } },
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

// Change the authenticated admin's own password. The admin id comes from the
// verified session only (req.admin) — never from the request body.
router.post(
  '/change-password',
  changePwLimiter,
  requireAdmin,
  asyncHandler(async (req, res) => {
    const { currentPassword, newPassword } = changePasswordSchema.parse(req.body)
    const admin = await Admins.getById(req.admin.adminId)
    if (!admin) return fail(res, 401, 'Authentication required')

    const valid = await verifyPassword(admin.password_hash, currentPassword)
    if (!valid) return fail(res, 400, 'كلمة المرور الحالية غير صحيحة')

    if (await verifyPassword(admin.password_hash, newPassword)) {
      return fail(res, 400, 'كلمة المرور الجديدة يجب أن تختلف عن الحالية')
    }

    const newHash = await hashPassword(newPassword)
    await Admins.updatePasswordHash(admin.id, newHash)

    // Invalidate all other sessions for this admin; keep the current one valid.
    await destroyOtherAdminSessions(admin.id, req.cookies?.[COOKIE_NAME])

    return ok(res, { changed: true })
  })
)

// Change the authenticated admin's own email. Admin id comes from the verified
// session only — never from the request body.
router.post(
  '/change-email',
  changePwLimiter,
  requireAdmin,
  asyncHandler(async (req, res) => {
    const { newEmail, currentPassword } = changeEmailSchema.parse(req.body)
    const admin = await Admins.getById(req.admin.adminId)
    if (!admin) return fail(res, 401, 'Authentication required')

    const valid = await verifyPassword(admin.password_hash, currentPassword)
    if (!valid) return fail(res, 400, 'كلمة المرور الحالية غير صحيحة')

    if (newEmail === admin.email.toLowerCase()) {
      return fail(res, 400, 'البريد الإلكتروني الجديد مطابق للحالي')
    }

    const existing = await Admins.findByEmail(newEmail)
    if (existing && existing.id !== admin.id) {
      return fail(res, 409, 'هذا البريد الإلكتروني مستخدم بالفعل')
    }

    let updated
    try {
      updated = await Admins.updateEmail(admin.id, newEmail)
    } catch (e) {
      if (e.code === '23505') return fail(res, 409, 'هذا البريد الإلكتروني مستخدم بالفعل')
      throw e
    }

    // Invalidate this admin's other sessions; keep the current one valid.
    await destroyOtherAdminSessions(admin.id, req.cookies?.[COOKIE_NAME])

    return ok(res, { email: updated.email })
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
