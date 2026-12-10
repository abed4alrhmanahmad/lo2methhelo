import { createContext, useContext, useEffect, useState, useCallback } from 'react'
import { api } from '../api/client'

const AdminAuthContext = createContext(null)

export function AdminAuthProvider({ children }) {
  const [admin, setAdmin] = useState(null)
  const [checking, setChecking] = useState(true)

  const refresh = useCallback(async () => {
    try {
      const me = await api.get('/auth/me')
      setAdmin(me)
    } catch {
      setAdmin(null)
    } finally {
      setChecking(false)
    }
  }, [])

  useEffect(() => { refresh() }, [refresh])

  const login = useCallback(async (email, password) => {
    const me = await api.post('/auth/login', { email, password })
    setAdmin(me)
    return me
  }, [])

  const logout = useCallback(async () => {
    try { await api.post('/auth/logout') } catch { /* ignore */ }
    setAdmin(null)
  }, [])

  return (
    <AdminAuthContext.Provider value={{ admin, checking, login, logout, refresh }}>
      {children}
    </AdminAuthContext.Provider>
  )
}

export function useAdminAuth() {
  const ctx = useContext(AdminAuthContext)
  if (!ctx) throw new Error('useAdminAuth must be used within AdminAuthProvider')
  return ctx
}
