import { useState } from 'react'
import { adminApi } from '../adminApi'
import { useToast } from '../ui'
import { useAdminAuth } from '../AdminAuthContext'

// Simple password input with a show/hide toggle.
function PwField({ label, value, onChange, autoComplete }) {
  const [show, setShow] = useState(false)
  return (
    <div className="afield">
      <label>{label}</label>
      <div style={{ position: 'relative' }}>
        <input
          type={show ? 'text' : 'password'}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          autoComplete={autoComplete}
          dir="ltr"
          style={{ paddingInlineEnd: 68 }}
        />
        <button
          type="button"
          onClick={() => setShow((s) => !s)}
          className="ab ab-ghost ab-sm"
          style={{ position: 'absolute', insetInlineEnd: 6, top: '50%', transform: 'translateY(-50%)' }}
          aria-label={show ? 'إخفاء كلمة المرور' : 'إظهار كلمة المرور'}
        >
          {show ? 'إخفاء' : 'إظهار'}
        </button>
      </div>
    </div>
  )
}

// Password policy mirrored from the backend (strongPassword schema).
function policyError(pw) {
  if (pw.length < 10) return 'كلمة المرور يجب ألا تقل عن 10 أحرف'
  if (!/[a-z]/.test(pw)) return 'يجب أن تحتوي كلمة المرور على حرف صغير (a-z)'
  if (!/[A-Z]/.test(pw)) return 'يجب أن تحتوي كلمة المرور على حرف كبير (A-Z)'
  if (!/[0-9]/.test(pw)) return 'يجب أن تحتوي كلمة المرور على رقم (0-9)'
  return ''
}

function EmailSection() {
  const toast = useToast()
  const { admin, refresh } = useAdminAuth()
  const [newEmail, setNewEmail] = useState('')
  const [password, setPassword] = useState('')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    const email = newEmail.trim().toLowerCase()
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { setError('أدخل بريداً إلكترونياً صالحاً'); return }
    if (!password) { setError('أدخل كلمة المرور الحالية للتأكيد'); return }
    if (admin?.email && email === admin.email.toLowerCase()) { setError('البريد الإلكتروني الجديد مطابق للحالي'); return }

    setSaving(true)
    try {
      await adminApi.changeEmail(email, password)
      toast.ok('تم تغيير البريد الإلكتروني بنجاح')
      setNewEmail(''); setPassword('')
      await refresh() // reflect the new email in the UI
    } catch (ex) {
      setError(ex.message || 'تعذّر تغيير البريد الإلكتروني')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="admin-panel" style={{ marginBottom: 20 }}>
      <div className="admin-panel-head"><h2>تغيير البريد الإلكتروني</h2></div>
      <div style={{ padding: 22 }}>
        <p className="admin-note" style={{ marginBottom: 18 }}>
          يُستخدم البريد الإلكتروني لتسجيل الدخول إلى لوحة الإدارة. بعد التغيير بنجاح
          سيتم إنهاء أي جلسات أخرى مفتوحة بهذا الحساب، وتبقى جلستك الحالية فعّالة.
        </p>
        <form className="admin-form" onSubmit={submit} style={{ maxWidth: 520 }}>
          <div className="afield">
            <label>البريد الإلكتروني الحالي</label>
            <input value={admin?.email || ''} readOnly dir="ltr" style={{ background: '#f4ece0' }} />
          </div>
          <div className="afield">
            <label>البريد الإلكتروني الجديد</label>
            <input type="email" value={newEmail} onChange={(e) => setNewEmail(e.target.value)} dir="ltr" autoComplete="email" />
          </div>
          <PwField label="كلمة المرور الحالية (للتأكيد)" value={password} onChange={setPassword} autoComplete="current-password" />

          {error && <div className="admin-error" style={{ marginBottom: 12 }}>{error}</div>}

          <div className="admin-form-actions">
            <button type="submit" className="ab ab-gold" disabled={saving}>
              {saving ? 'جارٍ الحفظ...' : 'تغيير البريد الإلكتروني'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default function Security() {
  const toast = useToast()
  const [current, setCurrent] = useState('')
  const [next, setNext] = useState('')
  const [confirm, setConfirm] = useState('')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    if (!current) { setError('أدخل كلمة المرور الحالية'); return }
    const pe = policyError(next)
    if (pe) { setError(pe); return }
    if (next !== confirm) { setError('كلمة المرور الجديدة وتأكيدها غير متطابقين'); return }
    if (next === current) { setError('كلمة المرور الجديدة يجب أن تختلف عن الحالية'); return }

    setSaving(true)
    try {
      await adminApi.changePassword(current, next)
      toast.ok('تم تغيير كلمة المرور بنجاح')
      setCurrent(''); setNext(''); setConfirm('')
    } catch (ex) {
      setError(ex.message || 'تعذّر تغيير كلمة المرور')
    } finally {
      setSaving(false)
    }
  }

  return (
    <>
    <EmailSection />
    <div className="admin-panel">
      <div className="admin-panel-head"><h2>الأمان — تغيير كلمة المرور</h2></div>
      <div style={{ padding: 22 }}>
        <p className="admin-note" style={{ marginBottom: 18 }}>
          غيّر كلمة مرور حسابك الإداري. بعد التغيير بنجاح سيتم إنهاء أي جلسات أخرى مفتوحة بهذا الحساب،
          وتبقى جلستك الحالية فعّالة.
        </p>
        <form className="admin-form" onSubmit={submit} style={{ maxWidth: 520 }}>
          <PwField label="كلمة المرور الحالية" value={current} onChange={setCurrent} autoComplete="current-password" />
          <PwField label="كلمة المرور الجديدة" value={next} onChange={setNext} autoComplete="new-password" />
          <PwField label="تأكيد كلمة المرور الجديدة" value={confirm} onChange={setConfirm} autoComplete="new-password" />

          <p className="admin-note" style={{ fontSize: '0.85rem' }}>
            يجب أن تكون 10 أحرف على الأقل وتحتوي على حرف كبير وحرف صغير ورقم.
          </p>

          {error && <div className="admin-error" style={{ marginBottom: 12 }}>{error}</div>}

          <div className="admin-form-actions">
            <button type="submit" className="ab ab-gold" disabled={saving}>
              {saving ? 'جارٍ الحفظ...' : 'تغيير كلمة المرور'}
            </button>
          </div>
        </form>
      </div>
    </div>
    </>
  )
}
