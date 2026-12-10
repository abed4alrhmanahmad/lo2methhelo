import { useState } from 'react'

// Password input with a show/hide toggle, styled with the site's existing field classes.
export default function PasswordField({ label, value, onChange, error, placeholder, autoComplete, required }) {
  const [show, setShow] = useState(false)
  return (
    <div className={`field${error ? ' invalid' : ''}`}>
      <label>{label} {required && <span className="req">*</span>}</label>
      <div className="pw-wrap">
        <input
          type={show ? 'text' : 'password'}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          autoComplete={autoComplete}
        />
        <button type="button" className="pw-toggle" onClick={() => setShow((s) => !s)} tabIndex={-1}>
          {show ? 'إخفاء' : 'إظهار'}
        </button>
      </div>
      {error && <span className="error-text">{error}</span>}
    </div>
  )
}
