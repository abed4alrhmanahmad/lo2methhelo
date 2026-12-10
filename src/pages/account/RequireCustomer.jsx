import { Navigate, useLocation } from 'react-router-dom'
import { useCustomerAuth } from '../../context/CustomerAuthContext'
import { Loader } from '../../components/Loader'

// Client-side guard. The backend independently enforces auth on every
// /customer/* endpoint, so this is only for UX/redirect — never the security boundary.
export default function RequireCustomer({ children }) {
  const { isAuthenticated, loading } = useCustomerAuth()
  const location = useLocation()

  if (loading) return <div className="container page"><Loader /></div>
  if (!isAuthenticated) {
    const redirect = encodeURIComponent(location.pathname + location.search)
    return <Navigate to={`/login?redirect=${redirect}`} replace />
  }
  return children
}
