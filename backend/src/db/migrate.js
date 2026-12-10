// Runs every .sql file in backend/migrations in filename order.
// Idempotent: migration files use CREATE ... IF NOT EXISTS.
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { pool } from './pool.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const migrationsDir = path.resolve(__dirname, '../../migrations')

async function run() {
  const files = fs
    .readdirSync(migrationsDir)
    .filter((f) => f.endsWith('.sql'))
    .sort()

  if (files.length === 0) {
    console.log('[migrate] no migration files found.')
    return
  }

  for (const file of files) {
    const sql = fs.readFileSync(path.join(migrationsDir, file), 'utf8')
    process.stdout.write(`[migrate] applying ${file} ... `)
    await pool.query(sql)
    console.log('done')
  }
  console.log('[migrate] all migrations applied.')
}

run()
  .then(() => pool.end())
  .catch((err) => {
    console.error('\n[migrate] FAILED:', err.message)
    pool.end().finally(() => process.exit(1))
  })
