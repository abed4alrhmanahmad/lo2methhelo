import { Router } from 'express'
import multer from 'multer'
import path from 'node:path'
import fs from 'node:fs'
import crypto from 'node:crypto'
import { fileURLToPath } from 'node:url'
import { requireAdmin } from '../middleware/auth.js'
import { Categories, Products } from '../repositories/catalog.repo.js'
import { Faqs, Settings } from '../repositories/content.repo.js'
import { Orders, Messages, Subscribers } from '../repositories/inbox.repo.js'
import { Media, Banners, Blocks } from '../repositories/content-cms.repo.js'
import { imageSize } from '../utils/imageSize.js'
import {
  categorySchema, categoryUpdateSchema, productSchema, productUpdateSchema,
  faqSchema, faqUpdateSchema, settingsSchema, orderStatusSchema,
  bannerSchema, bannerUpdateSchema, contentBlockSchema,
} from '../validators/schemas.js'
import { ok, created, fail, asyncHandler, ApiError } from '../utils/http.js'

// Content-block keys the admin may edit (allow-list prevents arbitrary keys).
const ALLOWED_BLOCK_KEYS = new Set([
  'home.hero', 'home.sections',
  'page.about', 'page.contact', 'page.faq', 'page.offers', 'page.products',
  'page.terms', 'page.privacy', 'page.shipping',
])

const __dirname = path.dirname(fileURLToPath(import.meta.url))
export const UPLOAD_DIR = path.resolve(__dirname, '../../uploads')
const USER_UPLOAD_DIR = path.join(UPLOAD_DIR, 'user')
fs.mkdirSync(USER_UPLOAD_DIR, { recursive: true })

const router = Router()
router.use(requireAdmin) // everything below requires a valid admin session

// ---------------- Image upload ----------------
const ALLOWED = { 'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp', 'image/gif': '.gif' }
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, USER_UPLOAD_DIR),
  filename: (req, file, cb) => {
    const ext = ALLOWED[file.mimetype] || '.bin'
    cb(null, `${Date.now()}-${crypto.randomBytes(6).toString('hex')}${ext}`)
  },
})
const upload = multer({
  storage,
  limits: { fileSize: 2 * 1024 * 1024 }, // 2 MB
  fileFilter: (req, file, cb) => cb(null, Boolean(ALLOWED[file.mimetype])),
})

router.post('/upload', upload.single('image'), asyncHandler(async (req, res) => {
  if (!req.file) throw new ApiError(422, 'No valid image uploaded (allowed: jpg, png, webp, gif; max 2MB)')
  const url = `/images/user/${req.file.filename}`
  const dim = imageSize(path.join(USER_UPLOAD_DIR, req.file.filename)) || {}
  const asset = await Media.record({
    url,
    filename: req.file.filename,
    original_name: req.file.originalname || '',
    mime: req.file.mimetype || '',
    size_bytes: req.file.size || 0,
    width: dim.width ?? null,
    height: dim.height ?? null,
  })
  return created(res, { image_url: url, asset })
}))

// ---------------- Media library ----------------
router.get('/media', asyncHandler(async (req, res) =>
  ok(res, await Media.list({ search: (req.query.search || '').toString().trim() }))
))
router.get('/media/:id/usage', asyncHandler(async (req, res) => {
  const asset = await Media.getById(Number(req.params.id))
  if (!asset) throw new ApiError(404, 'Asset not found')
  return ok(res, await Media.usage(asset.url))
}))
router.delete('/media/:id', asyncHandler(async (req, res) => {
  const asset = await Media.getById(Number(req.params.id))
  if (!asset) throw new ApiError(404, 'Asset not found')
  const usage = await Media.usage(asset.url)
  if (usage.total > 0 && req.query.force !== 'true') {
    throw new ApiError(409, `هذه الصورة مستخدمة في ${usage.total} مكان. أضف force=true للحذف رغم ذلك.`)
  }
  await Media.remove(asset.id)
  // Only delete the physical file for user uploads (never the committed seed images).
  if (asset.url.startsWith('/images/user/')) {
    fs.rmSync(path.join(USER_UPLOAD_DIR, asset.filename), { force: true })
  }
  return ok(res, { deleted: true })
}))

// ---------------- Promo banners ----------------
router.get('/banners', asyncHandler(async (req, res) => ok(res, await Banners.list())))
router.post('/banners', asyncHandler(async (req, res) => created(res, await Banners.create(bannerSchema.parse(req.body)))))
router.put('/banners/:id', asyncHandler(async (req, res) => {
  const row = await Banners.update(Number(req.params.id), bannerUpdateSchema.parse(req.body))
  if (!row) throw new ApiError(404, 'Banner not found')
  return ok(res, row)
}))
router.delete('/banners/:id', asyncHandler(async (req, res) => {
  const done = await Banners.remove(Number(req.params.id))
  if (!done) throw new ApiError(404, 'Banner not found')
  return ok(res, { deleted: true })
}))

// ---------------- Content blocks ----------------
router.get('/content/:key', asyncHandler(async (req, res) => {
  if (!ALLOWED_BLOCK_KEYS.has(req.params.key)) throw new ApiError(404, 'Unknown content key')
  const row = await Blocks.get(req.params.key)
  return ok(res, { key: req.params.key, data: row ? row.data : {} })
}))
router.put('/content/:key', asyncHandler(async (req, res) => {
  if (!ALLOWED_BLOCK_KEYS.has(req.params.key)) throw new ApiError(404, 'Unknown content key')
  const { data } = contentBlockSchema.parse(req.body)
  const row = await Blocks.set(req.params.key, data)
  return ok(res, { key: row.key, data: row.data })
}))

// ---------------- Categories ----------------
router.get('/categories', asyncHandler(async (req, res) => ok(res, await Categories.list())))
router.post('/categories', asyncHandler(async (req, res) =>
  created(res, await Categories.create(categorySchema.parse(req.body)))
))
router.put('/categories/:id', asyncHandler(async (req, res) => {
  const row = await Categories.update(Number(req.params.id), categoryUpdateSchema.parse(req.body))
  if (!row) throw new ApiError(404, 'Category not found')
  return ok(res, row)
}))
router.delete('/categories/:id', asyncHandler(async (req, res) => {
  const id = Number(req.params.id)
  const count = await Categories.productCount(id)
  if (count > 0) throw new ApiError(409, `Cannot delete: ${count} product(s) use this category`)
  const done = await Categories.remove(id)
  if (!done) throw new ApiError(404, 'Category not found')
  return ok(res, { deleted: true })
}))

// ---------------- Products ----------------
router.get('/products', asyncHandler(async (req, res) => ok(res, await Products.list())))
router.get('/products/:id', asyncHandler(async (req, res) => {
  const p = await Products.getById(Number(req.params.id))
  if (!p) throw new ApiError(404, 'Product not found')
  return ok(res, p)
}))
router.post('/products', asyncHandler(async (req, res) => {
  const data = productSchema.parse(req.body)
  if (!(await Categories.getById(data.category_id))) throw new ApiError(422, 'category_id does not exist')
  return created(res, await Products.create(data))
}))
router.put('/products/:id', asyncHandler(async (req, res) => {
  const data = productUpdateSchema.parse(req.body)
  if (data.category_id !== undefined && !(await Categories.getById(data.category_id)))
    throw new ApiError(422, 'category_id does not exist')
  const p = await Products.update(Number(req.params.id), data)
  if (!p) throw new ApiError(404, 'Product not found')
  return ok(res, p)
}))
router.delete('/products/:id', asyncHandler(async (req, res) => {
  const done = await Products.remove(Number(req.params.id))
  if (!done) throw new ApiError(404, 'Product not found')
  return ok(res, { deleted: true })
}))

// ---------------- FAQ ----------------
router.get('/faqs', asyncHandler(async (req, res) => ok(res, await Faqs.list())))
router.post('/faqs', asyncHandler(async (req, res) => created(res, await Faqs.create(faqSchema.parse(req.body)))))
router.put('/faqs/:id', asyncHandler(async (req, res) => {
  const row = await Faqs.update(Number(req.params.id), faqUpdateSchema.parse(req.body))
  if (!row) throw new ApiError(404, 'FAQ not found')
  return ok(res, row)
}))
router.delete('/faqs/:id', asyncHandler(async (req, res) => {
  const done = await Faqs.remove(Number(req.params.id))
  if (!done) throw new ApiError(404, 'FAQ not found')
  return ok(res, { deleted: true })
}))

// ---------------- Site settings ----------------
router.get('/settings', asyncHandler(async (req, res) => ok(res, await Settings.get())))
router.put('/settings', asyncHandler(async (req, res) =>
  ok(res, await Settings.update(settingsSchema.parse(req.body)))
))

// ---------------- Orders ----------------
router.get('/orders', asyncHandler(async (req, res) => ok(res, await Orders.list())))
router.get('/orders/:id', asyncHandler(async (req, res) => {
  const o = await Orders.getById(Number(req.params.id))
  if (!o) throw new ApiError(404, 'Order not found')
  return ok(res, o)
}))
router.put('/orders/:id/status', asyncHandler(async (req, res) => {
  const { status } = orderStatusSchema.parse(req.body)
  const o = await Orders.setStatus(Number(req.params.id), status)
  if (!o) throw new ApiError(404, 'Order not found')
  return ok(res, o)
}))

// ---------------- Contact messages ----------------
router.get('/messages', asyncHandler(async (req, res) => ok(res, await Messages.list())))
router.put('/messages/:id/read', asyncHandler(async (req, res) => {
  const row = await Messages.markRead(Number(req.params.id), req.body?.is_read !== false)
  if (!row) throw new ApiError(404, 'Message not found')
  return ok(res, row)
}))
router.delete('/messages/:id', asyncHandler(async (req, res) => {
  const done = await Messages.remove(Number(req.params.id))
  if (!done) throw new ApiError(404, 'Message not found')
  return ok(res, { deleted: true })
}))

// ---------------- Newsletter subscribers ----------------
router.get('/subscribers', asyncHandler(async (req, res) => ok(res, await Subscribers.list())))
router.delete('/subscribers/:id', asyncHandler(async (req, res) => {
  const done = await Subscribers.remove(Number(req.params.id))
  if (!done) throw new ApiError(404, 'Subscriber not found')
  return ok(res, { deleted: true })
}))

// ---------------- Dashboard summary ----------------
router.get('/summary', asyncHandler(async (req, res) => {
  const [products, categories, faqs, orders, unread, subs] = await Promise.all([
    Products.list(), Categories.list(), Faqs.list(), Orders.list(), Messages.unreadCount(), Subscribers.list(),
  ])
  return ok(res, {
    products: products.length,
    categories: categories.length,
    faqs: faqs.length,
    orders: orders.length,
    pending_orders: orders.filter((o) => o.status === 'pending').length,
    unread_messages: unread,
    subscribers: subs.length,
  })
}))

export default router
