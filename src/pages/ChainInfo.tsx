import { publicClient } from '../config'
import { useLoad } from '../useLoad'
import { useWallet } from '../WalletContext'

export function ChainInfo() {
  const w = useWallet()
  const { data, error } = useLoad(async () => ({
    chainId: await publicClient.getChainId(),
    block: await publicClient.getBlockNumber(),
  }), [])
  return (
    <div>
      <h2>Chain info</h2>
      {error && <p style={{ color: 'crimson' }}>{error}</p>}
      {data && <ul><li>Chain id : {data.chainId}</li><li>Dernier bloc : {data.block.toString()}</li></ul>}
      <p>Adresse : {w.account ?? 'non connecte'}</p>
    </div>
  )
}
