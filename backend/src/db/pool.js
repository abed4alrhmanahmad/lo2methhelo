import pg from 'pg'
import { env } from '../config/env.js'

// Neon requires SSL. The connection string already carries sslmode=require,
// but we set ssl explicitly so it works regardless of the string.
export const pool = new pg.Pool({
  connectionString: env.DATABASE_URL,
  ssl: { rejectUnauthorized: false },
  max: 10,
  idleTimeoutMillis: 30_000,
  connectionTimeoutMillis: 10_000,
})

pool.on('error', (err) => {
  console.error('[db] unexpected idle client error:', err.message)
})

/** Run a parameterized query. */
export function query(text, params) {
  return pool.query(text, params)
}

/** Run a set of statements in a single transaction. */
export async function withTransaction(fn) {
  const client = await pool.connect()
  try {
    await client.query('BEGIN')
    const result = await fn(client)
    await client.query('COMMIT')
    return result
  } catch (err) {
    await client.query('ROLLBACK')
    throw err
  } finally {
    client.release()
  }
}
