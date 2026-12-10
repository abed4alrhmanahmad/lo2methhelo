import { createContext, useContext, useEffect, useState, useCallback } from 'react'
import { customerApi } from '../api/customerApi'

const CustomerAuthContext = createContext(null)

export function CustomerAuthProvider({ children }) {
  const [customer, setCustomer] = useState(null)
  const [loading, setLoading] = useState(true)

  const refresh = useCallback(async (signal) => {
    try {
      const me = await customerApi.me({ signal })
      setCustomer(me)
    } catch (err) {
      if (err.name === 'AbortError') return
      setCustomer(null) // 401 = not logged in
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    const ctrl = new AbortController()
    refresh(ctrl.signal)
    return () => ctrl.abort()
  }, [refresh])

  const login = useCallback(async (body) => {
    const c = await customerApi.login(body)
    setCustomer(c)
    return c
  }, [])

  const register = useCallback(async (body) => {
    const c = await customerApi.register(body)
    setCustomer(c)
    return c
  }, [])

  const logout = useCallback(async () => {
    try { await customerApi.logout() } finally { setCustomer(null) }
  }, [])

  const value = {
    customer,
    loading,
    isAuthenticated: !!customer,
    login,
    register,
    logout,
    setCustomer,
    refresh: () => refresh(),
  }
  return <CustomerAuthContext.Provider value={value}>{children}</CustomerAuthContext.Provider>
}

export function useCustomerAuth() {
  const ctx = useContext(CustomerAuthContext)
  if (!ctx) throw new Error('useCustomerAuth must be used within CustomerAuthProvider')
  return ctx
}
