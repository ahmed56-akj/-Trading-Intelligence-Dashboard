import { useEffect, useState } from 'react'
import { getMarkets } from '../services/cryptoApi'

export function useMarkets() {
  const [markets, setMarkets] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let active = true
    setLoading(true)
    setError('')
    getMarkets(1, 40)
      .then((data) => active && setMarkets(Array.isArray(data) ? data : []))
      .catch((err) => active && setError(err.message))
      .finally(() => active && setLoading(false))
    return () => { active = false }
  }, [attempt])

  return { markets, loading, error, retry: () => setAttempt((value) => value + 1) }
}
