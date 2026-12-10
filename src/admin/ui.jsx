import { createContext, useContext, useState, useCallback } from 'react'

/* ---------------- Toasts ---------------- */
const ToastCtx = createContext(null)

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])
  const push = useCallback((message, kind = 'ok') => {
    const id = Date.now() + Math.random()
    setToasts((t) => [...t, { id, message, kind }])
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3200)
  }, [])
  const toast = {
    ok: (m) => push(m, 'ok'),
    err: (m) => push(m, 'err'),
  }
  return (
    <ToastCtx.Provider value={toast}>
      {children}
      <div className="admin-toasts">
        {toasts.map((t) => (
          <div key={t.id} className={`admin-toast ${t.kind}`}>{t.message}</div>
        ))}
      </div>
    </ToastCtx.Provider>
  )
}
export function useToast() {
  const ctx = useContext(ToastCtx)
  if (!ctx) throw new Error('useToast must be used within ToastProvider')
  return ctx
}

/* ---------------- Confirm dialog ---------------- */
export function ConfirmDialog({ open, title, message, confirmLabel = 'تأكيد', onConfirm, onCancel, busy }) {
  if (!open) return null
  return (
    <div className="admin-modal-overlay" onMouseDown={(e) => { if (e.target === e.currentTarget) onCancel() }}>
      <div className="admin-modal" role="dialog" aria-modal="true">
        <h3>{title}</h3>
        <p>{message}</p>
        <div className="admin-modal-actions">
          <button className="ab ab-danger" onClick={onConfirm} disabled={busy}>
            {busy ? '...' : confirmLabel}
          </button>
          <button className="ab ab-ghost" onClick={onCancel} disabled={busy}>إلغاء</button>
        </div>
      </div>
    </div>
  )
}
