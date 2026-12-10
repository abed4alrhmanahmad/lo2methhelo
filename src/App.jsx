import { Routes, Route, Outlet } from 'react-router-dom'
import ScrollToTop from './components/ScrollToTop'
import Layout from './layouts/Layout'
import Home from './pages/Home'
import Products from './pages/Products'
import ProductDetails from './pages/ProductDetails'
import Offers from './pages/Offers'
import Cart from './pages/Cart'
import Checkout from './pages/Checkout'
import About from './pages/About'
import FAQ from './pages/FAQ'
import Contact from './pages/Contact'
import ShippingReturns from './pages/ShippingReturns'
import PrivacyPolicy from './pages/PrivacyPolicy'
import Terms from './pages/Terms'
import NotFound from './pages/NotFound'

// Customer accounts
import { CustomerAuthProvider } from './context/CustomerAuthContext'
import RequireCustomer from './pages/account/RequireCustomer'
import CustomerLogin from './pages/account/Login'
import Register from './pages/account/Register'
import ForgotPassword from './pages/account/ForgotPassword'
import ResetPassword from './pages/account/ResetPassword'
import AccountLayout from './pages/account/AccountLayout'
import AccountOverview from './pages/account/Overview'
import AccountOrders from './pages/account/Orders'
import AccountOrderDetails from './pages/account/OrderDetails'
import AccountProfile from './pages/account/Profile'
import AccountAddresses from './pages/account/Addresses'
import AccountSecurity from './pages/account/Security'
import './pages/account/account.css'

// Admin
import './admin/admin.css'
import { AdminAuthProvider } from './admin/AdminAuthContext'
import { ToastProvider } from './admin/ui'
import RequireAdmin from './admin/RequireAdmin'
import AdminLayout from './admin/AdminLayout'
import AdminLogin from './admin/pages/Login'
import Dashboard from './admin/pages/Dashboard'
import AdminProducts from './admin/pages/Products'
import AdminCategories from './admin/pages/Categories'
import AdminFaqs from './admin/pages/Faqs'
import AdminOrders from './admin/pages/Orders'
import AdminMessages from './admin/pages/Messages'
import AdminSubscribers from './admin/pages/Subscribers'
import AdminSettings from './admin/pages/Settings'
import AdminSecurity from './admin/pages/Security'
import AdminNotFound from './admin/pages/NotFound'
import MediaLibrary from './admin/pages/MediaLibrary'
import HomepageHero from './admin/pages/HomepageHero'
import PageHeroes from './admin/pages/PageHeroes'
import HomepageBanners from './admin/pages/HomepageBanners'
import HomepageSections from './admin/pages/HomepageSections'
import PageAbout from './admin/pages/PageAbout'
import PageLegal from './admin/pages/PageLegal'
import PageBannerEditor from './admin/pages/PageBanner'

function AdminRoot() {
  return (
    <AdminAuthProvider>
      <ToastProvider>
        <Outlet />
      </ToastProvider>
    </AdminAuthProvider>
  )
}

// Wraps the public site with customer auth (kept entirely separate from AdminRoot).
function PublicRoot() {
  return (
    <CustomerAuthProvider>
      <Outlet />
    </CustomerAuthProvider>
  )
}

export default function App() {
  return (
    <>
      <ScrollToTop />
      <Routes>
        {/* Public site */}
        <Route element={<PublicRoot />}>
          <Route element={<Layout />}>
            <Route path="/" element={<Home />} />
            <Route path="/products" element={<Products />} />
            <Route path="/products/:slug" element={<ProductDetails />} />
            <Route path="/offers" element={<Offers />} />
            <Route path="/cart" element={<Cart />} />
            <Route path="/checkout" element={<Checkout />} />
            <Route path="/about" element={<About />} />
            <Route path="/faq" element={<FAQ />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/shipping-returns" element={<ShippingReturns />} />
            <Route path="/privacy-policy" element={<PrivacyPolicy />} />
            <Route path="/terms" element={<Terms />} />

            {/* Customer auth */}
            <Route path="/login" element={<CustomerLogin />} />
            <Route path="/register" element={<Register />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/reset-password" element={<ResetPassword />} />

            {/* Customer account dashboard (guarded) */}
            <Route element={<RequireCustomer><AccountLayout /></RequireCustomer>}>
              <Route path="/account" element={<AccountOverview />} />
              <Route path="/account/orders" element={<AccountOrders />} />
              <Route path="/account/orders/:id" element={<AccountOrderDetails />} />
              <Route path="/account/profile" element={<AccountProfile />} />
              <Route path="/account/addresses" element={<AccountAddresses />} />
              <Route path="/account/security" element={<AccountSecurity />} />
            </Route>

            <Route path="*" element={<NotFound />} />
          </Route>
        </Route>

        {/* Admin dashboard */}
        <Route path="/admin" element={<AdminRoot />}>
          <Route path="login" element={<AdminLogin />} />
          <Route element={<RequireAdmin><AdminLayout /></RequireAdmin>}>
            <Route index element={<Dashboard />} />
            <Route path="products" element={<AdminProducts />} />
            <Route path="categories" element={<AdminCategories />} />
            <Route path="faqs" element={<AdminFaqs />} />
            <Route path="orders" element={<AdminOrders />} />
            <Route path="messages" element={<AdminMessages />} />
            <Route path="subscribers" element={<AdminSubscribers />} />
            <Route path="settings" element={<AdminSettings />} />
            <Route path="security" element={<AdminSecurity />} />
            <Route path="media" element={<MediaLibrary />} />
            <Route path="page-heroes" element={<PageHeroes />} />
            {/* Homepage manager */}
            <Route path="homepage/hero" element={<HomepageHero />} />
            <Route path="homepage/banners" element={<HomepageBanners />} />
            <Route path="homepage/sections" element={<HomepageSections />} />
            {/* Pages & content */}
            <Route path="pages/about" element={<PageAbout />} />
            <Route path="pages/contact" element={<PageBannerEditor blockKey="page.contact" />} />
            <Route path="pages/products" element={<PageBannerEditor blockKey="page.products" />} />
            <Route path="pages/offers" element={<PageBannerEditor blockKey="page.offers" />} />
            <Route path="pages/terms" element={<PageLegal blockKey="page.terms" />} />
            <Route path="pages/privacy" element={<PageLegal blockKey="page.privacy" />} />
            <Route path="pages/shipping" element={<PageLegal blockKey="page.shipping" />} />
            <Route path="*" element={<AdminNotFound />} />
          </Route>
        </Route>
      </Routes>
    </>
  )
}
