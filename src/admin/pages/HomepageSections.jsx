import { useBlock } from '../useBlock'
import { useToast } from '../ui'

// Toggle visibility + edit headings of the homepage sections that actually exist.
export default function HomepageSections() {
  const toast = useToast()
  const { data, setData, loading, error, saving, save } = useBlock('home.sections')

  if (loading) return <div className="admin-loading">جارٍ التحميل...</div>
  if (error) return <div className="admin-error">{error}</div>

  const d = data || {}
  const setSection = (sec, patch) => setData((prev) => ({ ...prev, [sec]: { ...(prev[sec] || {}), ...patch } }))

  const submit = async (e) => {
    e.preventDefault()
    try { await save(d); toast.ok('تم حفظ إعدادات الأقسام') }
    catch (ex) { toast.err(ex.message) }
  }

  const Toggle = ({ sec, label }) => (
    <label className="acheck">
      <input type="checkbox" checked={!!d[sec]?.is_visible} onChange={(e) => setSection(sec, { is_visible: e.target.checked })} />
      {label}
    </label>
  )

  return (
    <div className="admin-panel">
      <div className="admin-panel-head"><h2>أقسام الصفحة الرئيسية</h2></div>
      <div style={{ padding: 22 }}>
        <p className="admin-note" style={{ marginBottom: 18 }}>
          تحكّم بإظهار/إخفاء أقسام الصفحة الرئيسية وعناوينها. القسم الرئيسي والبانرات لهما صفحات إدارة مستقلة.
        </p>
        <form className="admin-form" onSubmit={submit}>
          <div className="admin-panel" style={{ boxShadow: 'none' }}>
            <div className="admin-panel-head"><h2 style={{ fontSize: '1rem' }}>الفئات</h2></div>
            <div style={{ padding: 16 }}><Toggle sec="categories" label="إظهار قسم الفئات" /></div>
          </div>
          <div className="admin-panel" style={{ boxShadow: 'none' }}>
            <div className="admin-panel-head"><h2 style={{ fontSize: '1rem' }}>أحدث المنتجات</h2></div>
            <div style={{ padding: 16, display: 'grid', gap: 14 }}>
              <Toggle sec="latest" label="إظهار قسم أحدث المنتجات" />
              <div className="afield"><label>عنوان القسم</label><input value={d.latest?.title || ''} onChange={(e) => setSection('latest', { title: e.target.value })} /></div>
            </div>
          </div>
          <div className="admin-panel" style={{ boxShadow: 'none' }}>
            <div className="admin-panel-head"><h2 style={{ fontSize: '1rem' }}>البانرات الترويجية</h2></div>
            <div style={{ padding: 16 }}><Toggle sec="banners" label="إظهار قسم البانرات" /></div>
          </div>
          <div className="admin-panel" style={{ boxShadow: 'none' }}>
            <div className="admin-panel-head"><h2 style={{ fontSize: '1rem' }}>النشرة البريدية</h2></div>
            <div style={{ padding: 16, display: 'grid', gap: 14 }}>
              <Toggle sec="newsletter" label="إظهار قسم النشرة البريدية" />
              <div className="row2">
                <div className="afield"><label>العنوان</label><input value={d.newsletter?.title || ''} onChange={(e) => setSection('newsletter', { title: e.target.value })} /></div>
                <div className="afield"><label>النص الفرعي</label><input value={d.newsletter?.subtitle || ''} onChange={(e) => setSection('newsletter', { subtitle: e.target.value })} /></div>
              </div>
            </div>
          </div>
          <div className="admin-form-actions">
            <button type="submit" className="ab ab-gold" disabled={saving}>{saving ? 'جارٍ الحفظ...' : 'حفظ'}</button>
          </div>
        </form>
      </div>
    </div>
  )
}
