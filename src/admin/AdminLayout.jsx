import { useEffect, useState, useCallback } from 'react'
import { NavLink, Outlet, useNavigate, useLocation } from 'react-router-dom'
import logo from '../assets/images/logo.png'
import { useAdminAuth } from './AdminAuthContext'
import { adminApi } from './adminApi'

const nav = [
  { to: '/admin', label: 'لوحة التحكم', end: true },
  { sep: 'الصفحة الرئيسية' },
  { to: '/admin/homepage/hero', label: 'القسم الرئيسي' },
  { to: '/admin/homepage/banners', label: 'البانرات الترويجية' },
  { to: '/admin/homepage/sections', label: 'إعدادات الأقسام' },
  { to: '/admin/page-heroes', label: 'أقسام الصفحات' },
  { sep: 'المتجر' },
  { to: '/admin/products', label: 'المنتجات' },
  { to: '/admin/categories', label: 'الفئات' },
  { to: '/admin/orders', label: 'الطلبات', badge: 'pending_orders' },
  { sep: 'الصفحات والمحتوى' },
  { to: '/admin/pages/about', label: 'من نحن' },
  { to: '/admin/faqs', label: 'الأسئلة الشائعة' },
  { to: '/admin/pages/contact', label: 'تواصل معنا' },
  { to: '/admin/pages/products', label: 'بانر المنتجات' },
  { to: '/admin/pages/offers', label: 'العروض' },
  { to: '/admin/pages/shipping', label: 'الشحن والإرجاع' },
  { to: '/admin/pages/privacy', label: 'سياسة الخصوصية' },
  { to: '/admin/pages/terms', label: 'الشروط والأحكام' },
  { sep: 'الوسائط والتواصل' },
  { to: '/admin/media', label: 'مكتبة الصور' },
  { to: '/admin/messages', label: 'الرسائل', badge: 'unread_messages' },
  { to: '/admin/subscribers', label: 'المشتركون' },
  { sep: 'الإعدادات' },
  { to: '/admin/settings', label: 'إعدادات الموقع' },
  { to: '/admin/security', label: 'الأمان وكلمة المرور' },
]

export default function AdminLayout() {
  const { admin, logout } = useAdminAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [counts, setCounts] = useState({})
  const [open, setOpen] = useState(false)

  const loadCounts = useCallback(() => {
    adminApi.summary().then(setCounts).catch(() => {})
  }, [])
  useEffect(() => { loadCounts() }, [loadCounts, location.pathname])

  const doLogout = async () => {
    await logout()
    navigate('/admin/login', { replace: true })
  }

  return (
    <div className={`admin${open ? ' nav-open' : ''}`}>
      <aside className="admin-sidebar">
        <div className="admin-brand">
          <img src={logo} alt="لقمة حلو" />
          <div><strong>لقمة حلو</strong><span>لوحة الإدارة</span></div>
        </div>
        {nav.map((item, i) =>
          item.sep ? (
            <div className="admin-nav-sep" key={`s${i}`}>{item.sep}</div>
          ) : (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) => `admin-nav-link${isActive ? ' active' : ''}`}
              onClick={() => setOpen(false)}
            >
              {item.label}
              {item.badge && counts[item.badge] > 0 && (
                <span className="admin-nav-badge">{counts[item.badge]}</span>
              )}
            </NavLink>
          )
        )}
        <div style={{ marginTop: 'auto', paddingTop: 16 }}>
          <button className="ab ab-ghost" style={{ width: '100%', justifyContent: 'center' }} onClick={doLogout}>
            تسجيل الخروج
          </button>
        </div>
      </aside>

      <div className="admin-main">
        <header className="admin-topbar">
          <button className="admin-burger" onClick={() => setOpen((o) => !o)} aria-label="القائمة">☰</button>
          <h1>مرحباً، {admin?.name || 'المدير'}</h1>
          <div className="admin-user">
            <a href="/" target="_blank" rel="noreferrer" className="ab ab-ghost ab-sm">عرض الموقع</a>
          </div>
        </header>
        <div className="admin-content">
          <Outlet context={{ reloadCounts: loadCounts }} />
        </div>
      </div>
    </div>
  )
}
