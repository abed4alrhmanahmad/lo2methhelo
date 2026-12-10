import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { customerApi } from '../../api/customerApi'
import { Loader } from '../../components/Loader'
import { CURRENCY } from '../../data/content'
import { STATUS_LABELS, PAYMENT_LABELS } from './orderStatus'

export default function Orders() {
  const [orders, setOrders] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    customerApi.listOrders()
      .then((d) => { if (active) setOrders(d) })
      .catch((e) => { if (active) setError(e.message || 'تعذّر تحميل الطلبات') })
    return () => { active = false }
  }, [])

  if (error) return <div className="admin-error">{error}</div>
  if (!orders) return <Loader />

  const fmtDate = (s) => new Date(s).toLocaleDateString('ar', { dateStyle: 'medium' })

  return (
    <div className="account-section">
      <h2 className="account-h2">طلباتي</h2>

      {orders.length === 0 ? (
        <div className="account-empty">
          <p>لم تقم بأي طلب بعد.</p>
          <Link to="/products" className="btn-gold">تصفّح المنتجات</Link>
        </div>
      ) : (
        <div className="orders-list">
          {orders.map((o) => (
            <Link key={o.id} to={`/account/orders/${o.id}`} className="order-card">
              <div className="order-card-main">
                <span className="order-no" dir="ltr">{o.order_no}</span>
                <span className="order-date">{fmtDate(o.created_at)}</span>
              </div>
              <div className="order-card-meta">
                <span>{o.item_count} صنف</span>
                <span>{PAYMENT_LABELS[o.payment_method] || o.payment_method}</span>
                <span>{o.city}</span>
              </div>
              <div className="order-card-foot">
                <span className={`badge ${o.status}`}>{STATUS_LABELS[o.status]}</span>
                <strong>{o.subtotal} {CURRENCY}</strong>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
