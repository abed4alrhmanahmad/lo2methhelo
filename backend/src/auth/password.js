import { hash, verify } from '@node-rs/argon2'

// Argon2id with sensible defaults.
const opts = { memoryCost: 19456, timeCost: 2, parallelism: 1 }

export function hashPassword(plain) {
  return hash(plain, opts)
}

export async function verifyPassword(storedHash, plain) {
  try {
    return await verify(storedHash, plain)
  } catch {
    return false
  }
}
