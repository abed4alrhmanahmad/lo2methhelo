import { query } from '../db/pool.js'

// pg returns NUMERIC as string; normalize to Number for the API.
function mapProduct(r) {
  if (!r) return r
  return {
    ...r,
    price: r.price === null ? null : Number(r.price),
    old_price: r.old_price === null ? null : Number(r.old_price),
  }
}

// ---------------- Categories ----------------
export const Categories = {
  async list({ visibleOnly = false } = {}) {
    const where = visibleOnly ? 'WHERE is_visible = TRUE' : ''
    const { rows } = await query(
      `SELECT * FROM categories ${where} ORDER BY sort_order ASC, id ASC`
    )
    return rows
  },
  async getById(id) {
    const { rows } = await query('SELECT * FROM categories WHERE id = $1', [id])
    return rows[0] || null
  },
  async create(d) {
    const { rows } = await query(
      `INSERT INTO categories (slug, name, image_url, sort_order, is_visible)
       VALUES ($1,$2,$3,$4,$5) RETURNING *`,
      [d.slug, d.name, d.image_url ?? null, d.sort_order ?? 0, d.is_visible ?? true]
    )
    return rows[0]
  },
  async update(id, d) {
    const fields = []
    const vals = []
    let i = 1
    for (const k of ['slug', 'name', 'image_url', 'sort_order', 'is_visible']) {
      if (d[k] !== undefined) {
        fields.push(`${k} = $${i++}`)
        vals.push(d[k])
      }
    }
    if (fields.length === 0) return this.getById(id)
    vals.push(id)
    const { rows } = await query(
      `UPDATE categories SET ${fields.join(', ')} WHERE id = $${i} RETURNING *`,
      vals
    )
    return rows[0] || null
  },
  async remove(id) {
    const { rowCount } = await query('DELETE FROM categories WHERE id = $1', [id])
    return rowCount > 0
  },
  async productCount(id) {
    const { rows } = await query('SELECT COUNT(*)::int AS n FROM products WHERE category_id = $1', [id])
    return rows[0].n
  },
}

// ---------------- Products ----------------
const PRODUCT_SELECT = `
  SELECT p.*, c.slug AS category_slug, c.name AS category_name
    FROM products p JOIN categories c ON c.id = p.category_id`

export const Products = {
  async list({ visibleOnly = false, category = null } = {}) {
    const conds = []
    const vals = []
    if (visibleOnly) conds.push('p.is_visible = TRUE')
    if (category) {
      vals.push(category)
      conds.push(`c.slug = $${vals.length}`)
    }
    const where = conds.length ? `WHERE ${conds.join(' AND ')}` : ''
    const { rows } = await query(
      `${PRODUCT_SELECT} ${where} ORDER BY p.sort_order ASC, p.id ASC`,
      vals
    )
    return rows.map(mapProduct)
  },
  async getBySlug(slug, { visibleOnly = false } = {}) {
    const extra = visibleOnly ? 'AND p.is_visible = TRUE' : ''
    const { rows } = await query(`${PRODUCT_SELECT} WHERE p.slug = $1 ${extra}`, [slug])
    return mapProduct(rows[0]) || null
  },
  async getById(id) {
    const { rows } = await query(`${PRODUCT_SELECT} WHERE p.id = $1`, [id])
    return mapProduct(rows[0]) || null
  },
  async offers({ visibleOnly = true } = {}) {
    const extra = visibleOnly ? 'AND p.is_visible = TRUE' : ''
    const { rows } = await query(
      `${PRODUCT_SELECT} WHERE p.old_price IS NOT NULL ${extra} ORDER BY p.sort_order ASC, p.id ASC`
    )
    return rows.map(mapProduct)
  },
  async create(d) {
    const { rows } = await query(
      `INSERT INTO products
        (slug,name,category_id,price,old_price,image_url,short,description,weight,is_latest,is_bestseller,is_visible,sort_order)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13) RETURNING id`,
      [
        d.slug, d.name, d.category_id, d.price, d.old_price ?? null, d.image_url ?? null,
        d.short ?? '', d.description ?? '', d.weight ?? '',
        d.is_latest ?? false, d.is_bestseller ?? false, d.is_visible ?? true, d.sort_order ?? 0,
      ]
    )
    return this.getById(rows[0].id)
  },
  async update(id, d) {
    const cols = ['slug','name','category_id','price','old_price','image_url','short','description','weight','is_latest','is_bestseller','is_visible','sort_order']
    const fields = []
    const vals = []
    let i = 1
    for (const k of cols) {
      if (d[k] !== undefined) {
        fields.push(`${k} = $${i++}`)
        vals.push(d[k])
      }
    }
    if (fields.length === 0) return this.getById(id)
    vals.push(id)
    const { rows } = await query(`UPDATE products SET ${fields.join(', ')} WHERE id = $${i} RETURNING id`, vals)
    return rows[0] ? this.getById(rows[0].id) : null
  },
  async remove(id) {
    const { rowCount } = await query('DELETE FROM products WHERE id = $1', [id])
    return rowCount > 0
  },
}
