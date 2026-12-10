import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import PageBanner from '../../components/PageBanner'
import PasswordField from './PasswordField'
import { useCustomerAuth } from '../../context/CustomerAuthContext'

const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const phoneRe = /^[0-9+\s-]{6,}$/

export default function Register() {
  const { register } = useCustomerAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', confirmPassword: '' })
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const set = (k, v) => {
    setForm((f) => ({ ...f, [k]: v }))
    if (errors[k]) setErrors((e) => ({ ...e, [k]: undefined }))
  }

  const validate = () => {
    const e = {}
    if (!form.name.trim()) e.name = 'الاسم مطلوب'
    if (!emailRe.test(form.email.trim())) e.email = 'بريد إلكتروني غير صالح'
    if (!phoneRe.test(form.phone.trim())) e.phone = 'رقم هاتف غير صالح'
    if (form.password.length < 8) e.password = 'كلمة المرور يجب أن تكون 8 أحرف على الأقل'
    else if (!/[A-Za-z]/.test(form.password) || !/[0-9]/.test(form.password)) e.password = 'يجب أن تحتوي على أحرف وأرقام'
    if (form.confirmPassword !== form.password) e.confirmPassword = 'كلمتا المرور غير متطابقتين'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const submit = async (ev) => {
    ev.preventDefault()
    if (submitting) return
    setServerError('')
    if (!validate()) return
    setSubmitting(true)
    try {
      await register({
        name: form.name.trim(), email: form.email.trim(), phone: form.phone.trim(),
        password: form.password, confirmPassword: form.confirmPassword,
      })
      navigate('/account', { replace: true })
    } catch (ex) {
      if (ex.status === 409) setServerError('يوجد حساب مسجّل بهذا البريد الإلكتروني بالفعل.')
      else setServerError(ex.message || 'تعذّر إنشاء الحساب.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <>
      <PageBanner title="إنشاء حساب" subtitle="أنشئ حسابك لتتبع طلباتك وحفظ عناوينك" crumbs={[{ label: 'إنشاء حساب' }]} />
      <div className="container page auth-page">
        <form className="auth-card" onSubmit={submit} noValidate>
          <h2 className="auth-title">حساب جديد</h2>
          {serverError && <div className="auth-alert error" role="alert">{serverError}</div>}

          <div className={`field${errors.name ? ' invalid' : ''}`}>
            <label>الاسم الكامل <span className="req">*</span></label>
            <input value={form.name} onChange={(e) => set('name', e.target.value)} placeholder="أدخل اسمك" autoComplete="name" />
            {errors.name && <span className="error-text">{errors.name}</span>}
          </div>

          <div className={`field${errors.email ? ' invalid' : ''}`}>
            <label>البريد الإلكتروني <span className="req">*</span></label>
            <input type="email" value={form.email} onChange={(e) => set('email', e.target.value)} placeholder="you@example.com" dir="ltr" autoComplete="email" />
            {errors.email && <span className="error-text">{errors.email}</span>}
          </div>

          <div className={`field${errors.phone ? ' invalid' : ''}`}>
            <label>رقم الهاتف <span className="req">*</span></label>
            <input value={form.phone} onChange={(e) => set('phone', e.target.value)} placeholder="+961 ..." inputMode="tel" dir="ltr" autoComplete="tel" />
            {errors.phone && <span className="error-text">{errors.phone}</span>}
          </div>

          <PasswordField label="كلمة المرور" value={form.password} onChange={(v) => set('password', v)} error={errors.password} placeholder="8 أحرف على الأقل، أحرف وأرقام" autoComplete="new-password" required />
          <PasswordField label="تأكيد كلمة المرور" value={form.confirmPassword} onChange={(v) => set('confirmPassword', v)} error={errors.confirmPassword} placeholder="أعد إدخال كلمة المرور" autoComplete="new-password" required />

          <button type="submit" className="btn-gold btn-block" disabled={submitting}>
            {submitting ? 'جارٍ الإنشاء...' : 'إنشاء الحساب'}
          </button>

          <p className="auth-foot">
            لديك حساب بالفعل؟ <Link to="/login" className="auth-link">تسجيل الدخول</Link>
          </p>
        </form>
      </div>
    </>
  )
}
