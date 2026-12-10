import { query } from '../db/pool.js'

export const Admins = {
  async findByEmail(email) {
    const { rows } = await query('SELECT * FROM admin_users WHERE LOWER(email) = LOWER($1)', [email])
    return rows[0] || null
  },
  async create({ email, passwordHash, name }) {
    const { rows } = await query(
      'INSERT INTO admin_users (email, password_hash, name) VALUES ($1,$2,$3) RETURNING id, email, name, created_at',
      [email, passwordHash, name ?? '']
    )
    return rows[0]
  },
  async count() {
    const { rows } = await query('SELECT COUNT(*)::int AS n FROM admin_users')
    return rows[0].n
  },
}
