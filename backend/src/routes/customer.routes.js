import { Router } from 'express'
import rateLimit from 'express-rate-limit'
import { env } from '../config/env.js'
import {
  registerSchema, customerLoginSchema, forgotSchema, resetSchema,
  profileUpdateSchema, changePasswordSchema, addressSchema, addressUpdateSchema,
} from '../validators/customer-schemas.js'
import { Customers, Addresses, ResetTokens, CustomerOrders } from '../repositories/customers.repo.js'
import { hashPassword, verifyPassword } from '../auth/password.js'
import {
  createCustomerSession, destroyCustomerSession, destroyOtherCustomerSessions,
  cookieOptions, COOKIE_NAME,
} from '../auth/customer-sessions.js'
import { requireCustomer } from '../middleware/customer-auth.js'
import { ok, created, fail, asyncHandler, ApiError } from '../utils/http.js'

const router = Router()

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, error: { message: 'Too many attempts, try again later' } },
})
// Dummy hash to equalize timing when an email is not found (reduces enumeration).
const DUMMY_HASH = '$argon2id$v=19$m=19456,t=2,p=1$AAAAAAAAAAAAAAAAAAAAAA$AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA'

const publicCustomer = (c) => ({ id: c.id, email: c.email, name: c.name, phone: c.phone })

function setSessionCookie(res, token, expires) {
  res.cookie(COOKIE_NAME, token, cookieOptions(expires))
}

// ---------------- Auth ----------------
router.post('/auth/register', authLimiter, asyncHandler(async (req, res) => {
  const { name, email, phone, password } = registerSchema.parse(req.body)
  if (await Customers.findByEmail(email)) {
    throw new ApiError(409, 'An account with this email already exists')
  }
  const passwordHash = await hashPassword(password)
  const customer = await Customers.create({ email, passwordHash, name, phone })
  const { token, expires } = await createCustomerSession(customer.id)
  setSessionCookie(res, token, expires)
  return created(res, publicCustomer(customer))
}))

router.post('/auth/login', authLimiter, asyncHandler(async (req, res) => {
  const { email, password, remember } = customerLoginSchema.parse(req.body)
  const customer = await Customers.findByEmail(email)
  const hash = customer?.password_hash || DUMMY_HASH
  const valid = await verifyPassword(hash, password)
  if (!customer || !valid) return fail(res, 401, 'Invalid email or password')
  const { token, expires } = await createCustomerSession(customer.id, { rememberDays: remember ? 30 : undefined })
  setSessionCookie(res, token, expires)
  return ok(res, publicCustomer(customer))
}))

router.post('/auth/logout', asyncHandler(async (req, res) => {
  await destroyCustomerSession(req.cookies?.[COOKIE_NAME])
  res.clearCookie(COOKIE_NAME, { path: '/' })
  return ok(res, { loggedOut: true })
}))

router.get('/auth/me', requireCustomer, asyncHandler(async (req, res) =>
  ok(res, { id: req.customer.customerId, email: req.customer.email, name: req.customer.name, phone: req.customer.phone })
))

// Forgot password — always a generic response (no account enumeration).
router.post('/auth/forgot-password', authLimiter, asyncHandler(async (req, res) => {
  const { email } = forgotSchema.parse(req.body)
  const customer = await Customers.findByEmail(email)
  let devToken
  if (customer) {
    const { token } = await ResetTokens.issue(customer.id, { ttlMinutes: 60 })
    // No mailer is configured. In non-production we surface the token so the flow
    // is testable; in production it is NEVER returned or logged.
    if (!env.isProd) devToken = token
  }
  const body = { message: 'If an account exists for that email, a reset link has been sent.' }
  if (devToken) body.devToken = devToken
  return ok(res, body)
}))

// Reset password — single-use token, invalidates all existing sessions.
router.post('/auth/reset-password', authLimiter, asyncHandler(async (req, res) => {
  const { token, password } = resetSchema.parse(req.body)
  const record = await ResetTokens.findValid(token)
  if (!record) throw new ApiError(400, 'Invalid or expired reset token')
  const passwordHash = await hashPassword(password)
  await Customers.updatePasswordHash(record.customer_id, passwordHash)
  await ResetTokens.markUsed(record.id)
  await destroyOtherCustomerSessions(record.customer_id) // log out everywhere
  return ok(res, { reset: true })
}))

// ---------------- Dashboard ----------------
router.get('/dashboard', requireCustomer, asyncHandler(async (req, res) => {
  const cid = req.customer.customerId
  const [stats, recent] = await Promise.all([
    CustomerOrders.stats(cid),
    CustomerOrders.list(cid),
  ])
  return ok(res, {
    name: req.customer.name,
    stats,
    recentOrders: recent.slice(0, 5),
    mostRecent: recent[0] || null,
  })
}))

// ---------------- Profile ----------------
router.get('/profile', requireCustomer, asyncHandler(async (req, res) =>
  ok(res, await Customers.findById(req.customer.customerId))
))

router.patch('/profile', requireCustomer, asyncHandler(async (req, res) => {
  const d = profileUpdateSchema.parse(req.body)
  if (d.email && await Customers.emailTakenByOther(d.email, req.customer.customerId)) {
    throw new ApiError(409, 'An account with this email already exists')
  }
  const updated = await Customers.updateProfile(req.customer.customerId, d)
  return ok(res, updated)
}))

router.post('/change-password', requireCustomer, asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = changePasswordSchema.parse(req.body)
  const full = await Customers.findByEmail(req.customer.email)
  const valid = full && await verifyPassword(full.password_hash, currentPassword)
  if (!valid) throw new ApiError(400, 'Current password is incorrect')
  const passwordHash = await hashPassword(newPassword)
  await Customers.updatePasswordHash(req.customer.customerId, passwordHash)
  // Invalidate other sessions but keep the current one alive.
  await destroyOtherCustomerSessions(req.customer.customerId, req.customerToken)
  return ok(res, { changed: true })
}))

// ---------------- Orders (own only) ----------------
router.get('/orders', requireCustomer, asyncHandler(async (req, res) =>
  ok(res, await CustomerOrders.list(req.customer.customerId))
))

router.get('/orders/:id', requireCustomer, asyncHandler(async (req, res) => {
  const id = Number(req.params.id)
  if (!Number.isInteger(id) || id < 1) throw new ApiError(400, 'Invalid order id')
  const order = await CustomerOrders.getById(req.customer.customerId, id)
  if (!order) throw new ApiError(404, 'Order not found')
  return ok(res, order)
}))

// ---------------- Addresses (own only) ----------------
router.get('/addresses', requireCustomer, asyncHandler(async (req, res) =>
  ok(res, await Addresses.list(req.customer.customerId))
))

router.post('/addresses', requireCustomer, asyncHandler(async (req, res) => {
  const d = addressSchema.parse(req.body)
  return created(res, await Addresses.create(req.customer.customerId, d))
}))

router.patch('/addresses/:id', requireCustomer, asyncHandler(async (req, res) => {
  const id = Number(req.params.id)
  if (!Number.isInteger(id) || id < 1) throw new ApiError(400, 'Invalid address id')
  const d = addressUpdateSchema.parse(req.body)
  const updated = await Addresses.update(req.customer.customerId, id, d)
  if (!updated) throw new ApiError(404, 'Address not found')
  return ok(res, updated)
}))

router.delete('/addresses/:id', requireCustomer, asyncHandler(async (req, res) => {
  const id = Number(req.params.id)
  if (!Number.isInteger(id) || id < 1) throw new ApiError(400, 'Invalid address id')
  const removed = await Addresses.remove(req.customer.customerId, id)
  if (!removed) throw new ApiError(404, 'Address not found')
  return ok(res, { deleted: true })
}))

router.patch('/addresses/:id/default', requireCustomer, asyncHandler(async (req, res) => {
  const id = Number(req.params.id)
  if (!Number.isInteger(id) || id < 1) throw new ApiError(400, 'Invalid address id')
  const updated = await Addresses.setDefault(req.customer.customerId, id)
  if (!updated) throw new ApiError(404, 'Address not found')
  return ok(res, updated)
}))

export default router
