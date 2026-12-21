import { useState, useEffect } from 'react'

type Totals = { total: number; live: number }
export function useVisitors() {
  const [counts, setCounts] = useState<Totals | null>()
  useEffect(() => {
    if (location.protocol === 'file:') return
    let pending: AbortController | undefined
    async function update() {
      if (document.hidden || pending) return
      const request = new AbortController()
      pending = request
      const timeout = setTimeout(() => request.abort(), 8000)
      try {
        const response = await fetch('/api/bento/visitors', {
          method: 'POST',
          cache: 'no-store',
          headers: { 'X-Bento-Visit': '1' },
          signal: request.signal,
        })
        if (!response.ok) throw Error()
        const { total, live } = await response.json()
        if (!Number.isSafeInteger(total) || !Number.isSafeInteger(live) || live < 0 || total < live)
          throw Error()
        if (request === pending) setCounts({ total, live })
      } catch {
        if (request === pending) setCounts(null)
      } finally {
        clearTimeout(timeout)
        if (request === pending) pending = undefined
      }
    }
    function sync() {
      pending?.abort()
      pending = undefined
      if (document.hidden) setCounts(undefined)
      else void update()
    }
    void update()
    const id = setInterval(update, 20000)
    document.addEventListener('visibilitychange', sync)
    window.addEventListener('online', sync)
    return () => {
      clearInterval(id)
      document.removeEventListener('visibilitychange', sync)
      window.removeEventListener('online', sync)
      pending?.abort()
      pending = undefined
    }
  }, [])
  return counts
}
