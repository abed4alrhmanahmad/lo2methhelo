import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import PageBanner from '../../components/PageBanner'
import { useCustomerAuth } from '../../context/CustomerAuthContext'
import { UserIcon, CartIcon, MapPinIcon, EnvelopeIcon } from '../../components/Icons'

const links = [
  { to: '/account', label: 'نظرة عامة', end: true, Icon: UserIcon },
  { to: '/account/orders', label: 'طلباتي', Icon: CartIcon },
  { to: '/account/addresses', label: 'عناويني', Icon: MapPinIcon },
  { to: '/account/profile', label: 'ملفي الشخصي', Icon: UserIcon },
  { to: '/account/security', label: 'الأمان', Icon: EnvelopeIcon },
]

export default function AccountLayout() {
  const { customer, logout } = useCustomerAuth()
  const navigate = useNavigate()

  const doLogout = async () => {
    await logout()
    navigate('/', { replace: true })
  }

  return (
    <>
      <PageBanner
        title="حسابي"
        subtitle={customer ? `مرحباً ${customer.name}` : ''}
        crumbs={[{ label: 'حسابي' }]}
      />
      <div className="container page account-page">
        <aside className="account-sidebar">
          <nav className="account-nav">
            {links.map(({ to, label, end, Icon }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={({ isActive }) => `account-nav-link${isActive ? ' active' : ''}`}
              >
                <Icon size={18} />
                <span>{label}</span>
              </NavLink>
            ))}
            <button type="button" className="account-nav-link account-logout" onClick={doLogout}>
              <span>تسجيل الخروج</span>
            </button>
          </nav>
        </aside>
        <section className="account-content">
          <Outlet />
        </section>
      </div>
    </>
  )
}
