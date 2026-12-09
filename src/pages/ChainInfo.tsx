import { publicClient } from '../config'
import { useLoad } from '../useLoad'
import { formatEther } from 'viem'
import { useWallet } from '../WalletContext'

export function ChainInfo() {
  const w = useWallet()
  const { data, error } = useLoad(async () => ({
    chainId: await publicClient.getChainId(),
    block: await publicClient.getBlockNumber(),
    balance: w.account ? await publicClient.getBalance({ address: w.account }) : undefined,
  }), [w.account])
  return (
    <div>
      <h2>Chain info</h2>
      {error && <p className="err">{error}</p>}
      {data && <ul><li>Chain id : {data.chainId}</li><li>Dernier bloc : {data.block.toString()}</li>{data.balance !== undefined && <li>Solde : {formatEther(data.balance)} ETH</li>}</ul>}
      <p>Adresse : {w.account ?? 'non connecte'}</p>
    </div>
  )
}
