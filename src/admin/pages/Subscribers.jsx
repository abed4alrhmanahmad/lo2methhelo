import { useEffect, useState, useCallback } from 'react'
import { adminApi } from '../adminApi'
import { useToast, ConfirmDialog } from '../ui'

export default function AdminSubscribers() {
  const toast = useToast()
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [confirm, setConfirm] = useState(null)

  const load = useCallback(async () => {
    setLoading(true); setError('')
    try { setRows(await adminApi.listSubscribers()) }
    catch (e) { setError(e.message) } finally { setLoading(false) }
  }, [])
  useEffect(() => { load() }, [load])

  const onDelete = async () => {
    try { await adminApi.deleteSubscriber(confirm.id); toast.ok('تم الحذف'); setConfirm(null); load() }
    catch (e) { toast.err(e.message) }
  }
  const exportCsv = () => {
    const csv = ['email,created_at', ...rows.map((r) => `${r.email},${r.created_at}`)].join('\n')
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = 'subscribers.csv'
    a.click()
    URL.revokeObjectURL(a.href)
  }
  const fmt = (s) => new Date(s).toLocaleString('ar', { dateStyle: 'medium', timeStyle: 'short' })

  if (loading) return <div className="admin-loading">جارٍ التحميل...</div>
  if (error) return <div className="admin-error">{error}</div>

  return (
    <>
      <div className="admin-panel">
        <div className="admin-panel-head">
          <h2>مشتركو النشرة ({rows.length})</h2>
          {rows.length > 0 && <button className="ab ab-ghost" onClick={exportCsv}>تصدير CSV</button>}
        </div>
        {rows.length === 0 ? <div className="admin-empty">لا يوجد مشتركون بعد.</div> : (
          <table className="admin-table">
            <thead><tr><th>البريد الإلكتروني</th><th>تاريخ الاشتراك</th><th></th></tr></thead>
            <tbody>
              {rows.map((s) => (
                <tr key={s.id}>
                  <td dir="ltr">{s.email}</td>
                  <td>{fmt(s.created_at)}</td>
                  <td><button className="ab ab-danger ab-sm" onClick={() => setConfirm(s)}>حذف</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
      <ConfirmDialog open={!!confirm} title="حذف المشترك" message={`حذف «${confirm?.email}» من القائمة؟`} confirmLabel="حذف" onConfirm={onDelete} onCancel={() => setConfirm(null)} />
    </>
  )
}
