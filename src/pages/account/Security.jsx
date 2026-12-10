import { useState } from 'react'
import { customerApi } from '../../api/customerApi'
import PasswordField from './PasswordField'

export default function Security() {
  const [form, setForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' })
  const [errors, setErrors] = useState({})
  const [msg, setMsg] = useState(null)
  const [saving, setSaving] = useState(false)

  const set = (k, v) => {
    setForm((f) => ({ ...f, [k]: v }))
    if (errors[k]) setErrors((e) => ({ ...e, [k]: undefined }))
    setMsg(null)
  }

  const submit = async (ev) => {
    ev.preventDefault()
    if (saving) return
    const e = {}
    if (!form.currentPassword) e.currentPassword = 'كلمة المرور الحالية مطلوبة'
    if (form.newPassword.length < 8) e.newPassword = 'كلمة المرور يجب أن تكون 8 أحرف على الأقل'
    else if (!/[A-Za-z]/.test(form.newPassword) || !/[0-9]/.test(form.newPassword)) e.newPassword = 'يجب أن تحتوي على أحرف وأرقام'
    if (form.confirmPassword !== form.newPassword) e.confirmPassword = 'كلمتا المرور غير متطابقتين'
    setErrors(e)
    if (Object.keys(e).length) return
    setSaving(true)
    setMsg(null)
    try {
      await customerApi.changePassword({ ...form })
      setForm({ currentPassword: '', newPassword: '', confirmPassword: '' })
      setMsg({ type: 'success', text: 'تم تغيير كلمة المرور بنجاح. تم إنهاء الجلسات الأخرى.' })
    } catch (ex) {
      if (ex.status === 400) setMsg({ type: 'error', text: 'كلمة المرور الحالية غير صحيحة.' })
      else setMsg({ type: 'error', text: ex.message || 'تعذّر تغيير كلمة المرور.' })
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="account-section">
      <h2 className="account-h2">الأمان</h2>
      <form className="account-card" onSubmit={submit} noValidate>
        {msg && <div className={`auth-alert ${msg.type}`} role="alert">{msg.text}</div>}
        <PasswordField label="كلمة المرور الحالية" value={form.currentPassword} onChange={(v) => set('currentPassword', v)} error={errors.currentPassword} autoComplete="current-password" required />
        <PasswordField label="كلمة المرور الجديدة" value={form.newPassword} onChange={(v) => set('newPassword', v)} error={errors.newPassword} placeholder="8 أحرف على الأقل، أحرف وأرقام" autoComplete="new-password" required />
        <PasswordField label="تأكيد كلمة المرور الجديدة" value={form.confirmPassword} onChange={(v) => set('confirmPassword', v)} error={errors.confirmPassword} autoComplete="new-password" required />
        <button type="submit" className="btn-gold" disabled={saving}>
          {saving ? 'جارٍ الحفظ...' : 'تغيير كلمة المرور'}
        </button>
      </form>
    </div>
  )
}
