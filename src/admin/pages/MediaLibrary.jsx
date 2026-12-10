import { useEffect, useState, useCallback } from 'react'
import { adminApi } from '../adminApi'
import { useToast, ConfirmDialog } from '../ui'

export default function MediaLibrary() {
  const toast = useToast()
  const [assets, setAssets] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [busy, setBusy] = useState(false)
  const [confirm, setConfirm] = useState(null) // { asset, usage }

  const load = useCallback(async (q = '') => {
    setLoading(true); setError('')
    try { setAssets(await adminApi.listMedia(q)) }
    catch (e) { setError(e.message) } finally { setLoading(false) }
  }, [])
  useEffect(() => { load() }, [load])

  const onUpload = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (file.size > 2 * 1024 * 1024) { toast.err('حجم الصورة يتجاوز 2 ميغابايت'); return }
    setBusy(true)
    try { await adminApi.uploadImage(file); toast.ok('تم رفع الصورة'); load(search) }
    catch (ex) { toast.err(ex.message || 'فشل الرفع') }
    finally { setBusy(false); e.target.value = '' }
  }

  const askDelete = async (asset) => {
    try {
      const usage = await adminApi.mediaUsage(asset.id)
      setConfirm({ asset, usage })
    } catch (e) { toast.err(e.message) }
  }
  const doDelete = async () => {
    try {
      await adminApi.deleteMedia(confirm.asset.id, confirm.usage.total > 0)
      toast.ok('تم حذف الصورة'); setConfirm(null); load(search)
    } catch (e) { toast.err(e.message) }
  }
  const fmtSize = (b) => (b > 1024 * 1024 ? (b / 1024 / 1024).toFixed(1) + ' MB' : Math.round(b / 1024) + ' KB')

  return (
    <>
      <div className="admin-panel">
        <div className="admin-panel-head">
          <h2>مكتبة الصور ({assets.length})</h2>
          <label className="ab ab-gold" style={{ cursor: 'pointer' }}>
            {busy ? 'جارٍ الرفع...' : '+ رفع صورة'}
            <input type="file" accept="image/png,image/jpeg,image/webp,image/gif" onChange={onUpload} disabled={busy} style={{ display: 'none' }} />
          </label>
        </div>
        <div style={{ padding: '14px 20px 0' }}>
          <div className="afield" style={{ maxWidth: 320 }}>
            <input placeholder="بحث بالاسم..." value={search} onChange={(e) => { setSearch(e.target.value); load(e.target.value) }} />
          </div>
        </div>
        <div style={{ padding: 20 }}>
          {error ? <div className="admin-error">{error}</div>
            : loading ? <div className="admin-loading">جارٍ التحميل...</div>
            : assets.length === 0 ? <div className="admin-empty">لا توجد صور بعد.</div>
            : (
              <div className="media-grid">
                {assets.map((a) => (
                  <div key={a.id} className="media-cell" style={{ cursor: 'default' }}>
                    <img src={a.url} alt={a.original_name} loading="lazy" />
                    <span className="media-name" title={a.original_name}>{a.original_name || a.filename}</span>
                    <span className="media-dim">{a.width ? `${a.width}×${a.height} · ` : ''}{fmtSize(a.size_bytes)}</span>
                    <button className="ab ab-danger ab-sm" style={{ margin: '4px 6px 0' }} onClick={() => askDelete(a)}>حذف</button>
                  </div>
                ))}
              </div>
            )}
        </div>
      </div>
      <ConfirmDialog
        open={!!confirm}
        title="حذف الصورة"
        message={confirm
          ? (confirm.usage.total > 0
              ? `هذه الصورة مستخدمة في ${confirm.usage.total} مكان (منتجات: ${confirm.usage.products}، فئات: ${confirm.usage.categories}، بانرات: ${confirm.usage.banners}، محتوى: ${confirm.usage.content}). الحذف قد يترك أماكن بلا صورة. متابعة؟`
              : 'لا يبدو أن هذه الصورة مستخدمة. حذفها نهائي.')
          : ''}
        confirmLabel="حذف"
        onConfirm={doDelete}
        onCancel={() => setConfirm(null)}
      />
    </>
  )
}
