import './Loader.css'

export function Loader({ label = 'جارٍ التحميل...' }) {
  return (
    <div className="lh-loader" role="status" aria-live="polite">
      <span className="lh-spinner" />
      <p>{label}</p>
    </div>
  )
}

export function LoadError({ message = 'تعذّر تحميل المحتوى', onRetry }) {
  return (
    <div className="lh-loaderr" role="alert">
      <p>{message}</p>
      {onRetry && (
        <button className="btn-gold" onClick={onRetry} type="button">
          إعادة المحاولة
        </button>
      )}
    </div>
  )
}
