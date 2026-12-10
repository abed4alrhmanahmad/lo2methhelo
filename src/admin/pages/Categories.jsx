import { useEffect, useState, useCallback } from 'react'
import { adminApi } from '../adminApi'
import { useToast, ConfirmDialog } from '../ui'
import ImageField from '../components/ImageField'

export default function AdminCategories() {
  const toast = useToast()
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [editing, setEditing] = useState(null)
  const [confirm, setConfirm] = useState(null)

  const load = useCallback(async () => {
    setLoading(true); setError('')
    try { setRows(await adminApi.listCategories()) }
    catch (e) { setError(e.message) } finally { setLoading(false) }
  }, [])
  useEffect(() => { load() }, [load])

  const onDelete = async () => {
    try {
      await adminApi.deleteCategory(confirm.id)
      toast.ok('تم حذف الفئة'); setConfirm(null); load()
    } catch (e) { toast.err(e.message) }
  }

  if (loading) return <div className="admin-loading">جارٍ التحميل...</div>
  if (error) return <div className="admin-error">{error}</div>

  return (
    <>
      <div className="admin-panel">
        <div className="admin-panel-head">
          <h2>الفئات ({rows.length})</h2>
          <button className="ab ab-gold" onClick={() => setEditing('new')}>+ فئة جديدة</button>
        </div>
        {rows.length === 0 ? (
          <div className="admin-empty">لا توجد فئات بعد.</div>
        ) : (
          <table className="admin-table">
            <thead><tr><th>الصورة</th><th>الاسم</th><th>المعرّف</th><th>الحالة</th><th></th></tr></thead>
            <tbody>
              {rows.map((c) => (
                <tr key={c.id}>
                  <td>{c.image_url ? <img className="thumb" src={c.image_url} alt={c.name} /> : '—'}</td>
                  <td>{c.name}</td>
                  <td dir="ltr">{c.slug}</td>
                  <td><span className={`badge ${c.is_visible ? 'on' : 'off'}`}>{c.is_visible ? 'ظاهر' : 'مخفي'}</span></td>
                  <td style={{ display: 'flex', gap: 8 }}>
                    <button className="ab ab-ghost ab-sm" onClick={() => setEditing(c)}>تعديل</button>
                    <button className="ab ab-danger ab-sm" onClick={() => setConfirm(c)}>حذف</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {editing && (
        <CategoryModal
          category={editing === 'new' ? null : editing}
          onClose={() => setEditing(null)}
          onSaved={() => { setEditing(null); load() }}
        />
      )}
      <ConfirmDialog
        open={!!confirm}
        title="حذف الفئة"
        message={`حذف «${confirm?.name}»؟ لا يمكن الحذف إذا كانت هناك منتجات مرتبطة بها.`}
        confirmLabel="حذف"
        onConfirm={onDelete}
        onCancel={() => setConfirm(null)}
      />
    </>
  )
}

function CategoryModal({ category, onClose, onSaved }) {
  const toast = useToast()
  const [form, setForm] = useState(() => category
    ? { slug: category.slug, name: category.name, image_url: category.image_url ?? '', sort_order: category.sort_order ?? 0, is_visible: category.is_visible }
    : { slug: '', name: '', image_url: '', sort_order: 0, is_visible: true })
  const [errors, setErrors] = useState({})
  const [busy, setBusy] = useState(false)
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }))

  const submit = async (e) => {
    e.preventDefault()
    const er = {}
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(form.slug)) er.slug = 'المعرّف: أحرف إنجليزية صغيرة وأرقام وشرطات'
    if (!form.name.trim()) er.name = 'الاسم مطلوب'
    setErrors(er)
    if (Object.keys(er).length) return
    setBusy(true)
    const payload = { slug: form.slug.trim(), name: form.name.trim(), image_url: form.image_url || null, sort_order: Number(form.sort_order) || 0, is_visible: form.is_visible }
    try {
      if (category) await adminApi.updateCategory(category.id, payload)
      else await adminApi.createCategory(payload)
      toast.ok(category ? 'تم تحديث الفئة' : 'تمت إضافة الفئة')
      onSaved()
    } catch (ex) { toast.err(ex.message) } finally { setBusy(false) }
  }

  return (
    <div className="admin-modal-overlay" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose() }}>
      <div className="admin-modal" style={{ maxWidth: 560 }}>
        <h3>{category ? 'تعديل فئة' : 'فئة جديدة'}</h3>
        <form className="admin-form" onSubmit={submit}>
          <div className="afield">
            <label>الاسم</label>
            <input value={form.name} onChange={(e) => set('name', e.target.value)} />
            {errors.name && <span className="err">{errors.name}</span>}
          </div>
          <div className="afield">
            <label>المعرّف (slug)</label>
            <input value={form.slug} onChange={(e) => set('slug', e.target.value)} dir="ltr" placeholder="baklava" />
            {errors.slug && <span className="err">{errors.slug}</span>}
          </div>
          <ImageField value={form.image_url} onChange={(v) => set('image_url', v)} />
          <div className="row2">
            <label className="acheck"><input type="checkbox" checked={form.is_visible} onChange={(e) => set('is_visible', e.target.checked)} /> ظاهرة على الموقع</label>
            <div className="afield">
              <label>ترتيب العرض</label>
              <input type="number" value={form.sort_order} onChange={(e) => set('sort_order', e.target.value)} />
            </div>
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
