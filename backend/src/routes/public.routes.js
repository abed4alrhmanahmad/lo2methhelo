import { Router } from 'express'
import rateLimit from 'express-rate-limit'
import { Categories, Products } from '../repositories/catalog.repo.js'
import { Faqs, Settings } from '../repositories/content.repo.js'
import { Orders, Messages, Subscribers } from '../repositories/inbox.repo.js'
import { Banners, Blocks } from '../repositories/content-cms.repo.js'
import { contactSchema, subscribeSchema, orderSchema } from '../validators/schemas.js'
import { optionalCustomer } from '../middleware/customer-auth.js'
import { ok, created, asyncHandler } from '../utils/http.js'

const router = Router()

// Light rate limit on public write endpoints to curb abuse.
const writeLimiter = rateLimit({ windowMs: 10 * 60 * 1000, max: 30, standardHeaders: true, legacyHeaders: false })

// ---- Read endpoints (only visible content) ----
router.get('/categories', asyncHandler(async (req, res) =>
  ok(res, await Categories.list({ visibleOnly: true }))
))

router.get('/products', asyncHandler(async (req, res) =>
  ok(res, await Products.list({ visibleOnly: true, category: req.query.category || null }))
))

router.get('/products/:slug', asyncHandler(async (req, res) => {
  const product = await Products.getBySlug(req.params.slug, { visibleOnly: true })
  if (!product) return res.status(404).json({ success: false, error: { message: 'Product not found' } })
  const related = (await Products.list({ visibleOnly: true, category: product.category_slug }))
    .filter((p) => p.id !== product.id)
    .slice(0, 4)
  return ok(res, { product, related })
}))

router.get('/offers', asyncHandler(async (req, res) =>
  ok(res, await Products.offers({ visibleOnly: true }))
))

router.get('/faqs', asyncHandler(async (req, res) =>
  ok(res, await Faqs.list({ visibleOnly: true }))
))

router.get('/settings', asyncHandler(async (req, res) => {
  const s = await Settings.get()
  // Only expose public-facing fields.
  return ok(res, {
    name: s.name, tagline: s.tagline, phone_display: s.phone_display, phone_link: s.phone_link,
    whatsapp: s.whatsapp, email: s.email, address_display: s.address_display, hours: s.hours,
    socials: s.socials, logo_url: s.logo_url || null, footer_about: s.footer_about || '',
  })
}))

// All CMS content the public site needs: keyed blocks + visible promo banners.
router.get('/content', asyncHandler(async (req, res) => {
  const [blocks, banners] = await Promise.all([
    Blocks.all(),
    Banners.list({ visibleOnly: true }),
  ])
  return ok(res, { blocks, banners })
}))

// ---- Write endpoints (public submissions) ----
router.post('/contact', writeLimiter, asyncHandler(async (req, res) => {
  const data = contactSchema.parse(req.body)
  await Messages.create(data)
  return created(res, { received: true })
}))

router.post('/newsletter', writeLimiter, asyncHandler(async (req, res) => {
  const { email } = subscribeSchema.parse(req.body)
  await Subscribers.add(email)
  return created(res, { subscribed: true }) // idempotent; same response if already subscribed
}))

router.post('/orders', writeLimiter, optionalCustomer, asyncHandler(async (req, res) => {
  const data = orderSchema.parse(req.body)
  const { items, ...customer } = data
  // customerId is derived from the verified session only — never from the client body.
  const customerId = req.customer?.customerId ?? null
  const order = await Orders.create({ customer, items, customerId })
  return created(res, { order_no: order.order_no, subtotal: order.subtotal })
}))

export default router
