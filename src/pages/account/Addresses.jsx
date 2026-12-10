import { useEffect, useState } from 'react'
import { customerApi } from '../../api/customerApi'
import { Loader } from '../../components/Loader'

const LABELS = { home: 'المنزل', work: 'العمل', other: 'آخر' }
const empty = { label: 'home', recipient_name: '', phone: '', city: '', street: '', instructions: '', is_default: false }

export default function Addresses() {
  const [list, setList] = useState(null)
  const [error, setError] = useState('')
  const [editing, setEditing] = useState(null) // null | {} (new) | address (edit)
  const [form, setForm] = useState(empty)
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)
  const [confirmDel, setConfirmDel] = useState(null)

  const load = () => customerApi.listAddresses().then(setList).catch((e) => setError(e.message || 'تعذّر التحميل'))
  useEffect(() => { load() }, [])

  const openNew = () => { setForm(empty); setErrors({}); setEditing('new') }
  const openEdit = (a) => {
    setForm({ label: a.label, recipient_name: a.recipient_name, phone: a.phone, city: a.city, street: a.street, instructions: a.instructions, is_default: a.is_default })
    setErrors({}); setEditing(a)
  }
  const set = (k, v) => { setForm((f) => ({ ...f, [k]: v })); if (errors[k]) setErrors((e) => ({ ...e, [k]: undefined })) }

  const save = async (ev) => {
    ev.preventDefault()
    if (saving) return
    const e = {}
    if (!form.city.trim()) e.city = 'المدينة مطلوبة'
    if (!form.street.trim()) e.street = 'العنوان التفصيلي مطلوب'
    setErrors(e)
    if (Object.keys(e).length) return
    setSaving(true)
    try {
      const payload = { ...form, city: form.city.trim(), street: form.street.trim() }
      if (editing === 'new') await customerApi.createAddress(payload)
      else await customerApi.updateAddress(editing.id, payload)
      setEditing(null)
      await load()
    } catch (ex) {
      setErrors({ _: ex.message || 'تعذّر الحفظ' })
    } finally {
      setSaving(false)
    }
  }

  const remove = async (id) => {
    try { await customerApi.deleteAddress(id); setConfirmDel(null); await load() }
    catch (ex) { setError(ex.message || 'تعذّر الحذف') }
  }
  const makeDefault = async (id) => {
    try { await customerApi.setDefaultAddress(id); await load() }
    catch (ex) { setError(ex.message || 'تعذّر التعيين') }
  }

  if (error) return <div className="admin-error">{error}</div>
  if (!list) return <Loader />

  return (
    <div className="account-section">
      <div className="account-card-head">
        <h2 className="account-h2">عناويني</h2>
        <button className="btn-gold" onClick={openNew}>+ إضافة عنوان</button>
      </div>

      {list.length === 0 ? (
        <div className="account-empty"><p>لا توجد عناوين محفوظة.</p></div>
      ) : (
        <div className="address-grid">
          {list.map((a) => (
            <div key={a.id} className={`address-card${a.is_default ? ' is-default' : ''}`}>
              <div className="address-card-head">
                <span className="address-label">{LABELS[a.label] || a.label}</span>
                {a.is_default && <span className="badge confirmed">افتراضي</span>}
              </div>
              {a.recipient_name && <p className="address-line">{a.recipient_name}</p>}
              <p className="address-line">{a.city} — {a.street}</p>
              {a.phone && <p className="address-line" dir="ltr">{a.phone}</p>}
              {a.instructions && <p className="address-line muted">{a.instructions}</p>}
              <div className="address-actions">
                {!a.is_default && <button className="ab ab-ghost ab-sm" onClick={() => makeDefault(a.id)}>تعيين كافتراضي</button>}
                <button className="ab ab-ghost ab-sm" onClick={() => openEdit(a)}>تعديل</button>
                <button className="ab ab-ghost ab-sm danger" onClick={() => setConfirmDel(a)}>حذف</button>
              </div>
            </div>
          ))}
        </div>
      )}

      {editing && (
        <div className="admin-modal-overlay" onMouseDown={(e) => { if (e.target === e.currentTarget) setEditing(null) }}>
          <form className="admin-modal" style={{ maxWidth: 520 }} onSubmit={save} noValidate>
            <h3>{editing === 'new' ? 'عنوان جديد' : 'تعديل العنوان'}</h3>
            {errors._ && <div className="auth-alert error">{errors._}</div>}
            <div className="field">
              <label>نوع العنوان</label>
              <select value={form.label} onChange={(e) => set('label', e.target.value)}>
                <option value="home">المنزل</option>
                <option value="work">العمل</option>
                <option value="other">آخر</option>
              </select>
            </div>
            <div className="field">
              <label>اسم المستلم</label>
              <input value={form.recipient_name} onChange={(e) => set('recipient_name', e.target.value)} placeholder="اختياري" />
            </div>
            <div className="field">
              <label>رقم الهاتف</label>
              <input value={form.phone} onChange={(e) => set('phone', e.target.value)} dir="ltr" inputMode="tel" placeholder="اختياري" />
            </div>
            <div className={`field${errors.city ? ' invalid' : ''}`}>
              <label>المدينة <span className="req">*</span></label>
              <input value={form.city} onChange={(e) => set('city', e.target.value)} />
              {errors.city && <span className="error-text">{errors.city}</span>}
            </div>
            <div className={`field${errors.street ? ' invalid' : ''}`}>
              <label>العنوان التفصيلي <span className="req">*</span></label>
              <input value={form.street} onChange={(e) => set('street', e.target.value)} placeholder="الحي، الشارع، رقم المبنى" />
              {errors.street && <span className="error-text">{errors.street}</span>}
            </div>
            <div className="field">
              <label>تعليمات التوصيل</label>
              <textarea value={form.instructions} onChange={(e) => set('instructions', e.target.value)} placeholder="اختياري" />
            </div>
            <label className="auth-check">
              <input type="checkbox" checked={form.is_default} onChange={(e) => set('is_default', e.target.checked)} />
              <span>تعيين كعنوان افتراضي</span>
            </label>
            <div className="admin-form-actions">
              <button type="button" className="ab ab-ghost" onClick={() => setEditing(null)}>إلغاء</button>
              <button type="submit" className="btn-gold" disabled={saving}>{saving ? 'جارٍ الحفظ...' : 'حفظ'}</button>
            </div>
          </form>
        </div>
      )}

      {confirmDel && (
        <div className="admin-modal-overlay" onMouseDown={(e) => { if (e.target === e.currentTarget) setConfirmDel(null) }}>
          <div className="admin-modal" style={{ maxWidth: 400 }}>
            <h3>حذف العنوان</h3>
            <p>هل أنت متأكد من حذف هذا العنوان؟ لا يمكن التراجع.</p>
            <div className="admin-form-actions">
              <button className="ab ab-ghost" onClick={() => setConfirmDel(null)}>إلغاء</button>
              <button className="btn-gold danger" onClick={() => remove(confirmDel.id)}>حذف</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
