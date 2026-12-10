import { useEffect, useState } from 'react'
import { adminApi } from '../adminApi'
import { useToast } from '../ui'
import ImageField from '../components/ImageField'

const SOCIAL_KEYS = [
  { key: 'instagram', label: 'إنستغرام' },
  { key: 'facebook', label: 'فيسبوك' },
  { key: 'tiktok', label: 'تيك توك' },
  { key: 'youtube', label: 'يوتيوب' },
]

export default function AdminSettings() {
  const toast = useToast()
  const [form, setForm] = useState(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    adminApi.getSettings().then((s) => {
      const socialsByKey = Object.fromEntries((s.socials || []).map((x) => [x.key, x]))
      setForm({
        name: s.name || '', tagline: s.tagline || '', phone_display: s.phone_display || '',
        phone_link: s.phone_link || '', whatsapp: s.whatsapp || '', email: s.email || '',
        address_display: s.address_display || '', hours: s.hours || '',
        logo_url: s.logo_url || '', footer_about: s.footer_about || '',
        socials: SOCIAL_KEYS.map((sk) => ({ key: sk.key, label: sk.label, href: socialsByKey[sk.key]?.href || '' })),
      })
    }).catch((e) => setError(e.message))
  }, [])

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }))
  const setSocial = (key, href) => setForm((f) => ({ ...f, socials: f.socials.map((s) => (s.key === key ? { ...s, href } : s)) }))

  const submit = async (e) => {
    e.preventDefault()
    setBusy(true)
    try {
      await adminApi.updateSettings(form)
      toast.ok('تم حفظ إعدادات الموقع')
    } catch (ex) { toast.err(ex.message) } finally { setBusy(false) }
  }

  if (error) return <div className="admin-error">{error}</div>
  if (!form) return <div className="admin-loading">جارٍ التحميل...</div>

  return (
    <div className="admin-panel">
      <div className="admin-panel-head"><h2>إعدادات الموقع</h2></div>
      <div style={{ padding: 22 }}>
        <p className="admin-note" style={{ marginBottom: 18 }}>
          تظهر هذه المعلومات في تذييل الموقع وصفحة "تواصل معنا".
        </p>
        <form className="admin-form" onSubmit={submit}>
          <ImageField label="شعار الموقع (Logo)" value={form.logo_url} onChange={(v) => set('logo_url', v)} />
          <div className="row2">
            <div className="afield"><label>اسم المتجر</label><input value={form.name} onChange={(e) => set('name', e.target.value)} /></div>
            <div className="afield"><label>الشعار النصي</label><input value={form.tagline} onChange={(e) => set('tagline', e.target.value)} /></div>
          </div>
          <div className="afield"><label>نبذة التذييل (Footer)</label><textarea value={form.footer_about} onChange={(e) => set('footer_about', e.target.value)} /></div>
          <div className="row2">
            <div className="afield"><label>الهاتف (للعرض)</label><input value={form.phone_display} onChange={(e) => set('phone_display', e.target.value)} dir="ltr" /></div>
            <div className="afield"><label>الهاتف (رابط الاتصال)</label><input value={form.phone_link} onChange={(e) => set('phone_link', e.target.value)} dir="ltr" placeholder="+96170000000" /><span className="hint">يُستخدم في رابط الاتصال tel:</span></div>
          </div>
          <div className="row2">
            <div className="afield"><label>رقم واتساب</label><input value={form.whatsapp} onChange={(e) => set('whatsapp', e.target.value)} dir="ltr" placeholder="+961 81 121 965" /><span className="hint">أدخل رقم الواتساب مع رمز الدولة، مثال: +961 81 121 965</span></div>
            <div className="afield"><label>البريد الإلكتروني</label><input value={form.email} onChange={(e) => set('email', e.target.value)} dir="ltr" /></div>
          </div>
          <div className="afield"><label>العنوان</label><input value={form.address_display} onChange={(e) => set('address_display', e.target.value)} /></div>
          <div className="afield"><label>ساعات العمل</label><input value={form.hours} onChange={(e) => set('hours', e.target.value)} /></div>
          <h3 style={{ margin: '6px 0 0' }}>روابط التواصل الاجتماعي</h3>
          <div className="row2">
            {form.socials.map((s) => (
              <div className="afield" key={s.key}>
                <label>{s.label}</label>
                <input value={s.href} onChange={(e) => setSocial(s.key, e.target.value)} dir="ltr" placeholder="https://..." />
              </div>
            ))}
          </div>
          <div className="admin-form-actions">
            <button type="submit" className="ab ab-gold" disabled={busy}>{busy ? 'جارٍ الحفظ...' : 'حفظ التغييرات'}</button>
          </div>
        </form>
      </div>
    </div>
  )
}
