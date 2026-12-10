import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import PageBanner from '../../components/PageBanner'
import PasswordField from './PasswordField'
import { useCustomerAuth } from '../../context/CustomerAuthContext'

export default function Login() {
  const { login } = useCustomerAuth()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const redirect = params.get('redirect') || '/account'

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [remember, setRemember] = useState(false)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    if (submitting) return
    setError('')
    if (!email.trim() || !password) { setError('يرجى إدخال البريد الإلكتروني وكلمة المرور.'); return }
    setSubmitting(true)
    try {
      await login({ email: email.trim(), password, remember })
      navigate(decodeURIComponent(redirect), { replace: true })
    } catch (ex) {
      setError(ex.status === 401 ? 'البريد الإلكتروني أو كلمة المرور غير صحيحة.' : (ex.message || 'تعذّر تسجيل الدخول.'))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <>
      <PageBanner title="تسجيل الدخول" subtitle="ادخل إلى حسابك لمتابعة طلباتك" crumbs={[{ label: 'تسجيل الدخول' }]} />
      <div className="container page auth-page">
        <form className="auth-card" onSubmit={submit} noValidate>
          <h2 className="auth-title">مرحباً بعودتك</h2>
          {error && <div className="auth-alert error" role="alert">{error}</div>}

          <div className="field">
            <label>البريد الإلكتروني <span className="req">*</span></label>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" dir="ltr" autoComplete="email" />
          </div>

          <PasswordField label="كلمة المرور" value={password} onChange={setPassword} placeholder="••••••••" autoComplete="current-password" required />

          <div className="auth-row">
            <label className="auth-check">
              <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} />
              <span>تذكّرني</span>
            </label>
            <Link to="/forgot-password" className="auth-link">نسيت كلمة المرور؟</Link>
          </div>

          <button type="submit" className="btn-gold btn-block" disabled={submitting}>
            {submitting ? 'جارٍ الدخول...' : 'تسجيل الدخول'}
          </button>

          <p className="auth-foot">
            ليس لديك حساب؟ <Link to="/register" className="auth-link">إنشاء حساب جديد</Link>
          </p>
        </form>
      </div>
    </>
  )
}
