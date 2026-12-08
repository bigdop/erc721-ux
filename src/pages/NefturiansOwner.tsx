import { useParams } from 'react-router-dom'
import { isAddress } from 'viem'
import { ADDR, nefturiansAbi, publicClient } from '../config'
import { useLoad } from '../useLoad'
import { Who } from '../Address'

export function NefturiansOwner() {
  const { address } = useParams()
  const { data, error } = useLoad(async () => {
    if (!address || !isAddress(address)) throw new Error('Adresse invalide.')
    const bal = await publicClient.readContract({ address: ADDR.nefturians, abi: nefturiansAbi, functionName: 'balanceOf', args: [address] })
    return Promise.all(Array.from({ length: Number(bal) }, (_, i) =>
      publicClient.readContract({ address: ADDR.nefturians, abi: nefturiansAbi, functionName: 'tokenOfOwnerByIndex', args: [address, BigInt(i)] })))
  }, [address])
  return (
    <div>
      <h2>Nefturians de {address && isAddress(address) ? <Who address={address} /> : address}</h2>
      {error && <p style={{ color: 'crimson' }}>{error}</p>}
      {data?.length === 0 && <p>Aucun token.</p>}
      <ul>{data?.map((id) => <li key={id.toString()}>#{id.toString()}</li>)}</ul>
    </div>
  )
}
