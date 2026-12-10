import { useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import './Header.css'
import logo from '../assets/images/logo.png'
import { navLinks } from '../data/content'
import { useCart } from '../context/CartContext'
import { useContent } from '../context/ContentContext'
import { useCustomerAuth } from '../context/CustomerAuthContext'
import { SearchIcon, UserIcon, CartIcon } from './Icons'

export default function Header() {
  const [query, setQuery] = useState('')
  const [menuOpen, setMenuOpen] = useState(false)
  const navigate = useNavigate()
  const { count } = useCart()
  const { site } = useContent()
  const { isAuthenticated, customer } = useCustomerAuth()
  const logoSrc = site.logoUrl || logo
  const accountTo = isAuthenticated ? '/account' : '/login'

  const submitSearch = (e) => {
    e.preventDefault()
    const q = query.trim()
    navigate(q ? `/products?search=${encodeURIComponent(q)}` : '/products')
    setMenuOpen(false)
  }

  return (
    <header className="site-header">
      <div className="container header-inner">
        <div className="header-brandnav">
          <Link to="/" className="brand" aria-label="لقمة حلو">
            <img src={logoSrc} alt="لقمة حلو" className="brand-logo" />
          </Link>

          <nav className="main-nav" aria-label="التنقل الرئيسي">
            <ul>
              {navLinks.map((link) => (
                <li key={link.label}>
                  <NavLink
                    to={link.to}
                    end={link.to === '/'}
                    className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
                  >
                    {link.label}
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <div className="header-tools">
          <form className="search-box" onSubmit={submitSearch}>
            <input
              type="text"
              placeholder="البحث عن منتج..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              aria-label="البحث عن منتج"
            />
            <button type="submit" className="search-btn" aria-label="بحث">
              <SearchIcon />
            </button>
          </form>

          <div className="header-actions">
            <Link to={accountTo} className="icon-btn" aria-label={isAuthenticated ? 'حسابي' : 'تسجيل الدخول'} title={isAuthenticated && customer ? customer.name : 'تسجيل الدخول'}>
              <UserIcon />
            </Link>
            <Link to="/cart" className="icon-btn cart-btn" aria-label="سلة التسوق">
              <CartIcon />
              <span className="cart-badge">{count}</span>
            </Link>
            <button
              type="button"
              className="icon-btn menu-toggle"
              aria-label={menuOpen ? 'إغلاق القائمة' : 'فتح القائمة'}
              aria-expanded={menuOpen}
              aria-controls="mobile-nav"
              onClick={() => setMenuOpen((v) => !v)}
            >
              <span className={`burger${menuOpen ? ' open' : ''}`}>
                <span></span><span></span><span></span>
              </span>
            </button>
          </div>
        </div>
      </div>

      {menuOpen && (
        <nav className="mobile-nav" id="mobile-nav" aria-label="قائمة الجوال">
          <ul>
            {navLinks.map((link) => (
              <li key={link.label}>
                <NavLink
                  to={link.to}
                  end={link.to === '/'}
                  className={({ isActive }) => `mobile-link${isActive ? ' active' : ''}`}
                  onClick={() => setMenuOpen(false)}
                >
                  {link.label}
                </NavLink>
              </li>
            ))}
            <li>
              <NavLink
                to={accountTo}
                className={({ isActive }) => `mobile-link${isActive ? ' active' : ''}`}
                onClick={() => setMenuOpen(false)}
              >
                {isAuthenticated ? 'حسابي' : 'تسجيل الدخول'}
              </NavLink>
            </li>
          </ul>
          <form className="mobile-search" onSubmit={submitSearch}>
            <input
              type="text"
              placeholder="البحث عن منتج..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              aria-label="البحث عن منتج"
            />
            <button type="submit" aria-label="بحث"><SearchIcon /></button>
          </form>
        </nav>
      )}
    </header>
  )
}
