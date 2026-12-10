import { useState } from 'react'
import { Link } from 'react-router-dom'
import PageBanner from '../../components/PageBanner'
import { customerApi } from '../../api/customerApi'

const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export default function ForgotPassword() {
  const [email, setEmail] = useState('')
  const [status, setStatus] = useState('idle') // idle | loading | done | error
  const [devToken, setDevToken] = useState('')

  const submit = async (e) => {
    e.preventDefault()
    if (status === 'loading') return
    if (!emailRe.test(email.trim())) { setStatus('error'); return }
    setStatus('loading')
    try {
      const res = await customerApi.forgotPassword({ email: email.trim() })
      // In development the backend returns a token so the flow is testable (no mailer).
      setDevToken(res?.devToken || '')
      setStatus('done')
    } catch {
      setStatus('done') // generic — never reveal whether the email exists
    }
  }

  return (
    <>
      <PageBanner title="استعادة كلمة المرور" subtitle="أدخل بريدك الإلكتروني لإعادة تعيين كلمة المرور" crumbs={[{ label: 'استعادة كلمة المرور' }]} />
      <div className="container page auth-page">
        <form className="auth-card" onSubmit={submit} noValidate>
          <h2 className="auth-title">نسيت كلمة المرور</h2>

          {status === 'done' ? (
            <>
              <div className="auth-alert success">
                إذا كان هناك حساب مرتبط بهذا البريد، فستصلك تعليمات إعادة التعيين قريباً.
              </div>
              {devToken && (
                <div className="auth-alert" style={{ wordBreak: 'break-all' }}>
                  <strong>وضع التطوير:</strong> لا يوجد مزوّد بريد مُفعّل بعد. استخدم رمز إعادة التعيين التالي في صفحة
                  {' '}<Link to={`/reset-password?token=${devToken}`} className="auth-link">إعادة التعيين</Link>:
                  <br /><code dir="ltr">{devToken}</code>
                </div>
              )}
              <p className="auth-foot"><Link to="/login" className="auth-link">العودة لتسجيل الدخول</Link></p>
            </>
          ) : (
            <>
              {status === 'error' && <div className="auth-alert error">يرجى إدخال بريد إلكتروني صالح.</div>}
              <div className="field">
                <label>البريد الإلكتروني <span className="req">*</span></label>
                <input type="email" value={email} onChange={(e) => { setEmail(e.target.value); if (status === 'error') setStatus('idle') }} placeholder="you@example.com" dir="ltr" autoComplete="email" />
              </div>
              <button type="submit" className="btn-gold btn-block" disabled={status === 'loading'}>
                {status === 'loading' ? 'جارٍ الإرسال...' : 'إرسال رابط إعادة التعيين'}
              </button>
              <p className="auth-foot">
                تذكّرت كلمة المرور؟ <Link to="/login" className="auth-link">تسجيل الدخول</Link>
              </p>
            </>
          )}
        </form>
      </div>
    </>
  )
}
