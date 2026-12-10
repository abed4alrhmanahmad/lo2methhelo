import { useState, useEffect, useCallback } from 'react'
import { adminApi } from './adminApi'

// Load + save a content block (key -> JSON). Returns a small editing kit.
export function useBlock(key) {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  const load = useCallback(async () => {
    setLoading(true); setError('')
    try {
      const res = await adminApi.getContent(key)
      setData(res.data || {})
    } catch (e) { setError(e.message) } finally { setLoading(false) }
  }, [key])
  useEffect(() => { load() }, [load])

  const save = useCallback(async (next) => {
    setSaving(true)
    try {
      const res = await adminApi.saveContent(key, next)
      setData(res.data)
      return true
    } finally { setSaving(false) }
  }, [key])

  return { data, setData, loading, error, saving, save, reload: load }
}
