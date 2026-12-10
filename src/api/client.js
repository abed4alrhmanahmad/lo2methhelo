// Tiny fetch wrapper for the Lo2met Helo API.
// Base is relative ('/api'): in dev it is proxied to the backend (see vite.config.js),
// in production the same server serves both the app and the API.
const BASE = import.meta.env.VITE_API_URL || '/api'

async function request(path, { method = 'GET', body, signal } = {}) {
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined,
    credentials: 'include',
    signal,
  })

  let json = null
  try {
    json = await res.json()
  } catch {
    /* non-JSON response */
  }

  if (!res.ok || (json && json.success === false)) {
    const message = json?.error?.message || `Request failed (${res.status})`
    const err = new Error(message)
    err.status = res.status
    err.details = json?.error?.details
    throw err
  }
  return json ? json.data : null
}

export const api = {
  get: (path, opts) => request(path, { ...opts, method: 'GET' }),
  post: (path, body, opts) => request(path, { ...opts, method: 'POST', body }),
  put: (path, body, opts) => request(path, { ...opts, method: 'PUT', body }),
  patch: (path, body, opts) => request(path, { ...opts, method: 'PATCH', body }),
  del: (path, opts) => request(path, { ...opts, method: 'DELETE' }),
}
