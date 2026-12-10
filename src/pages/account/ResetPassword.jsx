import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import PageBanner from '../../components/PageBanner'
import PasswordField from './PasswordField'
import { customerApi } from '../../api/customerApi'

export default function ResetPassword() {
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const [token, setToken] = useState(params.get('token') || '')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState('')
  const [status, setStatus] = useState('idle') // idle | loading | done

  const validate = () => {
    const e = {}
    if (!token.trim()) e.token = 'رمز إعادة التعيين مطلوب'
    if (password.length < 8) e.password = 'كلمة المرور يجب أن تكون 8 أحرف على الأقل'
    else if (!/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) e.password = 'يجب أن تحتوي على أحرف وأرقام'
    if (confirmPassword !== password) e.confirmPassword = 'كلمتا المرور غير متطابقتين'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const submit = async (ev) => {
    ev.preventDefault()
    if (status === 'loading') return
    setServerError('')
    if (!validate()) return
    setStatus('loading')
    try {
      await customerApi.resetPassword({ token: token.trim(), password, confirmPassword })
      setStatus('done')
      setTimeout(() => navigate('/login', { replace: true }), 2500)
    } catch (ex) {
      setStatus('idle')
      setServerError(ex.status === 400 ? 'رمز إعادة التعيين غير صالح أو منتهي الصلاحية.' : (ex.message || 'تعذّر إعادة التعيين.'))
    }
  }

  return (
    <>
      <PageBanner title="إعادة تعيين كلمة المرور" crumbs={[{ label: 'إعادة التعيين' }]} />
      <div className="container page auth-page">
        <form className="auth-card" onSubmit={submit} noValidate>
          <h2 className="auth-title">كلمة مرور جديدة</h2>

          {status === 'done' ? (
            <>
              <div className="auth-alert success">تم تغيير كلمة المرور بنجاح. سيتم تحويلك لتسجيل الدخول...</div>
              <p className="auth-foot"><Link to="/login" className="auth-link">تسجيل الدخول الآن</Link></p>
            </>
          ) : (
            <>
              {serverError && <div className="auth-alert error" role="alert">{serverError}</div>}
              <div className={`field${errors.token ? ' invalid' : ''}`}>
                <label>رمز إعادة التعيين <span className="req">*</span></label>
                <input value={token} onChange={(e) => setToken(e.target.value)} placeholder="الصق الرمز هنا" dir="ltr" />
                {errors.token && <span className="error-text">{errors.token}</span>}
              </div>
              <PasswordField label="كلمة المرور الجديدة" value={password} onChange={setPassword} error={errors.password} placeholder="8 أحرف على الأقل، أحرف وأرقام" autoComplete="new-password" required />
              <PasswordField label="تأكيد كلمة المرور" value={confirmPassword} onChange={setConfirmPassword} error={errors.confirmPassword} placeholder="أعد إدخال كلمة المرور" autoComplete="new-password" required />
              <button type="submit" className="btn-gold btn-block" disabled={status === 'loading'}>
                {status === 'loading' ? 'جارٍ الحفظ...' : 'تعيين كلمة المرور'}
              </button>
              <p className="auth-foot"><Link to="/login" className="auth-link">العودة لتسجيل الدخول</Link></p>
            </>
          )}
        </form>
      </div>
    </>
  )
}
