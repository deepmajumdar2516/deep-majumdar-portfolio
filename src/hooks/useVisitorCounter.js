import { useEffect, useState } from 'react'
import { getPublicVisitorCount, logPageView } from '../lib/api'
import { isSupabaseConfigured } from '../lib/supabase'

const STORAGE_KEY = 'portfolio-visitor-count'

export function useVisitorCounter() {
  const [count, setCount] = useState(null)
  const [isLiveAnalytics, setIsLiveAnalytics] = useState(false)

  useEffect(() => {
    let active = true

    async function init() {
      if (isSupabaseConfigured()) {
        await logPageView('/')
        const liveCount = await getPublicVisitorCount()
        if (active && typeof liveCount === 'number') {
          setCount(liveCount)
          setIsLiveAnalytics(true)
          return
        }
      }

      // Graceful local fallback only when Supabase is unconfigured
      const sessionKey = 'portfolio-local-counted'
      const stored = parseInt(localStorage.getItem(STORAGE_KEY) || '0', 10)
      let next = stored
      if (!sessionStorage.getItem(sessionKey)) {
        next = stored + 1
        localStorage.setItem(STORAGE_KEY, String(next))
        sessionStorage.setItem(sessionKey, '1')
      }
      if (active) {
        setCount(next || 1)
        setIsLiveAnalytics(false)
      }
    }

    init()
    return () => {
      active = false
    }
  }, [])

  return { count, isLiveAnalytics }
}
