import { z } from 'zod'

const slug = z
  .string()
  .trim()
  .min(1)
  .max(100)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'slug must be lowercase letters, numbers and hyphens')

export const loginSchema = z.object({
  email: z.string().trim().email().max(200),
  password: z.string().min(1).max(200),
})

// Strong password: >= 10 chars with lower, upper and a digit.
const strongPassword = z
  .string()
  .min(10, 'كلمة المرور يجب ألا تقل عن 10 أحرف')
  .max(200)
  .regex(/[a-z]/, 'يجب أن تحتوي كلمة المرور على حرف صغير')
  .regex(/[A-Z]/, 'يجب أن تحتوي كلمة المرور على حرف كبير')
  .regex(/[0-9]/, 'يجب أن تحتوي كلمة المرور على رقم')

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'كلمة المرور الحالية مطلوبة').max(200),
  newPassword: strongPassword,
})

export const changeEmailSchema = z.object({
  newEmail: z.string().trim().toLowerCase().email('بريد إلكتروني غير صالح').max(200),
  currentPassword: z.string().min(1, 'كلمة المرور الحالية مطلوبة').max(200),
})

export const categorySchema = z.object({
  slug,
  name: z.string().trim().min(1).max(120),
  image_url: z.string().trim().max(500).optional().nullable(),
  sort_order: z.coerce.number().int().min(0).default(0),
  is_visible: z.coerce.boolean().default(true),
})
// Update: every field optional with NO defaults, so omitted fields are left unchanged.
export const categoryUpdateSchema = z.object({
  slug: slug.optional(),
  name: z.string().trim().min(1).max(120).optional(),
  image_url: z.string().trim().max(500).nullable().optional(),
  sort_order: z.coerce.number().int().min(0).optional(),
  is_visible: z.coerce.boolean().optional(),
})

export const productSchema = z.object({
  slug,
  name: z.string().trim().min(1).max(200),
  category_id: z.coerce.number().int().positive(),
  price: z.coerce.number().min(0),
  old_price: z.coerce.number().min(0).optional().nullable(),
  image_url: z.string().trim().max(500).optional().nullable(),
  short: z.string().trim().max(400).default(''),
  description: z.string().trim().max(5000).default(''),
  weight: z.string().trim().max(120).default(''),
  is_latest: z.coerce.boolean().default(false),
  is_bestseller: z.coerce.boolean().default(false),
  is_visible: z.coerce.boolean().default(true),
  sort_order: z.coerce.number().int().min(0).default(0),
})
export const productUpdateSchema = z.object({
  slug: slug.optional(),
  name: z.string().trim().min(1).max(200).optional(),
  category_id: z.coerce.number().int().positive().optional(),
  price: z.coerce.number().min(0).optional(),
  old_price: z.coerce.number().min(0).nullable().optional(),
  image_url: z.string().trim().max(500).nullable().optional(),
  short: z.string().trim().max(400).optional(),
  description: z.string().trim().max(5000).optional(),
  weight: z.string().trim().max(120).optional(),
  is_latest: z.coerce.boolean().optional(),
  is_bestseller: z.coerce.boolean().optional(),
  is_visible: z.coerce.boolean().optional(),
  sort_order: z.coerce.number().int().min(0).optional(),
})

export const faqSchema = z.object({
  question: z.string().trim().min(1).max(500),
  answer: z.string().trim().min(1).max(3000),
  sort_order: z.coerce.number().int().min(0).default(0),
  is_visible: z.coerce.boolean().default(true),
})
export const faqUpdateSchema = z.object({
  question: z.string().trim().min(1).max(500).optional(),
  answer: z.string().trim().min(1).max(3000).optional(),
  sort_order: z.coerce.number().int().min(0).optional(),
  is_visible: z.coerce.boolean().optional(),
})

export const settingsSchema = z.object({
  name: z.string().trim().max(200).default(''),
  tagline: z.string().trim().max(300).default(''),
  phone_display: z.string().trim().max(60).default(''),
  phone_link: z.string().trim().max(60).default(''),
  whatsapp: z.string().trim().max(60).default(''),
  email: z.string().trim().max(200).default(''),
  address_display: z.string().trim().max(400).default(''),
  hours: z.string().trim().max(200).default(''),
  logo_url: z.string().trim().max(500).nullable().optional(),
  footer_about: z.string().trim().max(600).default(''),
  socials: z
    .array(
      z.object({
        label: z.string().trim().max(60),
        key: z.string().trim().max(40),
        href: z.string().trim().max(400),
      })
    )
    .max(20)
    .default([]),
})

// Promo banner
export const bannerSchema = z.object({
  heading: z.string().trim().max(160).default(''),
  subtitle: z.string().trim().max(240).default(''),
  button_text: z.string().trim().max(60).default(''),
  button_link: z.string().trim().max(400).default(''),
  image_url: z.string().trim().max(500).nullable().optional(),
  is_visible: z.coerce.boolean().default(true),
  sort_order: z.coerce.number().int().min(0).default(0),
})
export const bannerUpdateSchema = z.object({
  heading: z.string().trim().max(160).optional(),
  subtitle: z.string().trim().max(240).optional(),
  button_text: z.string().trim().max(60).optional(),
  button_link: z.string().trim().max(400).optional(),
  image_url: z.string().trim().max(500).nullable().optional(),
  is_visible: z.coerce.boolean().optional(),
  sort_order: z.coerce.number().int().min(0).optional(),
})

// Content block: arbitrary JSON object, size-capped.
export const contentBlockSchema = z.object({
  data: z.record(z.any()).refine(
    (v) => JSON.stringify(v).length <= 60_000,
    { message: 'المحتوى كبير جداً' }
  ),
})

// Media asset metadata update (rename only)
export const mediaUpdateSchema = z.object({
  original_name: z.string().trim().max(200).optional(),
})

// Public submissions
export const contactSchema = z.object({
  name: z.string().trim().min(1).max(120),
  email: z.string().trim().email().max(200),
  message: z.string().trim().min(1).max(3000),
})

export const subscribeSchema = z.object({
  email: z.string().trim().email().max(200),
})

export const orderSchema = z.object({
  name: z.string().trim().min(1).max(120),
  phone: z.string().trim().regex(/^[0-9+\s-]{6,}$/, 'invalid phone').max(40),
  city: z.string().trim().min(1).max(120),
  address: z.string().trim().min(1).max(400),
  notes: z.string().trim().max(1000).default(''),
  payment_method: z.enum(['cod', 'card', 'wallet']).default('cod'),
  items: z
    .array(
      z.object({
        id: z.coerce.number().int().positive(),
        qty: z.coerce.number().int().min(1).max(999),
      })
    )
    .min(1, 'cart is empty')
    .max(100),
})

export const orderStatusSchema = z.object({
  status: z.enum(['pending', 'confirmed', 'delivered', 'cancelled']),
})
