import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { adminApi } from '../adminApi'

const cards = [
  { key: 'products', label: 'المنتجات', to: '/admin/products' },
  { key: 'categories', label: 'الفئات', to: '/admin/categories' },
  { key: 'faqs', label: 'الأسئلة الشائعة', to: '/admin/faqs' },
  { key: 'orders', label: 'إجمالي الطلبات', to: '/admin/orders' },
  { key: 'pending_orders', label: 'طلبات قيد الانتظار', to: '/admin/orders' },
  { key: 'unread_messages', label: 'رسائل غير مقروءة', to: '/admin/messages' },
  { key: 'subscribers', label: 'المشتركون', to: '/admin/subscribers' },
]

export default function Dashboard() {
  const [data, setData] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    adminApi.summary().then(setData).catch((e) => setError(e.message))
  }, [])

  if (error) return <div className="admin-error">{error}</div>
  if (!data) return <div className="admin-loading">جارٍ التحميل...</div>

  return (
    <>
      <div className="admin-stat-grid">
        {cards.map((c) => (
          <Link key={c.key} to={c.to} className="admin-stat">
            <div className="n">{data[c.key] ?? 0}</div>
            <div className="l">{c.label}</div>
          </Link>
        ))}
      </div>
      <div className="admin-panel">
        <div className="admin-panel-head"><h2>إجراءات سريعة</h2></div>
        <div style={{ padding: 20, display: 'flex', gap: 12, flexWrap: 'wrap' }}>
          <Link className="ab ab-gold" to="/admin/products">إضافة / تعديل المنتجات</Link>
          <Link className="ab ab-ghost" to="/admin/orders">مراجعة الطلبات</Link>
          <Link className="ab ab-ghost" to="/admin/settings">تحديث معلومات الموقع</Link>
        </div>
      </div>
    </>
  )
}
