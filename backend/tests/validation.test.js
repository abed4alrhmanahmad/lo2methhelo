import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  loginSchema, productSchema, productUpdateSchema, orderSchema, categorySchema,
} from '../src/validators/schemas.js'

test('loginSchema rejects invalid email', () => {
  assert.throws(() => loginSchema.parse({ email: 'nope', password: 'x' }))
})

test('loginSchema accepts valid input', () => {
  const v = loginSchema.parse({ email: 'a@b.com', password: 'secret' })
  assert.equal(v.email, 'a@b.com')
})

test('categorySchema enforces slug format', () => {
  assert.throws(() => categorySchema.parse({ slug: 'Bad Slug', name: 'x' }))
  const ok = categorySchema.parse({ slug: 'baklava-sweets', name: 'بقلاوة' })
  assert.equal(ok.is_visible, true) // default applied on create
})

test('productSchema requires category + non-negative price', () => {
  assert.throws(() => productSchema.parse({ slug: 'x', name: 'n', price: -1, category_id: 1 }))
  const ok = productSchema.parse({ slug: 'kunafa', name: 'كنافة', price: '12.5', category_id: '3' })
  assert.equal(ok.price, 12.5)
  assert.equal(ok.category_id, 3)
})

test('productUpdateSchema does NOT inject defaults (partial update safety)', () => {
  const v = productUpdateSchema.parse({ price: 9 })
  assert.deepEqual(Object.keys(v), ['price'])
  assert.equal(v.short, undefined) // must stay undefined so repo leaves it unchanged
})

test('orderSchema requires at least one item and valid phone', () => {
  assert.throws(() => orderSchema.parse({ name: 'a', phone: '12', city: 'c', address: 'd', items: [] }))
  const ok = orderSchema.parse({
    name: 'عميل', phone: '+961 70 123456', city: 'بيروت', address: 'شارع',
    items: [{ id: '1', qty: '2' }],
  })
  assert.equal(ok.items[0].id, 1)
  assert.equal(ok.items[0].qty, 2)
  assert.equal(ok.payment_method, 'cod') // default
})
