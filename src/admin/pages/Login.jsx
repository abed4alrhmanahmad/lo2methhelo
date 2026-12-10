import { useState } from 'react'
import { useNavigate, useLocation, Navigate } from 'react-router-dom'
import logo from '../../assets/images/logo.png'
import { useAdminAuth } from '../AdminAuthContext'

export default function Login() {
  const { admin, checking, login } = useAdminAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  if (!checking && admin) {
    return <Navigate to={location.state?.from || '/admin'} replace />
  }

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    setBusy(true)
    try {
      await login(email.trim(), password)
      navigate(location.state?.from || '/admin', { replace: true })
    } catch (ex) {
      setError(ex.message || 'تعذّر تسجيل الدخول')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="admin">
      <div className="admin-login">
        <form className="admin-login-card" onSubmit={submit}>
          <img src={logo} alt="لقمة حلو" />
          <h1>لوحة الإدارة</h1>
          <p className="sub">سجّل الدخول لإدارة محتوى الموقع</p>
          {error && <div className="admin-error" style={{ marginBottom: 16 }}>{error}</div>}
          <div className="admin-form">
            <div className="afield">
              <label>البريد الإلكتروني</label>
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="username" required />
            </div>
            <div className="afield">
              <label>كلمة المرور</label>
              <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" required />
            </div>
            <button type="submit" className="ab ab-gold" style={{ justifyContent: 'center' }} disabled={busy}>
              {busy ? 'جارٍ الدخول...' : 'تسجيل الدخول'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
