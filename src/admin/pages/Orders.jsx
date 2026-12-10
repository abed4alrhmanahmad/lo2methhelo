import { useEffect, useState, useCallback } from 'react'
import { adminApi } from '../adminApi'
import { useToast } from '../ui'
import { CURRENCY } from '../../data/content'

const STATUS = {
  pending: 'قيد الانتظار', confirmed: 'مؤكد', delivered: 'تم التوصيل', cancelled: 'ملغى',
}
const PAYMENT = { cod: 'الدفع عند الاستلام', card: 'بطاقة ائتمان', wallet: 'محفظة إلكترونية' }

export default function AdminOrders() {
  const toast = useToast()
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [detail, setDetail] = useState(null)

  const load = useCallback(async () => {
    setLoading(true); setError('')
    try { setRows(await adminApi.listOrders()) }
    catch (e) { setError(e.message) } finally { setLoading(false) }
  }, [])
  useEffect(() => { load() }, [load])

  const openDetail = async (id) => {
    try { setDetail(await adminApi.getOrder(id)) } catch (e) { toast.err(e.message) }
  }

  const changeStatus = async (id, status) => {
    try {
      const updated = await adminApi.setOrderStatus(id, status)
      toast.ok('تم تحديث حالة الطلب')
      setRows((r) => r.map((o) => (o.id === id ? { ...o, status: updated.status } : o)))
      setDetail((d) => (d && d.id === id ? { ...d, status: updated.status } : d))
    } catch (e) { toast.err(e.message) }
  }

  const fmtDate = (s) => new Date(s).toLocaleString('ar', { dateStyle: 'medium', timeStyle: 'short' })

  if (loading) return <div className="admin-loading">جارٍ التحميل...</div>
  if (error) return <div className="admin-error">{error}</div>

  return (
    <>
      <div className="admin-panel">
        <div className="admin-panel-head"><h2>الطلبات ({rows.length})</h2></div>
        {rows.length === 0 ? <div className="admin-empty">لا توجد طلبات بعد.</div> : (
          <table className="admin-table">
            <thead><tr><th>رقم الطلب</th><th>العميل</th><th>المدينة</th><th>الأصناف</th><th>الإجمالي</th><th>التاريخ</th><th>الحالة</th><th></th></tr></thead>
            <tbody>
              {rows.map((o) => (
                <tr key={o.id}>
                  <td dir="ltr">{o.order_no}</td>
                  <td>
                    {o.customer_name}{' '}
                    <span className={`badge ${o.is_registered ? 'confirmed' : 'pending'}`} style={{ fontSize: '0.7rem' }}>
                      {o.is_registered ? 'عميل مسجّل' : 'زائر'}
                    </span>
                  </td>
                  <td>{o.city}</td>
                  <td className="num">{o.item_count}</td>
                  <td className="num">{o.subtotal} {CURRENCY}</td>
                  <td>{fmtDate(o.created_at)}</td>
                  <td><span className={`badge ${o.status}`}>{STATUS[o.status]}</span></td>
                  <td><button className="ab ab-ghost ab-sm" onClick={() => openDetail(o.id)}>تفاصيل</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {detail && (
        <div className="admin-modal-overlay" onMouseDown={(e) => { if (e.target === e.currentTarget) setDetail(null) }}>
          <div className="admin-modal" style={{ maxWidth: 620, maxHeight: '90vh', overflowY: 'auto' }}>
            <h3>الطلب {detail.order_no}</h3>
            <div style={{ display: 'grid', gap: 6, marginBottom: 16, fontSize: '0.9rem' }}>
              <div>
                <strong>العميل:</strong> {detail.customer_name}{' '}
                <span className={`badge ${detail.is_registered ? 'confirmed' : 'pending'}`} style={{ fontSize: '0.7rem' }}>
                  {detail.is_registered ? 'عميل مسجّل' : 'زائر'}
                </span>
              </div>
              {detail.is_registered && detail.account_email && (
                <div><strong>حساب العميل:</strong> <span dir="ltr">{detail.account_email}</span></div>
              )}
              <div><strong>الهاتف:</strong> <span dir="ltr">{detail.phone}</span></div>
              <div><strong>المدينة:</strong> {detail.city}</div>
              <div><strong>العنوان:</strong> {detail.address}</div>
              {detail.notes && <div><strong>ملاحظات:</strong> {detail.notes}</div>}
              <div><strong>طريقة الدفع:</strong> {PAYMENT[detail.payment_method] || detail.payment_method}</div>
            </div>
            <table className="admin-table" style={{ marginBottom: 16 }}>
              <thead><tr><th>المنتج</th><th>السعر</th><th>الكمية</th><th>الإجمالي</th></tr></thead>
              <tbody>
                {detail.items.map((it) => (
                  <tr key={it.id}>
                    <td style={{ whiteSpace: 'normal' }}>{it.product_name}</td>
                    <td className="num">{it.price} {CURRENCY}</td>
                    <td className="num">{it.qty}</td>
                    <td className="num">{it.line_total} {CURRENCY}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div style={{ fontWeight: 800, marginBottom: 18 }}>الإجمالي: {detail.subtotal} {CURRENCY}</div>
            <div className="afield" style={{ maxWidth: 260 }}>
              <label>حالة الطلب</label>
              <select value={detail.status} onChange={(e) => changeStatus(detail.id, e.target.value)}>
                {Object.entries(STATUS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
            </div>
            <div className="admin-form-actions">
              <button className="ab ab-ghost" onClick={() => setDetail(null)}>إغلاق</button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
