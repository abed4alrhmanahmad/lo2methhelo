import { z } from 'zod'

const phone = z.string().trim().regex(/^[0-9+\s-]{6,}$/, 'invalid phone').max(40)

// Reasonable password strength: >= 8 chars, with at least one letter and one number.
const password = z
  .string()
  .min(8, 'password must be at least 8 characters')
  .max(200)
  .refine((v) => /[A-Za-z]/.test(v) && /[0-9]/.test(v), {
    message: 'password must include letters and numbers',
  })

export const registerSchema = z
  .object({
    name: z.string().trim().min(1).max(120),
    email: z.string().trim().email().max(200),
    phone,
    password,
    confirmPassword: z.string(),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: 'passwords do not match',
    path: ['confirmPassword'],
  })

export const customerLoginSchema = z.object({
  email: z.string().trim().email().max(200),
  password: z.string().min(1).max(200),
  remember: z.coerce.boolean().optional().default(false),
})

export const forgotSchema = z.object({
  email: z.string().trim().email().max(200),
})

export const resetSchema = z
  .object({
    token: z.string().trim().min(10).max(200),
    password,
    confirmPassword: z.string(),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: 'passwords do not match',
    path: ['confirmPassword'],
  })

export const profileUpdateSchema = z.object({
  name: z.string().trim().min(1).max(120).optional(),
  email: z.string().trim().email().max(200).optional(),
  phone: phone.optional(),
})

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1).max(200),
    newPassword: password,
    confirmPassword: z.string(),
  })
  .refine((d) => d.newPassword === d.confirmPassword, {
    message: 'passwords do not match',
    path: ['confirmPassword'],
  })

const LABELS = ['home', 'work', 'other']
export const addressSchema = z.object({
  label: z.enum(LABELS).default('home'),
  recipient_name: z.string().trim().max(120).default(''),
  phone: z.string().trim().max(40).default(''),
  city: z.string().trim().min(1, 'city is required').max(120),
  street: z.string().trim().min(1, 'street is required').max(400),
  instructions: z.string().trim().max(500).default(''),
  is_default: z.coerce.boolean().default(false),
})
export const addressUpdateSchema = z.object({
  label: z.enum(LABELS).optional(),
  recipient_name: z.string().trim().max(120).optional(),
  phone: z.string().trim().max(40).optional(),
  city: z.string().trim().min(1).max(120).optional(),
  street: z.string().trim().min(1).max(400).optional(),
  instructions: z.string().trim().max(500).optional(),
  is_default: z.coerce.boolean().optional(),
})
