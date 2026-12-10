import { query, withTransaction } from '../db/pool.js'

function mapOrder(r) {
  if (!r) return r
  return { ...r, subtotal: r.subtotal === null ? null : Number(r.subtotal) }
}
function mapItem(r) {
  return { ...r, price: Number(r.price), line_total: Number(r.line_total) }
}

// ---------------- Orders ----------------
export const Orders = {
  // Creates an order. Prices are taken from the DB (server-trusted), not the client.
  // customerId is optional: set only for authenticated customers (NULL = guest order).
  async create({ customer, items, customerId = null }) {
    return withTransaction(async (client) => {
      const ids = items.map((i) => i.id)
      const { rows: products } = await client.query(
        'SELECT id, name, price FROM products WHERE id = ANY($1) AND is_visible = TRUE',
        [ids]
      )
      const byId = new Map(products.map((p) => [p.id, p]))

      const lines = []
      let subtotal = 0
      for (const it of items) {
        const p = byId.get(it.id)
        if (!p) {
          const e = new Error(`Product ${it.id} is not available`)
          e.status = 409
          throw e
        }
        const price = Number(p.price)
        const lineTotal = price * it.qty
        subtotal += lineTotal
        lines.push({ product_id: p.id, product_name: p.name, price, qty: it.qty, line_total: lineTotal })
      }

      const orderNo = 'LH-' + Math.floor(100000 + Math.random() * 900000)
      const { rows: orderRows } = await client.query(
        `INSERT INTO orders (order_no, customer_name, phone, city, address, notes, payment_method, subtotal, customer_id)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9) RETURNING *`,
        [orderNo, customer.name, customer.phone, customer.city, customer.address,
          customer.notes ?? '', customer.payment_method ?? 'cod', subtotal, customerId]
      )
      const order = orderRows[0]

      for (const l of lines) {
        await client.query(
          `INSERT INTO order_items (order_id, product_id, product_name, price, qty, line_total)
           VALUES ($1,$2,$3,$4,$5,$6)`,
          [order.id, l.product_id, l.product_name, l.price, l.qty, l.line_total]
        )
      }
      return mapOrder(order)
    })
  },
  async list() {
    const { rows } = await query(
      `SELECT o.*,
              (o.customer_id IS NOT NULL) AS is_registered,
              (SELECT COUNT(*)::int FROM order_items oi WHERE oi.order_id = o.id) AS item_count
         FROM orders o ORDER BY o.created_at DESC`
    )
    return rows.map(mapOrder)
  },
  async getById(id) {
    const { rows } = await query(
      `SELECT o.*, (o.customer_id IS NOT NULL) AS is_registered,
              c.email AS account_email, c.name AS account_name
         FROM orders o LEFT JOIN customers c ON c.id = o.customer_id
        WHERE o.id = $1`,
      [id]
    )
    if (!rows[0]) return null
    const { rows: items } = await query(
      'SELECT * FROM order_items WHERE order_id = $1 ORDER BY id ASC', [id]
    )
    return { ...mapOrder(rows[0]), items: items.map(mapItem) }
  },
  async setStatus(id, status) {
    const { rows } = await query('UPDATE orders SET status = $1 WHERE id = $2 RETURNING *', [status, id])
    return rows[0] ? mapOrder(rows[0]) : null
  },
}

// ---------------- Contact messages ----------------
export const Messages = {
  async create(d) {
    const { rows } = await query(
      'INSERT INTO contact_messages (name, email, message) VALUES ($1,$2,$3) RETURNING *',
      [d.name, d.email, d.message]
    )
    return rows[0]
  },
  async list() {
    const { rows } = await query('SELECT * FROM contact_messages ORDER BY created_at DESC')
    return rows
  },
  async markRead(id, isRead = true) {
    const { rows } = await query('UPDATE contact_messages SET is_read = $1 WHERE id = $2 RETURNING *', [isRead, id])
    return rows[0] || null
  },
  async remove(id) {
    const { rowCount } = await query('DELETE FROM contact_messages WHERE id = $1', [id])
    return rowCount > 0
  },
  async unreadCount() {
    const { rows } = await query('SELECT COUNT(*)::int AS n FROM contact_messages WHERE is_read = FALSE')
    return rows[0].n
  },
}

// ---------------- Newsletter subscribers ----------------
export const Subscribers = {
  async add(email) {
    // idempotent on lower(email)
    const { rows } = await query(
      `INSERT INTO newsletter_subscribers (email) VALUES ($1)
       ON CONFLICT (LOWER(email)) DO NOTHING RETURNING *`,
      [email]
    )
    return rows[0] || null
  },
  async list() {
    const { rows } = await query('SELECT * FROM newsletter_subscribers ORDER BY created_at DESC')
    return rows
  },
  async remove(id) {
    const { rowCount } = await query('DELETE FROM newsletter_subscribers WHERE id = $1', [id])
    return rowCount > 0
  },
}
