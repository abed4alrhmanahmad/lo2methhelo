// Small reusable field helpers for the content editors.
import ImageField from './ImageField'

export function Text({ label, value, onChange, dir, placeholder }) {
  return (
    <div className="afield">
      <label>{label}</label>
      <input value={value || ''} onChange={(e) => onChange(e.target.value)} dir={dir} placeholder={placeholder} />
    </div>
  )
}

export function Area({ label, value, onChange, hint }) {
  return (
    <div className="afield">
      <label>{label}</label>
      <textarea value={value || ''} onChange={(e) => onChange(e.target.value)} />
      {hint && <span className="hint">{hint}</span>}
    </div>
  )
}

// Edit an array of paragraphs as one textarea (one paragraph per line).
export function Paragraphs({ label, value, onChange }) {
  return (
    <Area
      label={label}
      hint="كل سطر = فقرة مستقلة"
      value={(value || []).join('\n')}
      onChange={(text) => onChange(text.split('\n').map((s) => s.trim()).filter(Boolean))}
    />
  )
}

// Banner (title + subtitle + image) used by several page editors.
export function BannerFields({ banner = {}, onChange }) {
  const set = (k, v) => onChange({ ...banner, [k]: v })
  return (
    <div className="admin-panel" style={{ boxShadow: 'none' }}>
      <div className="admin-panel-head"><h2 style={{ fontSize: '1rem' }}>بانر الصفحة</h2></div>
      <div style={{ padding: 16, display: 'grid', gap: 14 }}>
        <div className="row2">
          <Text label="العنوان" value={banner.title} onChange={(v) => set('title', v)} />
          <Text label="النص الفرعي" value={banner.subtitle} onChange={(v) => set('subtitle', v)} />
        </div>
        <ImageField label="صورة البانر" value={banner.image_url || ''} onChange={(v) => set('image_url', v)} />
      </div>
    </div>
  )
}

export { ImageField }
