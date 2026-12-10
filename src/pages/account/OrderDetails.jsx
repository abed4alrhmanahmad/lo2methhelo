import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { customerApi } from '../../api/customerApi'
import { Loader } from '../../components/Loader'
import { CURRENCY } from '../../data/content'
import { STATUS_LABELS, PAYMENT_LABELS } from './orderStatus'

export default function OrderDetails() {
  const { id } = useParams()
  const [order, setOrder] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    customerApi.getOrder(id)
      .then((d) => { if (active) setOrder(d) })
      .catch((e) => { if (active) setError(e.status === 404 ? 'لم يتم العثور على الطلب' : (e.message || 'تعذّر تحميل الطلب')) })
    return () => { active = false }
  }, [id])

  if (error) return (
    <div className="account-section">
      <div className="admin-error">{error}</div>
      <Link to="/account/orders" className="auth-link">العودة إلى طلباتي</Link>
    </div>
  )
  if (!order) return <Loader />

  const fmtDate = (s) => new Date(s).toLocaleString('ar', { dateStyle: 'medium', timeStyle: 'short' })

  return (
    <div className="account-section">
      <div className="account-card-head">
        <h2 className="account-h2">الطلب <span dir="ltr">{order.order_no}</span></h2>
        <Link to="/account/orders" className="auth-link">كل الطلبات</Link>
      </div>

      <div className="order-detail-head">
        <span className={`badge ${order.status}`}>{STATUS_LABELS[order.status]}</span>
        <span>{fmtDate(order.created_at)}</span>
      </div>

      <div className="account-card">
        <h3>المنتجات</h3>
        <div className="order-items">
          {order.items.map((it) => (
            <div className="order-item" key={it.id}>
              {it.image_url
                ? <img src={it.image_url} alt={it.product_name} />
                : <div className="order-item-noimg" aria-hidden="true" />}
              <div className="order-item-info">
                <span className="oi-name">{it.product_name}</span>
                <span className="oi-qty">{it.qty} × {it.price} {CURRENCY}</span>
              </div>
              <strong className="oi-total">{it.line_total} {CURRENCY}</strong>
            </div>
          ))}
        </div>
        <div className="order-totals">
          <div className="summary-row"><span>المجموع الفرعي</span><span>{order.subtotal} {CURRENCY}</span></div>
          <div className="summary-row"><span>الشحن</span><span className="muted">يُحدّد حسب المنطقة</span></div>
          <div className="summary-row total"><span>الإجمالي</span><span>{order.subtotal} {CURRENCY}</span></div>
        </div>
      </div>

      <div className="account-card">
        <h3>معلومات التوصيل</h3>
        <div className="order-info-grid">
          <div><span className="oi-label">الاسم</span><span>{order.customer_name}</span></div>
          <div><span className="oi-label">الهاتف</span><span dir="ltr">{order.phone}</span></div>
          <div><span className="oi-label">المدينة</span><span>{order.city}</span></div>
          <div><span className="oi-label">العنوان</span><span>{order.address}</span></div>
          <div><span className="oi-label">طريقة الدفع</span><span>{PAYMENT_LABELS[order.payment_method] || order.payment_method}</span></div>
          {order.notes && <div><span className="oi-label">ملاحظات</span><span>{order.notes}</span></div>}
        </div>
      </div>

      <div className="account-card order-help">
        <p>لإلغاء الطلب أو تعديله، يرجى <Link to="/contact" className="auth-link">التواصل معنا</Link> وسيساعدك فريقنا.</p>
      </div>
    </div>
  )
}
