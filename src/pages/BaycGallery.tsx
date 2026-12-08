import { Link, useParams } from 'react-router-dom'
import { isAddress } from 'viem'
import { ADDR, baycAbi, publicClient } from '../config'
import { useLoad } from '../useLoad'
import { Who } from '../Address'

export function BaycGallery() {
  const { address } = useParams()
  const { data, error } = useLoad(async () => {
    if (!address || !isAddress(address)) throw new Error('Adresse invalide.')
    const bal = await publicClient.readContract({ address: ADDR.bayc, abi: baycAbi, functionName: 'balanceOf', args: [address] })
    return Promise.all(
      Array.from({ length: Number(bal) }, (_, i) =>
        publicClient.readContract({ address: ADDR.bayc, abi: baycAbi, functionName: 'tokenOfOwnerByIndex', args: [address, BigInt(i)] }),
      ),
    )
  }, [address])
  return (
    <div>
      <h2>Galerie de {address && isAddress(address) ? <Who address={address} /> : address}</h2>
      {error && <p style={{ color: 'crimson' }}>{error}</p>}
      {data?.length === 0 && <p>Aucun token.</p>}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
        {data?.map((id) => <Card key={id.toString()} id={id} />)}
      </div>
    </div>
  )
}

import { fetchMeta } from '../metadata'
function Card({ id }: { id: bigint }) {
  const { data } = useLoad(async () => fetchMeta(await publicClient.readContract({ address: ADDR.bayc, abi: baycAbi, functionName: 'tokenURI', args: [id] })), [id])
  return (
    <Link to={`/fakeBayc/${id}`} style={{ width: 150 }}>
      {data?.image ? <img src={data.image} loading="lazy" alt={`#${id}`} width={150} /> : <div style={{ width: 150, height: 150, background: '#eee' }} />}
      <div>#{id.toString()}</div>
    </Link>
  )
}
