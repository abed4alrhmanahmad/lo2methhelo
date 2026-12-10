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
    await query('UPDATE admin_users SET password_hash = $1, updated_at = NOW() WHERE id = $2', [passwordHash, id])
  },
  // Updates only this admin's email. Relies on the UNIQUE(email) constraint;
  // a duplicate raises Postgres error 23505 which the caller maps to a 409.
  async updateEmail(id, email) {
    const { rows } = await query(
      'UPDATE admin_users SET email = $1, updated_at = NOW() WHERE id = $2 RETURNING id, email, name',
      [email, id]
    )
    return rows[0] || null
  },
  async count() {
    const { rows } = await query('SELECT COUNT(*)::int AS n FROM admin_users')
    return rows[0].n
  },
}
