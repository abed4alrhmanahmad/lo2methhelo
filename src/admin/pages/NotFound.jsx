import { Link } from 'react-router-dom'

export default function AdminNotFound() {
  return (
    <div className="admin-panel">
      <div className="admin-empty" style={{ padding: '70px 20px' }}>
        <div style={{ fontSize: '3rem', fontWeight: 800, color: 'var(--gold-dark)', marginBottom: 8 }}>404</div>
        <h2 style={{ marginBottom: 8 }}>الصفحة غير موجودة</h2>
        <p style={{ marginBottom: 22 }}>الرابط الذي طلبته داخل لوحة الإدارة غير متاح.</p>
        <Link to="/admin" className="ab ab-gold" style={{ textDecoration: 'none' }}>
          العودة إلى لوحة التحكم
        </Link>
      </div>
    </div>
  )
}
