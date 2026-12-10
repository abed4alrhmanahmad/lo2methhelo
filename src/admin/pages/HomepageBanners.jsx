import { useEffect, useState, useCallback } from 'react'
import { adminApi } from '../adminApi'
import { useToast, ConfirmDialog } from '../ui'
import ImageField from '../components/ImageField'

export default function HomepageBanners() {
  const toast = useToast()
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [editing, setEditing] = useState(null)
  const [confirm, setConfirm] = useState(null)

  const load = useCallback(async () => {
    setLoading(true); setError('')
    try { setRows(await adminApi.listBanners()) }
    catch (e) { setError(e.message) } finally { setLoading(false) }
  }, [])
  useEffect(() => { load() }, [load])

  const onDelete = async () => {
    try { await adminApi.deleteBanner(confirm.id); toast.ok('تم حذف البانر'); setConfirm(null); load() }
    catch (e) { toast.err(e.message) }
  }

  if (loading) return <div className="admin-loading">جارٍ التحميل...</div>
  if (error) return <div className="admin-error">{error}</div>

  return (
    <>
      <div className="admin-panel">
        <div className="admin-panel-head">
          <h2>البانرات الترويجية ({rows.length})</h2>
          <button className="ab ab-gold" onClick={() => setEditing('new')}>+ بانر جديد</button>
        </div>
        {rows.length === 0 ? <div className="admin-empty">لا توجد بانرات.</div> : (
          <table className="admin-table">
            <thead><tr><th>الصورة</th><th>العنوان</th><th>الزر</th><th>الرابط</th><th>الحالة</th><th></th></tr></thead>
            <tbody>
              {rows.map((b) => (
                <tr key={b.id}>
                  <td>{b.image_url ? <img className="thumb" src={b.image_url} alt={b.heading} /> : '—'}</td>
                  <td>{b.heading}<div className="admin-note">{b.subtitle}</div></td>
                  <td>{b.button_text}</td>
                  <td dir="ltr">{b.button_link}</td>
                  <td><span className={`badge ${b.is_visible ? 'on' : 'off'}`}>{b.is_visible ? 'ظاهر' : 'مخفي'}</span></td>
                  <td style={{ display: 'flex', gap: 8 }}>
                    <button className="ab ab-ghost ab-sm" onClick={() => setEditing(b)}>تعديل</button>
                    <button className="ab ab-danger ab-sm" onClick={() => setConfirm(b)}>حذف</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {editing && (
        <BannerModal banner={editing === 'new' ? null : editing} onClose={() => setEditing(null)} onSaved={() => { setEditing(null); load() }} />
      )}
      <ConfirmDialog open={!!confirm} title="حذف البانر" message={`حذف «${confirm?.heading}»؟`} confirmLabel="حذف" onConfirm={onDelete} onCancel={() => setConfirm(null)} />
    </>
  )
}

function BannerModal({ banner, onClose, onSaved }) {
  const toast = useToast()
  const [form, setForm] = useState(() => banner
    ? { heading: banner.heading, subtitle: banner.subtitle, button_text: banner.button_text, button_link: banner.button_link, image_url: banner.image_url || '', is_visible: banner.is_visible, sort_order: banner.sort_order ?? 0 }
    : { heading: '', subtitle: '', button_text: '', button_link: '', image_url: '', is_visible: true, sort_order: 0 })
  const [busy, setBusy] = useState(false)
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }))

  const submit = async (e) => {
    e.preventDefault()
    setBusy(true)
    const payload = { ...form, image_url: form.image_url || null, sort_order: Number(form.sort_order) || 0 }
    try {
      if (banner) await adminApi.updateBanner(banner.id, payload)
      else await adminApi.createBanner(payload)
      toast.ok(banner ? 'تم التحديث' : 'تمت الإضافة'); onSaved()
    } catch (ex) { toast.err(ex.message) } finally { setBusy(false) }
  }

  return (
    <div className="admin-modal-overlay" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose() }}>
      <div className="admin-modal" style={{ maxWidth: 620, maxHeight: '90vh', overflowY: 'auto' }}>
        <h3>{banner ? 'تعديل بانر' : 'بانر جديد'}</h3>
        <form className="admin-form" onSubmit={submit}>
          <div className="afield"><label>العنوان</label><input value={form.heading} onChange={(e) => set('heading', e.target.value)} /></div>
          <div className="afield"><label>النص الفرعي</label><input value={form.subtitle} onChange={(e) => set('subtitle', e.target.value)} /></div>
          <ImageField label="صورة البانر" value={form.image_url} onChange={(v) => set('image_url', v)} />
          <div className="row2">
            <div className="afield"><label>نص الزر</label><input value={form.button_text} onChange={(e) => set('button_text', e.target.value)} /></div>
            <div className="afield"><label>رابط الزر</label><input value={form.button_link} onChange={(e) => set('button_link', e.target.value)} dir="ltr" placeholder="/offers" /></div>
          </div>
          <div className="row2">
            <label className="acheck"><input type="checkbox" checked={form.is_visible} onChange={(e) => set('is_visible', e.target.checked)} /> ظاهر على الموقع</label>
            <div className="afield"><label>ترتيب العرض</label><input type="number" value={form.sort_order} onChange={(e) => set('sort_order', e.target.value)} /></div>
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
