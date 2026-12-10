import { query } from '../db/pool.js'

// ---------------- Media library ----------------
export const Media = {
  async list({ search = '' } = {}) {
    if (search) {
      const { rows } = await query(
        `SELECT * FROM media_assets
          WHERE original_name ILIKE $1 OR filename ILIKE $1 OR url ILIKE $1
          ORDER BY created_at DESC`,
        [`%${search}%`]
      )
      return rows
    }
    const { rows } = await query('SELECT * FROM media_assets ORDER BY created_at DESC')
    return rows
  },
  async record({ url, filename, original_name, mime, size_bytes, width, height }) {
    const { rows } = await query(
      `INSERT INTO media_assets (url, filename, original_name, mime, size_bytes, width, height)
       VALUES ($1,$2,$3,$4,$5,$6,$7)
       ON CONFLICT (url) DO UPDATE SET original_name = EXCLUDED.original_name
       RETURNING *`,
      [url, filename, original_name ?? '', mime ?? '', size_bytes ?? 0, width ?? null, height ?? null]
    )
    return rows[0]
  },
  async getById(id) {
    const { rows } = await query('SELECT * FROM media_assets WHERE id = $1', [id])
    return rows[0] || null
  },
  async remove(id) {
    const { rows } = await query('DELETE FROM media_assets WHERE id = $1 RETURNING url, filename', [id])
    return rows[0] || null
  },
  // Best-effort: report where a URL is referenced (products, categories, banners, blocks).
  async usage(url) {
    const [p, c, b, blk] = await Promise.all([
      query('SELECT count(*)::int n FROM products WHERE image_url = $1', [url]),
      query('SELECT count(*)::int n FROM categories WHERE image_url = $1', [url]),
      query('SELECT count(*)::int n FROM promo_banners WHERE image_url = $1', [url]),
      query("SELECT count(*)::int n FROM content_blocks WHERE data::text LIKE '%' || $1 || '%'", [url]),
    ])
    return {
      products: p.rows[0].n, categories: c.rows[0].n,
      banners: b.rows[0].n, content: blk.rows[0].n,
      total: p.rows[0].n + c.rows[0].n + b.rows[0].n + blk.rows[0].n,
    }
  },
}

// ---------------- Promo banners ----------------
export const Banners = {
  async list({ visibleOnly = false } = {}) {
    const where = visibleOnly ? 'WHERE is_visible = TRUE' : ''
    const { rows } = await query(`SELECT * FROM promo_banners ${where} ORDER BY sort_order ASC, id ASC`)
    return rows
  },
  async getById(id) {
    const { rows } = await query('SELECT * FROM promo_banners WHERE id = $1', [id])
    return rows[0] || null
  },
  async create(d) {
    const { rows } = await query(
      `INSERT INTO promo_banners (heading, subtitle, button_text, button_link, image_url, is_visible, sort_order)
       VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING *`,
      [d.heading ?? '', d.subtitle ?? '', d.button_text ?? '', d.button_link ?? '', d.image_url ?? null, d.is_visible ?? true, d.sort_order ?? 0]
    )
    return rows[0]
  },
  async update(id, d) {
    const fields = []
    const vals = []
    let i = 1
    for (const k of ['heading', 'subtitle', 'button_text', 'button_link', 'image_url', 'is_visible', 'sort_order']) {
      if (d[k] !== undefined) { fields.push(`${k} = $${i++}`); vals.push(d[k]) }
    }
    if (fields.length === 0) return this.getById(id)
    vals.push(id)
    const { rows } = await query(`UPDATE promo_banners SET ${fields.join(', ')} WHERE id = $${i} RETURNING *`, vals)
    return rows[0] || null
  },
  async remove(id) {
    const { rowCount } = await query('DELETE FROM promo_banners WHERE id = $1', [id])
    return rowCount > 0
  },
}

// ---------------- Content blocks (key -> JSON) ----------------
export const Blocks = {
  async get(key) {
    const { rows } = await query('SELECT key, data FROM content_blocks WHERE key = $1', [key])
    return rows[0] || null
  },
  async getData(key, fallback = {}) {
    const row = await this.get(key)
    return row ? row.data : fallback
  },
  async set(key, data) {
    const { rows } = await query(
      `INSERT INTO content_blocks (key, data) VALUES ($1, $2)
       ON CONFLICT (key) DO UPDATE SET data = EXCLUDED.data
       RETURNING key, data`,
      [key, JSON.stringify(data)]
    )
    return rows[0]
  },
  // Insert a default only if the key does not exist yet (used by seeding).
  async seed(key, data) {
    const { rows } = await query(
      `INSERT INTO content_blocks (key, data) VALUES ($1, $2)
       ON CONFLICT (key) DO NOTHING RETURNING key`,
      [key, JSON.stringify(data)]
    )
    return rows.length > 0
  },
  async all() {
    const { rows } = await query('SELECT key, data FROM content_blocks')
    return Object.fromEntries(rows.map((r) => [r.key, r.data]))
  },
}
