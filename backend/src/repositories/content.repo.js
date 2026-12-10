import { query } from '../db/pool.js'

// ---------------- FAQ ----------------
export const Faqs = {
  async list({ visibleOnly = false } = {}) {
    const where = visibleOnly ? 'WHERE is_visible = TRUE' : ''
    const { rows } = await query(`SELECT * FROM faqs ${where} ORDER BY sort_order ASC, id ASC`)
    return rows
  },
  async getById(id) {
    const { rows } = await query('SELECT * FROM faqs WHERE id = $1', [id])
    return rows[0] || null
  },
  async create(d) {
    const { rows } = await query(
      `INSERT INTO faqs (question, answer, sort_order, is_visible)
       VALUES ($1,$2,$3,$4) RETURNING *`,
      [d.question, d.answer, d.sort_order ?? 0, d.is_visible ?? true]
    )
    return rows[0]
  },
  async update(id, d) {
    const fields = []
    const vals = []
    let i = 1
    for (const k of ['question', 'answer', 'sort_order', 'is_visible']) {
      if (d[k] !== undefined) {
        fields.push(`${k} = $${i++}`)
        vals.push(d[k])
      }
    }
    if (fields.length === 0) return this.getById(id)
    vals.push(id)
    const { rows } = await query(`UPDATE faqs SET ${fields.join(', ')} WHERE id = $${i} RETURNING *`, vals)
    return rows[0] || null
  },
  async remove(id) {
    const { rowCount } = await query('DELETE FROM faqs WHERE id = $1', [id])
    return rowCount > 0
  },
}

// ---------------- Site settings (single row id=1) ----------------
export const Settings = {
  async get() {
    const { rows } = await query('SELECT * FROM site_settings WHERE id = 1')
    if (rows[0]) return rows[0]
    const ins = await query('INSERT INTO site_settings (id) VALUES (1) RETURNING *')
    return ins.rows[0]
  },
  async update(d) {
    await this.get() // ensure row exists
    const { rows } = await query(
      `UPDATE site_settings SET
         name=$1, tagline=$2, phone_display=$3, phone_link=$4, whatsapp=$5,
         email=$6, address_display=$7, hours=$8, socials=$9,
         logo_url=$10, footer_about=$11
       WHERE id = 1 RETURNING *`,
      [
        d.name ?? '', d.tagline ?? '', d.phone_display ?? '', d.phone_link ?? '',
        d.whatsapp ?? '', d.email ?? '', d.address_display ?? '', d.hours ?? '',
        JSON.stringify(d.socials ?? []),
        d.logo_url ?? null, d.footer_about ?? '',
      ]
    )
    return rows[0]
  },
}
