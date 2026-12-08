import { useParams } from 'react-router-dom'
import { ADDR, baycAbi, publicClient } from '../config'
import { fetchMeta } from '../metadata'
import { useLoad } from '../useLoad'
import { Who } from '../Address'

export function BaycToken() {
  const { tokenId } = useParams()
  const { data, error } = useLoad(async () => {
    if (!tokenId || !/^\d+$/.test(tokenId)) throw new Error('Identifiant de token invalide.')
    const id = BigInt(tokenId)
    let owner: `0x${string}`
    try {
      owner = await publicClient.readContract({ address: ADDR.bayc, abi: baycAbi, functionName: 'ownerOf', args: [id] })
    } catch (e: any) {
      const reverted = e?.name === 'ContractFunctionExecutionError' && /revert|nonexistent|invalid token/i.test(e?.message ?? '')
      if (reverted) throw new Error(`Le token #${tokenId} n'existe pas.`)
      throw e
    }
    const uri = await publicClient.readContract({ address: ADDR.bayc, abi: baycAbi, functionName: 'tokenURI', args: [id] })
    return { owner, meta: await fetchMeta(uri) }
  }, [tokenId])
  return (
    <div>
      <h2>FakeBAYC #{tokenId}</h2>
      {error && <p style={{ color: 'crimson' }}>{error}</p>}
      {data && (
        <>
          {data.meta.image && <img src={data.meta.image} alt={`#${tokenId}`} width={320} />}
          <p>Proprietaire : <Who address={data.owner} to={`/fakeBayc/gallery/${data.owner}`} /></p>
          {data.meta.name && <p>Nom : {data.meta.name}</p>}
          {data.meta.description && <p>{data.meta.description}</p>}
          <ul>{data.meta.attributes?.map((a, i) => <li key={i}>{a.trait_type} : {String(a.value)}</li>)}</ul>
        </>
      )}
    </div>
  )
}
