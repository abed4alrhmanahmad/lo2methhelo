import crypto from 'node:crypto'
import { query, withTransaction } from '../db/pool.js'
import { env } from '../config/env.js'

const PUBLIC_COLS = 'id, email, name, phone, created_at, updated_at'

export const Customers = {
  async findByEmail(email) {
    const { rows } = await query('SELECT * FROM customers WHERE LOWER(email) = LOWER($1)', [email])
    return rows[0] || null
  },
  async findById(id) {
    const { rows } = await query(`SELECT ${PUBLIC_COLS} FROM customers WHERE id = $1`, [id])
    return rows[0] || null
  },
  async create({ email, passwordHash, name, phone }) {
    const { rows } = await query(
      `INSERT INTO customers (email, password_hash, name, phone)
       VALUES ($1,$2,$3,$4) RETURNING ${PUBLIC_COLS}`,
      [email, passwordHash, name ?? '', phone ?? '']
    )
    return rows[0]
  },
  // True if another customer (not `exceptId`) already uses this email.
  async emailTakenByOther(email, exceptId) {
    const { rows } = await query(
      'SELECT 1 FROM customers WHERE LOWER(email) = LOWER($1) AND id <> $2 LIMIT 1',
      [email, exceptId]
    )
    return rows.length > 0
  },
  async updateProfile(id, d) {
    const fields = []
    const vals = []
    let i = 1
    for (const k of ['name', 'email', 'phone']) {
      if (d[k] !== undefined) { fields.push(`${k} = $${i++}`); vals.push(d[k]) }
    }
    if (fields.length === 0) return this.findById(id)
    vals.push(id)
    const { rows } = await query(
      `UPDATE customers SET ${fields.join(', ')} WHERE id = $${i} RETURNING ${PUBLIC_COLS}`, vals
    )
    return rows[0] || null
  },
  async updatePasswordHash(id, passwordHash) {
    await query('UPDATE customers SET password_hash = $1 WHERE id = $2', [passwordHash, id])
  },
}

export const Addresses = {
  async list(customerId) {
    const { rows } = await query(
      'SELECT * FROM customer_addresses WHERE customer_id = $1 ORDER BY is_default DESC, id DESC',
      [customerId]
    )
    return rows
  },
  // Always scoped by customerId — ownership enforced in the query itself.
  async getById(customerId, id) {
    const { rows } = await query(
      'SELECT * FROM customer_addresses WHERE id = $1 AND customer_id = $2', [id, customerId]
    )
    return rows[0] || null
  },
  async create(customerId, d) {
    return withTransaction(async (client) => {
      // If this is the customer's first address, force it default.
      const { rows: cnt } = await client.query(
        'SELECT COUNT(*)::int AS n FROM customer_addresses WHERE customer_id = $1', [customerId]
      )
      let makeDefault = d.is_default || cnt[0].n === 0
      if (makeDefault) {
        await client.query(
          'UPDATE customer_addresses SET is_default = FALSE WHERE customer_id = $1 AND is_default = TRUE',
          [customerId]
        )
      }
      const { rows } = await client.query(
        `INSERT INTO customer_addresses (customer_id, label, recipient_name, phone, city, street, instructions, is_default)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8) RETURNING *`,
        [customerId, d.label ?? 'home', d.recipient_name ?? '', d.phone ?? '', d.city, d.street, d.instructions ?? '', makeDefault]
      )
      return rows[0]
    })
  },
  async update(customerId, id, d) {
    return withTransaction(async (client) => {
      const { rows: own } = await client.query(
        'SELECT id FROM customer_addresses WHERE id = $1 AND customer_id = $2', [id, customerId]
      )
      if (!own[0]) return null
      if (d.is_default === true) {
        await client.query(
          'UPDATE customer_addresses SET is_default = FALSE WHERE customer_id = $1 AND is_default = TRUE AND id <> $2',
          [customerId, id]
        )
      }
      const fields = []
      const vals = []
      let i = 1
      for (const k of ['label', 'recipient_name', 'phone', 'city', 'street', 'instructions', 'is_default']) {
        if (d[k] !== undefined) { fields.push(`${k} = $${i++}`); vals.push(d[k]) }
      }
      if (fields.length === 0) {
        const { rows } = await client.query('SELECT * FROM customer_addresses WHERE id = $1', [id])
        return rows[0]
      }
      vals.push(id, customerId)
      const { rows } = await client.query(
        `UPDATE customer_addresses SET ${fields.join(', ')} WHERE id = $${i++} AND customer_id = $${i} RETURNING *`, vals
      )
      return rows[0] || null
    })
  },
  async remove(customerId, id) {
    const { rowCount } = await query(
      'DELETE FROM customer_addresses WHERE id = $1 AND customer_id = $2', [id, customerId]
    )
    return rowCount > 0
  },
  // Clear-then-set in a transaction; ownership verified first.
  async setDefault(customerId, id) {
    return withTransaction(async (client) => {
      const { rows: own } = await client.query(
        'SELECT id FROM customer_addresses WHERE id = $1 AND customer_id = $2', [id, customerId]
      )
      if (!own[0]) return null
      await client.query(
        'UPDATE customer_addresses SET is_default = FALSE WHERE customer_id = $1 AND is_default = TRUE', [customerId]
      )
      const { rows } = await client.query(
        'UPDATE customer_addresses SET is_default = TRUE WHERE id = $1 AND customer_id = $2 RETURNING *', [id, customerId]
      )
      return rows[0] || null
    })
  },
}

function hashResetToken(token) {
  return crypto.createHash('sha256').update(token + env.SESSION_SECRET).digest('hex')
}

export const ResetTokens = {
  // Returns the RAW token (caller decides how to deliver it); only the hash is stored.
  async issue(customerId, { ttlMinutes = 60 } = {}) {
    const token = crypto.randomBytes(32).toString('hex')
    const tokenHash = hashResetToken(token)
    // Invalidate any outstanding tokens for this customer first.
    await query('DELETE FROM password_reset_tokens WHERE customer_id = $1 AND used_at IS NULL', [customerId])
    // Expiry is computed on the DB clock (NOW()) so it matches findValid's NOW()
    // comparison regardless of any skew between the app host and the database.
    const { rows } = await query(
      `INSERT INTO password_reset_tokens (customer_id, token_hash, expires_at)
       VALUES ($1, $2, NOW() + make_interval(mins => $3))
       RETURNING expires_at`,
      [customerId, tokenHash, ttlMinutes]
    )
    return { token, expires: rows[0].expires_at }
  },
  async findValid(token) {
    const tokenHash = hashResetToken(token)
    const { rows } = await query(
      `SELECT * FROM password_reset_tokens
        WHERE token_hash = $1 AND used_at IS NULL AND expires_at > NOW()`,
      [tokenHash]
    )
    return rows[0] || null
  },
  async markUsed(id) {
    await query('UPDATE password_reset_tokens SET used_at = NOW() WHERE id = $1', [id])
  },
}

// Customer-scoped order views (read-only; never expose admin-only fields differently).
function mapOrder(r) {
  if (!r) return r
  return { ...r, subtotal: r.subtotal === null ? null : Number(r.subtotal) }
}
function mapItem(r) {
  return { ...r, price: Number(r.price), line_total: Number(r.line_total) }
}

export const CustomerOrders = {
  async list(customerId) {
    const { rows } = await query(
      `SELECT o.id, o.order_no, o.status, o.payment_method, o.subtotal, o.city, o.address, o.created_at,
              (SELECT COUNT(*)::int FROM order_items oi WHERE oi.order_id = o.id) AS item_count
         FROM orders o
        WHERE o.customer_id = $1
        ORDER BY o.created_at DESC`,
      [customerId]
    )
    return rows.map(mapOrder)
  },
  async getById(customerId, id) {
    const { rows } = await query(
      'SELECT * FROM orders WHERE id = $1 AND customer_id = $2', [id, customerId]
    )
    if (!rows[0]) return null
    const { rows: items } = await query(
      `SELECT oi.*, p.image_url, p.slug
         FROM order_items oi LEFT JOIN products p ON p.id = oi.product_id
        WHERE oi.order_id = $1 ORDER BY oi.id ASC`,
      [id]
    )
    return { ...mapOrder(rows[0]), items: items.map(mapItem) }
  },
  async stats(customerId) {
    const { rows } = await query(
      `SELECT
         COUNT(*)::int AS total,
         COUNT(*) FILTER (WHERE status IN ('pending','confirmed'))::int AS active,
         COUNT(*) FILTER (WHERE status = 'delivered')::int AS completed,
         COUNT(*) FILTER (WHERE status = 'cancelled')::int AS cancelled
       FROM orders WHERE customer_id = $1`,
      [customerId]
    )
    return rows[0]
  },
}
