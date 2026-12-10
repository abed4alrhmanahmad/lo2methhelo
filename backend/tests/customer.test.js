import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  registerSchema, customerLoginSchema, resetSchema,
  changePasswordSchema, addressSchema, profileUpdateSchema,
} from '../src/validators/customer-schemas.js'

test('registerSchema accepts valid input', () => {
  const r = registerSchema.parse({
    name: 'Sara', email: 'sara@example.com', phone: '+961 70 123456',
    password: 'secret123', confirmPassword: 'secret123',
  })
  assert.equal(r.email, 'sara@example.com')
})

test('registerSchema rejects mismatched passwords', () => {
  assert.throws(() => registerSchema.parse({
    name: 'Sara', email: 'sara@example.com', phone: '+961 70 123456',
    password: 'secret123', confirmPassword: 'secret999',
  }))
})

test('registerSchema rejects weak password (no number)', () => {
  assert.throws(() => registerSchema.parse({
    name: 'Sara', email: 'sara@example.com', phone: '+961 70 123456',
    password: 'password', confirmPassword: 'password',
  }))
})

test('registerSchema rejects short password', () => {
  assert.throws(() => registerSchema.parse({
    name: 'Sara', email: 'sara@example.com', phone: '+961 70 123456',
    password: 'ab12', confirmPassword: 'ab12',
  }))
})

test('registerSchema rejects invalid email', () => {
  assert.throws(() => registerSchema.parse({
    name: 'Sara', email: 'not-an-email', phone: '+961 70 123456',
    password: 'secret123', confirmPassword: 'secret123',
  }))
})

test('customerLoginSchema coerces remember flag', () => {
  const r = customerLoginSchema.parse({ email: 'a@b.com', password: 'x', remember: 'true' })
  assert.equal(r.remember, true)
  const r2 = customerLoginSchema.parse({ email: 'a@b.com', password: 'x' })
  assert.equal(r2.remember, false)
})

test('resetSchema requires matching strong passwords + token', () => {
  assert.throws(() => resetSchema.parse({ token: 'short', password: 'secret123', confirmPassword: 'secret123' }))
  const r = resetSchema.parse({ token: 'a'.repeat(40), password: 'secret123', confirmPassword: 'secret123' })
  assert.equal(r.token.length, 40)
})

test('changePasswordSchema enforces strength on new password', () => {
  assert.throws(() => changePasswordSchema.parse({
    currentPassword: 'whatever', newPassword: 'weak', confirmPassword: 'weak',
  }))
  const r = changePasswordSchema.parse({
    currentPassword: 'whatever', newPassword: 'newpass12', confirmPassword: 'newpass12',
  })
  assert.equal(r.newPassword, 'newpass12')
})

test('addressSchema requires city and street, defaults label to home', () => {
  const r = addressSchema.parse({ city: 'بيروت', street: 'شارع الحمرا' })
  assert.equal(r.label, 'home')
  assert.equal(r.is_default, false)
  assert.throws(() => addressSchema.parse({ city: '', street: 'x' }))
})

test('addressSchema rejects invalid label', () => {
  assert.throws(() => addressSchema.parse({ city: 'x', street: 'y', label: 'villa' }))
})

test('profileUpdateSchema leaves omitted fields undefined (no defaults injected)', () => {
  const r = profileUpdateSchema.parse({ name: 'New Name' })
  assert.equal(r.name, 'New Name')
  assert.equal(r.email, undefined)
  assert.equal(r.phone, undefined)
})
