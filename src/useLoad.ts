import { useEffect, useState, type DependencyList } from 'react'

export function useLoad<T>(fn: () => Promise<T>, deps: DependencyList) {
  const [data, setData] = useState<T>()
  const [error, setError] = useState<string>()
  const [n, setN] = useState(0)
  useEffect(() => {
    let alive = true
    setError(undefined)
    fn().then((d) => alive && setData(d)).catch((e) => alive && setError(e?.shortMessage || e?.message || String(e)))
    return () => { alive = false }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, n])
  return { data, error, reload: () => setN((x) => x + 1) }
}
