import { useEffect, useState, useCallback } from 'react'
import { adminApi } from '../adminApi'
import { useToast, ConfirmDialog } from '../ui'

export default function AdminFaqs() {
  const toast = useToast()
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [editing, setEditing] = useState(null)
  const [confirm, setConfirm] = useState(null)

  const load = useCallback(async () => {
    setLoading(true); setError('')
    try { setRows(await adminApi.listFaqs()) }
    catch (e) { setError(e.message) } finally { setLoading(false) }
  }, [])
  useEffect(() => { load() }, [load])

  const onDelete = async () => {
    try { await adminApi.deleteFaq(confirm.id); toast.ok('تم الحذف'); setConfirm(null); load() }
    catch (e) { toast.err(e.message) }
  }

  if (loading) return <div className="admin-loading">جارٍ التحميل...</div>
  if (error) return <div className="admin-error">{error}</div>

  return (
    <>
      <div className="admin-panel">
        <div className="admin-panel-head">
          <h2>الأسئلة الشائعة ({rows.length})</h2>
          <button className="ab ab-gold" onClick={() => setEditing('new')}>+ سؤال جديد</button>
        </div>
        {rows.length === 0 ? <div className="admin-empty">لا توجد أسئلة بعد.</div> : (
          <table className="admin-table">
            <thead><tr><th>السؤال</th><th>الحالة</th><th></th></tr></thead>
            <tbody>
              {rows.map((f) => (
                <tr key={f.id}>
                  <td style={{ whiteSpace: 'normal', maxWidth: 520 }}>{f.question}</td>
                  <td><span className={`badge ${f.is_visible ? 'on' : 'off'}`}>{f.is_visible ? 'ظاهر' : 'مخفي'}</span></td>
                  <td style={{ display: 'flex', gap: 8 }}>
                    <button className="ab ab-ghost ab-sm" onClick={() => setEditing(f)}>تعديل</button>
                    <button className="ab ab-danger ab-sm" onClick={() => setConfirm(f)}>حذف</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {editing && (
        <FaqModal faq={editing === 'new' ? null : editing} onClose={() => setEditing(null)} onSaved={() => { setEditing(null); load() }} />
      )}
      <ConfirmDialog open={!!confirm} title="حذف السؤال" message="هل أنت متأكد من حذف هذا السؤال؟" confirmLabel="حذف" onConfirm={onDelete} onCancel={() => setConfirm(null)} />
    </>
  )
}

function FaqModal({ faq, onClose, onSaved }) {
  const toast = useToast()
  const [form, setForm] = useState(() => faq
    ? { question: faq.question, answer: faq.answer, sort_order: faq.sort_order ?? 0, is_visible: faq.is_visible }
    : { question: '', answer: '', sort_order: 0, is_visible: true })
  const [busy, setBusy] = useState(false)
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }))

  const submit = async (e) => {
    e.preventDefault()
    if (!form.question.trim() || !form.answer.trim()) { toast.err('السؤال والجواب مطلوبان'); return }
    setBusy(true)
    const payload = { question: form.question.trim(), answer: form.answer.trim(), sort_order: Number(form.sort_order) || 0, is_visible: form.is_visible }
    try {
      if (faq) await adminApi.updateFaq(faq.id, payload)
      else await adminApi.createFaq(payload)
      toast.ok(faq ? 'تم التحديث' : 'تمت الإضافة'); onSaved()
    } catch (ex) { toast.err(ex.message) } finally { setBusy(false) }
  }

  return (
    <div className="admin-modal-overlay" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose() }}>
      <div className="admin-modal" style={{ maxWidth: 620 }}>
        <h3>{faq ? 'تعديل سؤال' : 'سؤال جديد'}</h3>
        <form className="admin-form" onSubmit={submit}>
          <div className="afield">
            <label>السؤال</label>
            <input value={form.question} onChange={(e) => set('question', e.target.value)} />
          </div>
          <div className="afield">
            <label>الجواب</label>
            <textarea value={form.answer} onChange={(e) => set('answer', e.target.value)} />
          </div>
          <div className="row2">
            <label className="acheck"><input type="checkbox" checked={form.is_visible} onChange={(e) => set('is_visible', e.target.checked)} /> ظاهر على الموقع</label>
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
