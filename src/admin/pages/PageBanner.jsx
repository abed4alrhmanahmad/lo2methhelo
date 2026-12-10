import { useBlock } from '../useBlock'
import { useToast } from '../ui'
import { Text, Area, BannerFields, ImageField } from '../components/fields'

const META = {
  'page.contact': { title: 'صفحة «تواصل معنا»', note: 'بيانات التواصل (الهاتف، البريد، العنوان، السوشال) تُدار من «إعدادات الموقع».' },
  'page.faq': { title: 'صفحة «الأسئلة الشائعة»', note: 'الأسئلة نفسها تُدار من قسم «الأسئلة الشائعة».' },
  'page.products': { title: 'صفحة «المنتجات»', note: 'المنتجات تُدار من قسم «المنتجات».' },
  'page.offers': { title: 'صفحة «العروض»', note: 'المنتجات المخفّضة تظهر تلقائياً من المنتجات التي لها سعر قبل الخصم.' },
}

export default function PageBannerEditor({ blockKey }) {
  const toast = useToast()
  const { data, setData, loading, error, saving, save } = useBlock(blockKey)
  if (loading) return <div className="admin-loading">جارٍ التحميل...</div>
  if (error) return <div className="admin-error">{error}</div>

  const meta = META[blockKey] || { title: 'صفحة' }
  const d = data || {}
  const setHero = (k, v) => setData((prev) => ({ ...prev, hero: { ...(prev.hero || {}), [k]: v } }))

  const submit = async (e) => {
    e.preventDefault()
    try { await save(d); toast.ok('تم الحفظ') } catch (ex) { toast.err(ex.message) }
  }

  return (
    <div className="admin-panel">
      <div className="admin-panel-head"><h2>{meta.title}</h2></div>
      <div style={{ padding: 22 }}>
        {meta.note && <p className="admin-note" style={{ marginBottom: 18 }}>{meta.note}</p>}
        <form className="admin-form" onSubmit={submit} style={{ maxWidth: 820 }}>
          <BannerFields banner={d.banner} onChange={(b) => setData((p) => ({ ...p, banner: b }))} />

          {blockKey === 'page.offers' && (
            <div className="admin-panel" style={{ boxShadow: 'none' }}>
              <div className="admin-panel-head"><h2 style={{ fontSize: '1rem' }}>بانر العروض الكبير</h2></div>
              <div style={{ padding: 16, display: 'grid', gap: 14 }}>
                <Text label="الشارة (مثال: خصومات حتى 25%)" value={d.hero?.tag} onChange={(v) => setHero('tag', v)} />
                <Text label="العنوان" value={d.hero?.title} onChange={(v) => setHero('title', v)} />
                <Area label="النص" value={d.hero?.subtitle} onChange={(v) => setHero('subtitle', v)} />
                <ImageField label="صورة الخلفية" value={d.hero?.image_url || ''} onChange={(v) => setHero('image_url', v)} />
              </div>
            </div>
          )}

          <div className="admin-form-actions">
            <button type="submit" className="ab ab-gold" disabled={saving}>{saving ? 'جارٍ الحفظ...' : 'حفظ'}</button>
          </div>
        </form>
      </div>
    </div>
  )
}
