import { useBlock } from '../useBlock'
import { useToast } from '../ui'
import { Text, Area, BannerFields } from '../components/fields'

const TITLES = {
  'page.terms': 'الشروط والأحكام',
  'page.privacy': 'سياسة الخصوصية',
  'page.shipping': 'الشحن والإرجاع',
}

// Generic editor for the structured legal/info pages.
export default function PageLegal({ blockKey }) {
  const toast = useToast()
  const { data, setData, loading, error, saving, save } = useBlock(blockKey)
  if (loading) return <div className="admin-loading">جارٍ التحميل...</div>
  if (error) return <div className="admin-error">{error}</div>

  const d = data || {}
  const blocks = d.blocks || []
  const setBlocks = (next) => setData((prev) => ({ ...prev, blocks: next }))
  const setBlock = (i, patch) => setBlocks(blocks.map((b, j) => (j === i ? { ...b, ...patch } : b)))
  const addBlock = (type) => setBlocks([...blocks, type === 'ul' ? { type, items: [''] } : { type, text: '' }])
  const removeBlock = (i) => setBlocks(blocks.filter((_, j) => j !== i))
  const move = (i, dir) => {
    const j = i + dir
    if (j < 0 || j >= blocks.length) return
    const next = [...blocks];[next[i], next[j]] = [next[j], next[i]]; setBlocks(next)
  }

  const submit = async (e) => {
    e.preventDefault()
    try { await save(d); toast.ok('تم الحفظ') } catch (ex) { toast.err(ex.message) }
  }

  return (
    <div className="admin-panel">
      <div className="admin-panel-head"><h2>{TITLES[blockKey] || 'صفحة'}</h2></div>
      <div style={{ padding: 22 }}>
        <form className="admin-form" onSubmit={submit} style={{ maxWidth: 820 }}>
          <BannerFields banner={d.banner} onChange={(b) => setData((p) => ({ ...p, banner: b }))} />
          <Area label="ملاحظة أعلى الصفحة (اختياري)" value={d.note} onChange={(v) => setData((p) => ({ ...p, note: v }))} hint="اتركها فارغة لإخفاء الملاحظة." />

          <div className="admin-panel" style={{ boxShadow: 'none' }}>
            <div className="admin-panel-head">
              <h2 style={{ fontSize: '1rem' }}>محتوى الصفحة</h2>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <button type="button" className="ab ab-ghost ab-sm" onClick={() => addBlock('h2')}>+ عنوان</button>
                <button type="button" className="ab ab-ghost ab-sm" onClick={() => addBlock('p')}>+ فقرة</button>
                <button type="button" className="ab ab-ghost ab-sm" onClick={() => addBlock('ul')}>+ قائمة</button>
              </div>
            </div>
            <div style={{ padding: 16, display: 'grid', gap: 14 }}>
              {blocks.length === 0 && <div className="admin-empty">لا يوجد محتوى. أضف عنواناً أو فقرة.</div>}
              {blocks.map((b, i) => (
                <div key={i} style={{ display: 'grid', gap: 8, borderTop: i ? '1px solid var(--admin-line)' : 'none', paddingTop: i ? 12 : 0 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                    <span className="badge off">{b.type === 'h2' ? 'عنوان' : b.type === 'ul' ? 'قائمة' : 'فقرة'}</span>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button type="button" className="ab ab-ghost ab-sm" onClick={() => move(i, -1)} disabled={i === 0}>↑</button>
                      <button type="button" className="ab ab-ghost ab-sm" onClick={() => move(i, 1)} disabled={i === blocks.length - 1}>↓</button>
                      <button type="button" className="ab ab-danger ab-sm" onClick={() => removeBlock(i)}>حذف</button>
                    </div>
                  </div>
                  {b.type === 'ul' ? (
                    <Area label="عناصر القائمة" value={(b.items || []).join('\n')}
                      onChange={(text) => setBlock(i, { items: text.split('\n').map((s) => s.trim()).filter(Boolean) })}
                      hint="كل سطر = عنصر" />
                  ) : b.type === 'h2' ? (
                    <Text label="نص العنوان" value={b.text} onChange={(v) => setBlock(i, { text: v })} />
                  ) : (
                    <Area label="نص الفقرة" value={b.text} onChange={(v) => setBlock(i, { text: v })} />
                  )}
                </div>
              ))}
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
