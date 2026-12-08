import { useEffect, useState } from 'react'
import { mainnetClient } from './config'

export function useEnsName(address?: string) {
  const [name, setName] = useState<string | null>(null)
  useEffect(() => {
    setName(null)
    if (!address) return
    let alive = true
    mainnetClient.getEnsName({ address: address as `0x${string}` })
      .then((n) => alive && setName(n))
      .catch(() => {})
    return () => { alive = false }
  }, [address])
  return name
}
