import { useCallback, useEffect, useState } from 'react'
import { getAllPublicPortfolioData } from '../lib/api'

export function usePortfolioData() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const refresh = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const result = await getAllPublicPortfolioData()
      setData(result)
    } catch (err) {
      setError(err?.message || 'Failed to load portfolio data')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    refresh()
  }, [refresh])

  return { data, loading, error, refresh }
}
