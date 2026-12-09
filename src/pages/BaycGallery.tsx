import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { isAddress } from 'viem'
import { ADDR, baycAbi, publicClient } from '../config'
import { fetchMeta } from '../metadata'
import { useLoad } from '../useLoad'
import { Who } from '../Address'

const PAGE = 12

export function BaycGallery() {
  const { address } = useParams()
  const [page, setPage] = useState(0)
  const { data, error } = useLoad(async () => {
    if (!address || !isAddress(address)) throw new Error('Adresse invalide.')
    const total = Number(await publicClient.readContract({ address: ADDR.bayc, abi: baycAbi, functionName: 'balanceOf', args: [address] }))
    const from = page * PAGE
    const ids = await Promise.all(
      Array.from({ length: Math.max(0, Math.min(PAGE, total - from)) }, (_, i) =>
        publicClient.readContract({ address: ADDR.bayc, abi: baycAbi, functionName: 'tokenOfOwnerByIndex', args: [address, BigInt(from + i)] })),
    )
    return { total, ids }
  }, [address, page])
  const pages = data ? Math.max(1, Math.ceil(data.total / PAGE)) : 1
  return (
    <div>
      <h2>Galerie de {address && isAddress(address) ? <Who address={address} /> : address}</h2>
      {error && <p className="err">{error}</p>}
      {data?.total === 0 && <p>Aucun token.</p>}
      <div className="grid">{data?.ids.map((id) => <Card key={id.toString()} id={id} />)}</div>
      {data && data.total > PAGE && (
        <p>
          <button disabled={page === 0} onClick={() => setPage(page - 1)}>Precedent</button>{' '}
          Page {page + 1} / {pages}{' '}
          <button disabled={page + 1 >= pages} onClick={() => setPage(page + 1)}>Suivant</button>
        </p>
      )}
    </div>
  )
}

function Card({ id }: { id: bigint }) {
  const { data } = useLoad(async () => fetchMeta(await publicClient.readContract({ address: ADDR.bayc, abi: baycAbi, functionName: 'tokenURI', args: [id] })), [id])
  return (
    <Link to={`/fakeBayc/${id}`}>
      {data?.image ? <img src={data.image} loading="lazy" alt={`#${id}`} /> : <div style={{ aspectRatio: '1', background: 'var(--card)' }} />}
      <div>#{id.toString()}</div>
    </Link>
  )
}
