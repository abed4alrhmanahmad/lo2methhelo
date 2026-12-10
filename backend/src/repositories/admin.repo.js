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
  async getById(id) {
    const { rows } = await query('SELECT * FROM admin_users WHERE id = $1', [id])
    return rows[0] || null
  },
  async updatePasswordHash(id, passwordHash) {
    await query('UPDATE admin_users SET password_hash = $1 WHERE id = $2', [passwordHash, id])
  },
  async count() {
    const { rows } = await query('SELECT COUNT(*)::int AS n FROM admin_users')
    return rows[0].n
  },
}
