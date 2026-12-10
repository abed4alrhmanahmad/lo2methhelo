import { useEffect, useState, useCallback } from 'react'
import { adminApi } from '../adminApi'
import { useToast, ConfirmDialog } from '../ui'

export default function AdminMessages() {
  const toast = useToast()
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [confirm, setConfirm] = useState(null)

  const load = useCallback(async () => {
    setLoading(true); setError('')
    try { setRows(await adminApi.listMessages()) }
    catch (e) { setError(e.message) } finally { setLoading(false) }
  }, [])
  useEffect(() => { load() }, [load])

  const toggleRead = async (m) => {
    try {
      await adminApi.markMessageRead(m.id, !m.is_read)
      setRows((r) => r.map((x) => (x.id === m.id ? { ...x, is_read: !m.is_read } : x)))
    } catch (e) { toast.err(e.message) }
  }
  const onDelete = async () => {
    try { await adminApi.deleteMessage(confirm.id); toast.ok('تم الحذف'); setConfirm(null); load() }
    catch (e) { toast.err(e.message) }
  }
  const fmt = (s) => new Date(s).toLocaleString('ar', { dateStyle: 'medium', timeStyle: 'short' })

  if (loading) return <div className="admin-loading">جارٍ التحميل...</div>
  if (error) return <div className="admin-error">{error}</div>

  return (
    <>
      <div className="admin-panel">
        <div className="admin-panel-head"><h2>رسائل التواصل ({rows.length})</h2></div>
        {rows.length === 0 ? <div className="admin-empty">لا توجد رسائل.</div> : (
          <table className="admin-table">
            <thead><tr><th>الاسم</th><th>البريد</th><th>الرسالة</th><th>التاريخ</th><th>الحالة</th><th></th></tr></thead>
            <tbody>
              {rows.map((m) => (
                <tr key={m.id} style={{ fontWeight: m.is_read ? 400 : 700 }}>
                  <td>{m.name}</td>
                  <td dir="ltr">{m.email}</td>
                  <td style={{ whiteSpace: 'normal', maxWidth: 420 }}>{m.message}</td>
                  <td>{fmt(m.created_at)}</td>
                  <td><span className={`badge ${m.is_read ? 'off' : 'pending'}`}>{m.is_read ? 'مقروءة' : 'جديدة'}</span></td>
                  <td style={{ display: 'flex', gap: 8 }}>
                    <button className="ab ab-ghost ab-sm" onClick={() => toggleRead(m)}>{m.is_read ? 'كغير مقروءة' : 'كمقروءة'}</button>
                    <button className="ab ab-danger ab-sm" onClick={() => setConfirm(m)}>حذف</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
      <ConfirmDialog open={!!confirm} title="حذف الرسالة" message="هل أنت متأكد من حذف هذه الرسالة؟" confirmLabel="حذف" onConfirm={onDelete} onCancel={() => setConfirm(null)} />
    </>
  )
}
