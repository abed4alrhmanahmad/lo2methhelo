import { useBlock } from '../useBlock'
import ImageField from '../components/ImageField'
import { useToast } from '../ui'

export default function HomepageHero() {
  const toast = useToast()
  const { data, setData, loading, error, saving, save } = useBlock('home.hero')

  if (loading) return <div className="admin-loading">جارٍ التحميل...</div>
  if (error) return <div className="admin-error">{error}</div>

  const set = (k, v) => setData((d) => ({ ...d, [k]: v }))
  const submit = async (e) => {
    e.preventDefault()
    try { await save(data); toast.ok('تم حفظ القسم الرئيسي') }
    catch (ex) { toast.err(ex.message) }
  }

  return (
    <div className="admin-panel">
      <div className="admin-panel-head"><h2>القسم الرئيسي (Hero)</h2></div>
      <div style={{ padding: 22 }}>
        <p className="admin-note" style={{ marginBottom: 18 }}>
          هذا هو القسم العلوي الكبير في الصفحة الرئيسية. يظهر عنوان على سطرين فوق صورة الخلفية.
        </p>
        <form className="admin-form" onSubmit={submit}>
          <label className="acheck"><input type="checkbox" checked={!!data.is_visible} onChange={(e) => set('is_visible', e.target.checked)} /> إظهار القسم الرئيسي</label>
          <ImageField label="صورة الخلفية" value={data.image_url || ''} onChange={(v) => set('image_url', v)} />
          <div className="afield">
            <label>نص بديل للصورة (alt)</label>
            <input value={data.alt || ''} onChange={(e) => set('alt', e.target.value)} />
          </div>
          <div className="row2">
            <div className="afield"><label>العنوان — السطر الأول</label><input value={data.title_line1 || ''} onChange={(e) => set('title_line1', e.target.value)} /></div>
            <div className="afield"><label>العنوان — السطر الثاني (مميّز)</label><input value={data.title_line2 || ''} onChange={(e) => set('title_line2', e.target.value)} /></div>
          </div>
          <div className="row2">
            <div className="afield"><label>نص زر الإجراء</label><input value={data.cta_text || ''} onChange={(e) => set('cta_text', e.target.value)} /></div>
            <div className="afield"><label>رابط زر الإجراء</label><input value={data.cta_link || ''} onChange={(e) => set('cta_link', e.target.value)} dir="ltr" placeholder="#products أو /products" /></div>
          </div>
          <div className="admin-form-actions">
            <button type="submit" className="ab ab-gold" disabled={saving}>{saving ? 'جارٍ الحفظ...' : 'حفظ'}</button>
          </div>
        </form>
      </div>
    </div>
  )
}
