import { useState, useEffect, useCallback } from 'react'
import { adminApi } from '../adminApi'
import { useToast } from '../ui'

// Reusable image field: preview + "choose from library" + "upload new".
// Stores the selected image URL (string) via onChange. Used across every admin form.
export default function ImageField({ label = 'الصورة', value, onChange }) {
  const [open, setOpen] = useState(false)
  return (
    <div className="afield">
      <label>{label}</label>
      <div style={{ display: 'flex', gap: 16, alignItems: 'flex-start', flexWrap: 'wrap' }}>
        {value ? (
          <img className="img-preview" src={value} alt="معاينة" />
        ) : (
          <div className="img-preview" style={{ display: 'grid', placeItems: 'center', color: '#b9a988', fontSize: 12 }}>لا صورة</div>
        )}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <button type="button" className="ab ab-gold ab-sm" onClick={() => setOpen(true)}>اختيار من المكتبة</button>
          {value && <button type="button" className="ab ab-ghost ab-sm" onClick={() => onChange('')}>إزالة الصورة</button>}
          <span className="hint">PNG / JPG / WEBP / GIF — بحد أقصى 2 ميغابايت</span>
        </div>
      </div>
      {open && (
        <MediaPicker
          onClose={() => setOpen(false)}
          onSelect={(url) => { onChange(url); setOpen(false) }}
        />
      )}
    </div>
  )
}

export function MediaPicker({ onClose, onSelect }) {
  const toast = useToast()
  const [assets, setAssets] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [busy, setBusy] = useState(false)

  const load = useCallback(async (q = '') => {
    setLoading(true)
    try { setAssets(await adminApi.listMedia(q)) }
    catch (e) { toast.err(e.message) } finally { setLoading(false) }
  }, [toast])
  useEffect(() => { load() }, [load])

  const onUpload = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (file.size > 2 * 1024 * 1024) { toast.err('حجم الصورة يتجاوز 2 ميغابايت'); return }
    setBusy(true)
    try {
      const { image_url } = await adminApi.uploadImage(file)
      toast.ok('تم رفع الصورة')
      onSelect(image_url)
    } catch (ex) { toast.err(ex.message || 'فشل الرفع') }
    finally { setBusy(false); e.target.value = '' }
  }

  return (
    <div className="admin-modal-overlay" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose() }}>
      <div className="admin-modal" style={{ maxWidth: 760, maxHeight: '88vh', overflowY: 'auto' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
          <h3 style={{ margin: 0 }}>مكتبة الصور</h3>
          <label className="ab ab-gold ab-sm" style={{ cursor: 'pointer' }}>
            {busy ? 'جارٍ الرفع...' : '+ رفع صورة'}
            <input type="file" accept="image/png,image/jpeg,image/webp,image/gif" onChange={onUpload} disabled={busy} style={{ display: 'none' }} />
          </label>
        </div>
        <div className="afield" style={{ margin: '14px 0' }}>
          <input placeholder="بحث بالاسم..." value={search}
            onChange={(e) => { setSearch(e.target.value); load(e.target.value) }} />
        </div>
        {loading ? (
          <div className="admin-loading">جارٍ التحميل...</div>
        ) : assets.length === 0 ? (
          <div className="admin-empty">لا توجد صور. ارفع صورة جديدة.</div>
        ) : (
          <div className="media-grid">
            {assets.map((a) => (
              <button type="button" key={a.id} className="media-cell" onClick={() => onSelect(a.url)} title={a.original_name}>
                <img src={a.url} alt={a.original_name} loading="lazy" />
                <span className="media-name">{a.original_name || a.filename}</span>
                {a.width ? <span className="media-dim">{a.width}×{a.height}</span> : null}
              </button>
            ))}
          </div>
        )}
        <div className="admin-form-actions" style={{ marginTop: 16 }}>
          <button type="button" className="ab ab-ghost" onClick={onClose}>إغلاق</button>
        </div>
      </div>
    </div>
  )
}
