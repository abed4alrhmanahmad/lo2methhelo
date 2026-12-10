import { test } from 'node:test'
import assert from 'node:assert/strict'
import { changePasswordSchema } from '../src/validators/schemas.js'

test('changePasswordSchema accepts a strong new password', () => {
  const v = changePasswordSchema.parse({
    currentPassword: 'whatever-current',
    newPassword: 'NewStrong123',
  })
  assert.equal(v.newPassword, 'NewStrong123')
})

test('changePasswordSchema rejects a short new password (< 10)', () => {
  assert.throws(() => changePasswordSchema.parse({
    currentPassword: 'x', newPassword: 'Ab1cdef',
  }))
})

test('changePasswordSchema rejects a new password with no uppercase', () => {
  assert.throws(() => changePasswordSchema.parse({
    currentPassword: 'x', newPassword: 'newstrong123',
  }))
})

test('changePasswordSchema rejects a new password with no lowercase', () => {
  assert.throws(() => changePasswordSchema.parse({
    currentPassword: 'x', newPassword: 'NEWSTRONG123',
  }))
})

test('changePasswordSchema rejects a new password with no digit', () => {
  assert.throws(() => changePasswordSchema.parse({
    currentPassword: 'x', newPassword: 'NewStrongPass',
  }))
})

test('changePasswordSchema requires a non-empty current password', () => {
  assert.throws(() => changePasswordSchema.parse({
    currentPassword: '', newPassword: 'NewStrong123',
  }))
})
