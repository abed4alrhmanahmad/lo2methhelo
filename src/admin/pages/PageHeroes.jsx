import { useState } from 'react'
import { useBlock } from '../useBlock'
import { useToast } from '../ui'
import ImageField from '../components/ImageField'

// Every public page whose hero can be managed independently. Each maps to its
// own content-block key, so editing one never affects another.
const PAGES = [
  { key: 'home.hero', label: 'الصفحة الرئيسية', type: 'home' },
  { key: 'page.products', label: 'المنتجات', type: 'banner' },
  { key: 'page.offers', label: 'العروض', type: 'banner' },
  { key: 'page.about', label: 'من نحن', type: 'banner' },
  { key: 'page.contact', label: 'تواصل معنا', type: 'banner' },
  { key: 'page.faq', label: 'الأسئلة الشائعة', type: 'banner' },
  { key: 'page.shipping', label: 'الشحن والإرجاع', type: 'banner' },
  { key: 'page.privacy', label: 'سياسة الخصوصية', type: 'banner' },
  { key: 'page.terms', label: 'الشروط والأحكام', type: 'banner' },
]

function Preview({ image, title, subtitle, hidden }) {
  return (
    <div style={{ marginTop: 6 }}>
      <div className="admin-note" style={{ marginBottom: 8 }}>معاينة</div>
      {hidden ? (
        <div style={{ padding: 22, borderRadius: 12, background: '#f4ece0', color: '#8a7355', textAlign: 'center' }}>
          هذا القسم مخفي حالياً ولن يظهر على الموقع.
        </div>
      ) : (
        <div style={{
          position: 'relative', borderRadius: 12, overflow: 'hidden', minHeight: 170,
          background: '#281b0f', display: 'flex', alignItems: 'center', justifyContent: 'center',
          textAlign: 'center', padding: 26,
        }}>
          {image && (
            <div aria-hidden="true" style={{
              position: 'absolute', inset: 0, backgroundImage: `url(${image})`,
              backgroundSize: 'cover', backgroundPosition: 'center', opacity: 0.45,
            }} />
          )}
          <div style={{ position: 'relative', zIndex: 1 }}>
            <h3 style={{ color: '#fff', fontSize: '1.7rem', fontWeight: 800, margin: 0 }}>{title || '—'}</h3>
            {subtitle && <p style={{ color: '#efe3d0', marginTop: 8 }}>{subtitle}</p>}
          </div>
        </div>
      )}
    </div>
  )
}

// Editor bound to one block key. Remounted when the key changes.
function KeyedEditor({ page }) {
  const toast = useToast()
  const { data, setData, loading, error, saving, save } = useBlock(page.key)

  if (loading) return <div className="admin-loading">جارٍ التحميل...</div>
  if (error) return <div className="admin-error">{error}</div>

  const d = data || {}

  const submit = async (e) => {
    e.preventDefault()
    try { await save(d); toast.ok('تم حفظ القسم') }
    catch (ex) { toast.err(ex.message) }
  }

  if (page.type === 'home') {
    const set = (k, v) => setData((prev) => ({ ...(prev || {}), [k]: v }))
    const visible = d.is_visible !== false
    const title = [d.title_line1, d.title_line2].filter(Boolean).join(' ') || 'حلويات عربية فاخرة'
    return (
      <form className="admin-form" onSubmit={submit} style={{ maxWidth: 820 }}>
        <p className="admin-note" style={{ marginBottom: 6 }}>
          القسم العلوي الكبير في الصفحة الرئيسية. (نص الزر ورابطه يُداران من «القسم الرئيسي».)
        </p>
        <label className="acheck">
          <input type="checkbox" checked={visible} onChange={(e) => set('is_visible', e.target.checked)} /> إظهار القسم على الموقع
        </label>
        <ImageField label="صورة الخلفية" value={d.image_url || ''} onChange={(v) => set('image_url', v)} />
        <div className="afield">
          <label>نص بديل للصورة (alt)</label>
          <input value={d.alt || ''} onChange={(e) => set('alt', e.target.value)} />
        </div>
        <div className="row2">
          <div className="afield"><label>العنوان — السطر الأول</label><input value={d.title_line1 || ''} onChange={(e) => set('title_line1', e.target.value)} /></div>
          <div className="afield"><label>العنوان — السطر الثاني (مميّز)</label><input value={d.title_line2 || ''} onChange={(e) => set('title_line2', e.target.value)} /></div>
        </div>
        <Preview image={d.image_url} title={title} subtitle="" hidden={!visible} />
        <div className="admin-form-actions">
          <button type="submit" className="ab ab-gold" disabled={saving}>{saving ? 'جارٍ الحفظ...' : 'حفظ'}</button>
        </div>
      </form>
    )
  }

  // Inner-page banner hero.
  const banner = d.banner || {}
  const setBanner = (k, v) => setData((prev) => ({ ...(prev || {}), banner: { ...((prev || {}).banner || {}), [k]: v } }))
  const visible = banner.visible !== false
  return (
    <form className="admin-form" onSubmit={submit} style={{ maxWidth: 820 }}>
      <p className="admin-note" style={{ marginBottom: 6 }}>
        القسم العلوي (البانر) الخاص بهذه الصفحة فقط. تعديله لا يؤثر على الصفحات الأخرى.
      </p>
      <label className="acheck">
        <input type="checkbox" checked={visible} onChange={(e) => setBanner('visible', e.target.checked)} /> إظهار القسم على الموقع
      </label>
      <div className="row2">
        <div className="afield"><label>العنوان</label><input value={banner.title || ''} onChange={(e) => setBanner('title', e.target.value)} /></div>
        <div className="afield"><label>النص الفرعي</label><input value={banner.subtitle || ''} onChange={(e) => setBanner('subtitle', e.target.value)} /></div>
      </div>
      <ImageField label="صورة البانر" value={banner.image_url || ''} onChange={(v) => setBanner('image_url', v)} />
      <Preview image={banner.image_url} title={banner.title} subtitle={banner.subtitle} hidden={!visible} />
      <div className="admin-form-actions">
        <button type="submit" className="ab ab-gold" disabled={saving}>{saving ? 'جارٍ الحفظ...' : 'حفظ'}</button>
      </div>
    </form>
  )
}

export default function PageHeroes() {
  const [key, setKey] = useState(PAGES[0].key)
  const page = PAGES.find((p) => p.key === key) || PAGES[0]

  return (
    <div className="admin-panel">
      <div className="admin-panel-head"><h2>أقسام الصفحات (Page Heroes)</h2></div>
      <div style={{ padding: 22 }}>
        <p className="admin-note" style={{ marginBottom: 16 }}>
          اختر صفحة لإدارة قسمها العلوي (الصورة والعنوان والنص الفرعي وإظهاره) بشكل مستقل عن باقي الصفحات.
        </p>
        <div className="afield" style={{ maxWidth: 360, marginBottom: 20 }}>
          <label>الصفحة</label>
          <select value={key} onChange={(e) => setKey(e.target.value)}>
            {PAGES.map((p) => <option key={p.key} value={p.key}>{p.label}</option>)}
          </select>
        </div>
        <KeyedEditor key={page.key} page={page} />
      </div>
    </div>
  )
}
