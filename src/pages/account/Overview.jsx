import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { customerApi } from '../../api/customerApi'
import { Loader } from '../../components/Loader'
import { CURRENCY } from '../../data/content'
import { STATUS_LABELS } from './orderStatus'

export default function Overview() {
  const [data, setData] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    customerApi.dashboard()
      .then((d) => { if (active) setData(d) })
      .catch((e) => { if (active) setError(e.message || 'تعذّر تحميل البيانات') })
    return () => { active = false }
  }, [])

  if (error) return <div className="admin-error">{error}</div>
  if (!data) return <Loader />

  const { stats, recentOrders, mostRecent } = data
  const fmtDate = (s) => new Date(s).toLocaleDateString('ar', { dateStyle: 'medium' })

  return (
    <div className="account-section">
      <h2 className="account-h2">أهلاً {data.name} 👋</h2>

      <div className="account-stats">
        <div className="account-stat"><span className="as-num">{stats.total}</span><span className="as-label">إجمالي الطلبات</span></div>
        <div className="account-stat"><span className="as-num">{stats.active}</span><span className="as-label">طلبات نشطة</span></div>
        <div className="account-stat"><span className="as-num">{stats.completed}</span><span className="as-label">طلبات مكتملة</span></div>
        <div className="account-stat"><span className="as-num">{stats.cancelled}</span><span className="as-label">طلبات ملغاة</span></div>
      </div>

      {mostRecent && (
        <div className="account-card">
          <div className="account-card-head">
            <h3>أحدث طلب</h3>
            <Link to={`/account/orders/${mostRecent.id}`} className="auth-link">عرض التفاصيل</Link>
          </div>
          <div className="recent-order-row">
            <span dir="ltr">{mostRecent.order_no}</span>
            <span className={`badge ${mostRecent.status}`}>{STATUS_LABELS[mostRecent.status]}</span>
            <span>{fmtDate(mostRecent.created_at)}</span>
            <strong>{mostRecent.subtotal} {CURRENCY}</strong>
          </div>
        </div>
      )}

      <div className="account-card">
        <div className="account-card-head"><h3>نشاط الطلبات الأخير</h3></div>
        {recentOrders.length === 0 ? (
          <div className="account-empty">
            <p>لا توجد طلبات بعد.</p>
            <Link to="/products" className="btn-gold">ابدأ التسوق</Link>
          </div>
        ) : (
          <ul className="recent-orders">
            {recentOrders.map((o) => (
              <li key={o.id}>
                <Link to={`/account/orders/${o.id}`} className="recent-order-row">
                  <span dir="ltr">{o.order_no}</span>
                  <span className={`badge ${o.status}`}>{STATUS_LABELS[o.status]}</span>
                  <span>{fmtDate(o.created_at)}</span>
                  <strong>{o.subtotal} {CURRENCY}</strong>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="account-quicklinks">
        <Link to="/account/orders" className="btn-outline-dark">طلباتي</Link>
        <Link to="/account/profile" className="btn-outline-dark">ملفي الشخصي</Link>
        <Link to="/account/addresses" className="btn-outline-dark">عناويني</Link>
      </div>
    </div>
  )
}
