import { Link } from 'react-router-dom'
import { useEnsName } from './ens'

export function Who({ address, to }: { address: string; to?: string }) {
  const ens = useEnsName(address)
  const label = ens ?? `${address.slice(0, 6)}...${address.slice(-4)}`
  return to ? <Link to={to}>{label}</Link> : <span title={address}>{label}</span>
}
