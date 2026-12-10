import { useBlock } from '../useBlock'
import { useToast } from '../ui'
import { Text, Paragraphs, BannerFields, ImageField } from '../components/fields'

const ICONS = [
  { v: 'leaf', l: 'ورقة' }, { v: 'star', l: 'نجمة' }, { v: 'gift', l: 'هدية' }, { v: 'truck', l: 'شاحنة' },
]

export default function PageAbout() {
  const toast = useToast()
  const { data, setData, loading, error, saving, save } = useBlock('page.about')
  if (loading) return <div className="admin-loading">جارٍ التحميل...</div>
  if (error) return <div className="admin-error">{error}</div>

  const d = data || {}
  const set = (path, v) => setData((prev) => ({ ...prev, [path]: v }))
  const setIn = (sec, k, v) => setData((prev) => ({ ...prev, [sec]: { ...(prev[sec] || {}), [k]: v } }))

  const setStat = (i, k, v) => setData((prev) => {
    const stats = [...(prev.stats || [])]; stats[i] = { ...stats[i], [k]: v }; return { ...prev, stats }
  })
  const setFeature = (i, k, v) => setData((prev) => {
    const features = [...(prev.features || [])]; features[i] = { ...features[i], [k]: v }; return { ...prev, features }
  })

  const submit = async (e) => {
    e.preventDefault()
    try { await save(d); toast.ok('تم حفظ صفحة من نحن') } catch (ex) { toast.err(ex.message) }
  }

  return (
    <div className="admin-panel">
      <div className="admin-panel-head"><h2>صفحة «من نحن»</h2></div>
      <div style={{ padding: 22 }}>
        <form className="admin-form" onSubmit={submit} style={{ maxWidth: 820 }}>
          <BannerFields banner={d.banner} onChange={(b) => set('banner', b)} />

          <div className="admin-panel" style={{ boxShadow: 'none' }}>
            <div className="admin-panel-head"><h2 style={{ fontSize: '1rem' }}>المقدمة</h2></div>
            <div style={{ padding: 16, display: 'grid', gap: 14 }}>
              <div className="row2">
                <Text label="تمهيد" value={d.intro?.eyebrow} onChange={(v) => setIn('intro', 'eyebrow', v)} />
                <Text label="العنوان" value={d.intro?.title} onChange={(v) => setIn('intro', 'title', v)} />
              </div>
              <Paragraphs label="الفقرات" value={d.intro?.paragraphs} onChange={(v) => setIn('intro', 'paragraphs', v)} />
              <ImageField label="صورة المقدمة" value={d.intro?.image_url || ''} onChange={(v) => setIn('intro', 'image_url', v)} />
            </div>
          </div>

          <div className="admin-panel" style={{ boxShadow: 'none' }}>
            <div className="admin-panel-head"><h2 style={{ fontSize: '1rem' }}>الإحصائيات</h2></div>
            <div style={{ padding: 16, display: 'grid', gap: 10 }}>
              {(d.stats || []).map((s, i) => (
                <div className="row2" key={i}>
                  <Text label={`الرقم ${i + 1}`} value={s.num} onChange={(v) => setStat(i, 'num', v)} />
                  <Text label="الوصف" value={s.label} onChange={(v) => setStat(i, 'label', v)} />
                </div>
              ))}
            </div>
          </div>

          <div className="admin-panel" style={{ boxShadow: 'none' }}>
            <div className="admin-panel-head"><h2 style={{ fontSize: '1rem' }}>المميّزات</h2></div>
            <div style={{ padding: 16, display: 'grid', gap: 16 }}>
              <Text label="عنوان قسم المميزات" value={d.features_title} onChange={(v) => set('features_title', v)} />
              {(d.features || []).map((f, i) => (
                <div key={i} style={{ display: 'grid', gap: 10, borderTop: i ? '1px solid var(--admin-line)' : 'none', paddingTop: i ? 12 : 0 }}>
                  <div className="row2">
                    <div className="afield">
                      <label>الأيقونة</label>
                      <select value={f.icon || 'star'} onChange={(e) => setFeature(i, 'icon', e.target.value)}>
                        {ICONS.map((ic) => <option key={ic.v} value={ic.v}>{ic.l}</option>)}
                      </select>
                    </div>
                    <Text label="العنوان" value={f.title} onChange={(v) => setFeature(i, 'title', v)} />
                  </div>
                  <Text label="النص" value={f.text} onChange={(v) => setFeature(i, 'text', v)} />
                </div>
              ))}
            </div>
          </div>

          <div className="admin-panel" style={{ boxShadow: 'none' }}>
            <div className="admin-panel-head"><h2 style={{ fontSize: '1rem' }}>قسم القصة</h2></div>
            <div style={{ padding: 16, display: 'grid', gap: 14 }}>
              <div className="row2">
                <Text label="تمهيد" value={d.story?.eyebrow} onChange={(v) => setIn('story', 'eyebrow', v)} />
                <Text label="العنوان" value={d.story?.title} onChange={(v) => setIn('story', 'title', v)} />
              </div>
              <Paragraphs label="الفقرات" value={d.story?.paragraphs} onChange={(v) => setIn('story', 'paragraphs', v)} />
              <ImageField label="صورة القصة" value={d.story?.image_url || ''} onChange={(v) => setIn('story', 'image_url', v)} />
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
