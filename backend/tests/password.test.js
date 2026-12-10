import { test } from 'node:test'
import assert from 'node:assert/strict'
import { hashPassword, verifyPassword } from '../src/auth/password.js'

test('hashPassword produces a verifiable argon2 hash', async () => {
  const hash = await hashPassword('correct horse battery staple')
  assert.match(hash, /^\$argon2id\$/)
  assert.equal(await verifyPassword(hash, 'correct horse battery staple'), true)
})

test('verifyPassword rejects a wrong password', async () => {
  const hash = await hashPassword('right-password')
  assert.equal(await verifyPassword(hash, 'wrong-password'), false)
})

test('verifyPassword returns false for a malformed hash instead of throwing', async () => {
  assert.equal(await verifyPassword('not-a-hash', 'x'), false)
})
