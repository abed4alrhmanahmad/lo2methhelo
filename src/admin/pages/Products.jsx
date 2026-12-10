import { useEffect, useState, useCallback } from 'react'
import { adminApi } from '../adminApi'
import { useToast, ConfirmDialog } from '../ui'
import ImageField from '../components/ImageField'
import { CURRENCY } from '../../data/content'

const EMPTY = {
  slug: '', name: '', category_id: '', price: '', old_price: '', image_url: '',
  short: '', description: '', weight: '', is_latest: false, is_bestseller: false,
  is_visible: true, sort_order: 0,
}

export default function AdminProducts() {
  const toast = useToast()
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [editing, setEditing] = useState(null) // null | 'new' | product
  const [confirm, setConfirm] = useState(null)

  const load = useCallback(async () => {
    setLoading(true); setError('')
    try {
      const [p, c] = await Promise.all([adminApi.listProducts(), adminApi.listCategories()])
      setProducts(p); setCategories(c)
    } catch (e) { setError(e.message) } finally { setLoading(false) }
  }, [])
  useEffect(() => { load() }, [load])

  const onDelete = async () => {
    const id = confirm.id
    try {
      await adminApi.deleteProduct(id)
      toast.ok('تم حذف المنتج')
      setConfirm(null)
      load()
    } catch (e) { toast.err(e.message) }
  }

  const catName = (id) => categories.find((c) => c.id === id)?.name || '—'

  if (loading) return <div className="admin-loading">جارٍ التحميل...</div>
  if (error) return <div className="admin-error">{error}</div>

  return (
    <>
      <div className="admin-panel">
        <div className="admin-panel-head">
          <h2>المنتجات ({products.length})</h2>
          <button className="ab ab-gold" onClick={() => setEditing('new')} disabled={categories.length === 0}>
            + منتج جديد
          </button>
        </div>
        {categories.length === 0 ? (
          <div className="admin-empty">أضف فئة واحدة على الأقل قبل إنشاء منتج.</div>
        ) : products.length === 0 ? (
          <div className="admin-empty">لا توجد منتجات بعد.</div>
        ) : (
          <table className="admin-table">
            <thead>
              <tr>
                <th>الصورة</th><th>الاسم</th><th>الفئة</th><th>السعر</th>
                <th>عرض</th><th>الحالة</th><th></th>
              </tr>
            </thead>
            <tbody>
              {products.map((p) => (
                <tr key={p.id}>
                  <td>{p.image_url ? <img className="thumb" src={p.image_url} alt={p.name} /> : '—'}</td>
                  <td>{p.name}</td>
                  <td>{catName(p.category_id)}</td>
                  <td className="num">{p.price} {CURRENCY}{p.old_price ? <span className="admin-note"> / {p.old_price}</span> : ''}</td>
                  <td>{p.old_price ? <span className="badge pending">عرض</span> : '—'}</td>
                  <td><span className={`badge ${p.is_visible ? 'on' : 'off'}`}>{p.is_visible ? 'ظاهر' : 'مخفي'}</span></td>
                  <td style={{ display: 'flex', gap: 8 }}>
                    <button className="ab ab-ghost ab-sm" onClick={() => setEditing(p)}>تعديل</button>
                    <button className="ab ab-danger ab-sm" onClick={() => setConfirm(p)}>حذف</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {editing && (
        <ProductModal
          product={editing === 'new' ? null : editing}
          categories={categories}
          onClose={() => setEditing(null)}
          onSaved={() => { setEditing(null); load() }}
        />
      )}

      <ConfirmDialog
        open={!!confirm}
        title="حذف المنتج"
        message={`هل أنت متأكد من حذف «${confirm?.name}»؟ لا يمكن التراجع.`}
        confirmLabel="حذف"
        onConfirm={onDelete}
        onCancel={() => setConfirm(null)}
      />
    </>
  )
}

function ProductModal({ product, categories, onClose, onSaved }) {
  const toast = useToast()
  const [form, setForm] = useState(() =>
    product
      ? {
          slug: product.slug, name: product.name, category_id: product.category_id,
          price: product.price, old_price: product.old_price ?? '', image_url: product.image_url ?? '',
          short: product.short ?? '', description: product.description ?? '', weight: product.weight ?? '',
          is_latest: product.is_latest, is_bestseller: product.is_bestseller,
          is_visible: product.is_visible, sort_order: product.sort_order ?? 0,
        }
      : { ...EMPTY, category_id: categories[0]?.id ?? '' }
  )
  const [errors, setErrors] = useState({})
  const [busy, setBusy] = useState(false)

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }))

  const validate = () => {
    const e = {}
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(form.slug)) e.slug = 'المعرّف: أحرف إنجليزية صغيرة وأرقام وشرطات'
    if (!form.name.trim()) e.name = 'الاسم مطلوب'
    if (!form.category_id) e.category_id = 'الفئة مطلوبة'
    if (form.price === '' || Number(form.price) < 0) e.price = 'سعر غير صالح'
    if (form.old_price !== '' && Number(form.old_price) < 0) e.old_price = 'سعر غير صالح'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const submit = async (e) => {
    e.preventDefault()
    if (!validate()) return
    setBusy(true)
    const payload = {
      slug: form.slug.trim(), name: form.name.trim(), category_id: Number(form.category_id),
      price: Number(form.price), old_price: form.old_price === '' ? null : Number(form.old_price),
      image_url: form.image_url || null, short: form.short, description: form.description,
      weight: form.weight, is_latest: form.is_latest, is_bestseller: form.is_bestseller,
      is_visible: form.is_visible, sort_order: Number(form.sort_order) || 0,
    }
    try {
      if (product) await adminApi.updateProduct(product.id, payload)
      else await adminApi.createProduct(payload)
      toast.ok(product ? 'تم تحديث المنتج' : 'تمت إضافة المنتج')
      onSaved()
    } catch (ex) {
      toast.err(ex.message || 'تعذّر الحفظ')
    } finally { setBusy(false) }
  }

  return (
    <div className="admin-modal-overlay" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose() }}>
      <div className="admin-modal" style={{ maxWidth: 680, maxHeight: '90vh', overflowY: 'auto' }}>
        <h3>{product ? 'تعديل منتج' : 'منتج جديد'}</h3>
        <form className="admin-form" onSubmit={submit}>
          <div className="row2">
            <div className="afield">
              <label>الاسم</label>
              <input value={form.name} onChange={(e) => set('name', e.target.value)} />
              {errors.name && <span className="err">{errors.name}</span>}
            </div>
            <div className="afield">
              <label>المعرّف (slug)</label>
              <input value={form.slug} onChange={(e) => set('slug', e.target.value)} placeholder="baklava-pistachio" dir="ltr" />
              {errors.slug && <span className="err">{errors.slug}</span>}
            </div>
          </div>
          <div className="row2">
            <div className="afield">
              <label>الفئة</label>
              <select value={form.category_id} onChange={(e) => set('category_id', e.target.value)}>
                {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
              {errors.category_id && <span className="err">{errors.category_id}</span>}
            </div>
            <div className="afield">
              <label>الوزن / الحجم</label>
              <input value={form.weight} onChange={(e) => set('weight', e.target.value)} placeholder="500 غرام" />
            </div>
          </div>
          <div className="row2">
            <div className="afield">
              <label>السعر ({CURRENCY})</label>
              <input type="number" step="0.01" value={form.price} onChange={(e) => set('price', e.target.value)} />
              {errors.price && <span className="err">{errors.price}</span>}
            </div>
            <div className="afield">
              <label>السعر قبل الخصم (اختياري)</label>
              <input type="number" step="0.01" value={form.old_price} onChange={(e) => set('old_price', e.target.value)} placeholder="اتركه فارغاً إن لم يكن هناك عرض" />
              {errors.old_price && <span className="err">{errors.old_price}</span>}
            </div>
          </div>
          <div className="afield">
            <label>وصف مختصر</label>
            <input value={form.short} onChange={(e) => set('short', e.target.value)} />
          </div>
          <div className="afield">
            <label>الوصف الكامل</label>
            <textarea value={form.description} onChange={(e) => set('description', e.target.value)} />
          </div>
          <ImageField value={form.image_url} onChange={(v) => set('image_url', v)} />
          <div className="row2">
            <label className="acheck"><input type="checkbox" checked={form.is_visible} onChange={(e) => set('is_visible', e.target.checked)} /> ظاهر على الموقع</label>
            <div className="afield">
              <label>ترتيب العرض</label>
              <input type="number" value={form.sort_order} onChange={(e) => set('sort_order', e.target.value)} />
            </div>
          </div>
          <div className="row2">
            <label className="acheck"><input type="checkbox" checked={form.is_latest} onChange={(e) => set('is_latest', e.target.checked)} /> ضمن "أحدث المنتجات"</label>
            <label className="acheck"><input type="checkbox" checked={form.is_bestseller} onChange={(e) => set('is_bestseller', e.target.checked)} /> الأكثر مبيعاً</label>
          </div>
          <div className="admin-form-actions">
            <button type="submit" className="ab ab-gold" disabled={busy}>{busy ? 'جارٍ الحفظ...' : 'حفظ'}</button>
            <button type="button" className="ab ab-ghost" onClick={onClose} disabled={busy}>إلغاء</button>
          </div>
        </form>
      </div>
    </div>
  )
}
