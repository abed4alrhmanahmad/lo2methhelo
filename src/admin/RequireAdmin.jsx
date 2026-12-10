import { Navigate, useLocation } from 'react-router-dom'
import { useAdminAuth } from './AdminAuthContext'

export default function RequireAdmin({ children }) {
  const { admin, checking } = useAdminAuth()
  const location = useLocation()

  if (checking) {
    return <div className="admin-loading" style={{ minHeight: '100vh' }}>جارٍ التحقق...</div>
  }
  if (!admin) {
    return <Navigate to="/admin/login" replace state={{ from: location.pathname }} />
  }
  return children
}
