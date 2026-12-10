import { useEffect, useState } from 'react'
import { customerApi } from '../../api/customerApi'
import { useCustomerAuth } from '../../context/CustomerAuthContext'
import { Loader } from '../../components/Loader'

const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const phoneRe = /^[0-9+\s-]{6,}$/

export default function Profile() {
  const { setCustomer } = useCustomerAuth()
  const [form, setForm] = useState(null)
  const [errors, setErrors] = useState({})
  const [msg, setMsg] = useState(null) // {type, text}
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    let active = true
    customerApi.getProfile()
      .then((p) => { if (active) setForm({ name: p.name || '', email: p.email || '', phone: p.phone || '' }) })
      .catch((e) => { if (active) setMsg({ type: 'error', text: e.message || 'تعذّر تحميل الملف' }) })
    return () => { active = false }
  }, [])

  if (!form) return msg ? <div className="admin-error">{msg.text}</div> : <Loader />

  const set = (k, v) => {
    setForm((f) => ({ ...f, [k]: v }))
    if (errors[k]) setErrors((e) => ({ ...e, [k]: undefined }))
    setMsg(null)
  }

  const submit = async (ev) => {
    ev.preventDefault()
    if (saving) return
    const e = {}
    if (!form.name.trim()) e.name = 'الاسم مطلوب'
    if (!emailRe.test(form.email.trim())) e.email = 'بريد إلكتروني غير صالح'
    if (!phoneRe.test(form.phone.trim())) e.phone = 'رقم هاتف غير صالح'
    setErrors(e)
    if (Object.keys(e).length) return
    setSaving(true)
    setMsg(null)
    try {
      const updated = await customerApi.updateProfile({
        name: form.name.trim(), email: form.email.trim(), phone: form.phone.trim(),
      })
      setCustomer((c) => (c ? { ...c, name: updated.name, email: updated.email, phone: updated.phone } : c))
      setMsg({ type: 'success', text: 'تم حفظ التغييرات بنجاح.' })
    } catch (ex) {
      if (ex.status === 409) setMsg({ type: 'error', text: 'هذا البريد الإلكتروني مستخدم في حساب آخر.' })
      else setMsg({ type: 'error', text: ex.message || 'تعذّر حفظ التغييرات.' })
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="account-section">
      <h2 className="account-h2">ملفي الشخصي</h2>
      <form className="account-card" onSubmit={submit} noValidate>
        {msg && <div className={`auth-alert ${msg.type}`} role="alert">{msg.text}</div>}
        <div className={`field${errors.name ? ' invalid' : ''}`}>
          <label>الاسم الكامل <span className="req">*</span></label>
          <input value={form.name} onChange={(e) => set('name', e.target.value)} />
          {errors.name && <span className="error-text">{errors.name}</span>}
        </div>
        <div className={`field${errors.email ? ' invalid' : ''}`}>
          <label>البريد الإلكتروني <span className="req">*</span></label>
          <input type="email" value={form.email} onChange={(e) => set('email', e.target.value)} dir="ltr" />
          {errors.email && <span className="error-text">{errors.email}</span>}
        </div>
        <div className={`field${errors.phone ? ' invalid' : ''}`}>
          <label>رقم الهاتف <span className="req">*</span></label>
          <input value={form.phone} onChange={(e) => set('phone', e.target.value)} dir="ltr" inputMode="tel" />
          {errors.phone && <span className="error-text">{errors.phone}</span>}
        </div>
        <button type="submit" className="btn-gold" disabled={saving}>
          {saving ? 'جارٍ الحفظ...' : 'حفظ التغييرات'}
        </button>
      </form>
    </div>
  )
}
