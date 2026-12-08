import { Link } from 'react-router-dom'
import { formatEther } from 'viem'
import { ADDR, evaluatorAbi, nefturiansAbi, publicClient } from '../config'
import { useLoad } from '../useLoad'
import { useRequireWallet, useWallet } from '../WalletContext'
import { TxStatus, useTx } from '../tx'

export function Nefturians() {
  const w = useWallet()
  const need = useRequireWallet()
  const { data, error, reload } = useLoad(async () => ({
    price: await publicClient.readContract({ address: ADDR.nefturians, abi: nefturiansAbi, functionName: 'tokenPrice' }),
  }), [])
  const buy = useTx()
  const ev = useTx()
  return (
    <div>
      <h2>FakeNefturians</h2>
      {error && <p style={{ color: 'crimson' }}>{error}</p>}
      {data && <p>Prix : {formatEther(data.price)} ETH</p>}
      <button disabled={!w.account || !data || buy.busy} onClick={() => data && buy.run(
        async () => { const { account } = need(); await publicClient.simulateContract({ address: ADDR.nefturians, abi: nefturiansAbi, functionName: 'buyAToken', account, value: data.price }) },
        async () => { const { wc, account } = need(); return wc.writeContract({ address: ADDR.nefturians, abi: nefturiansAbi, functionName: 'buyAToken', account, chain: wc.chain, value: data.price }) },
        reload,
      )}>Acheter un token</button>
      <TxStatus state={buy.state} />
      <h3>Evaluator</h3>
      <button disabled={!w.account || ev.busy} onClick={() => ev.run(
        async () => { const { account } = need(); await publicClient.simulateContract({ address: ADDR.evaluator, abi: evaluatorAbi, functionName: 'ex2_boughtFakeNefturians', account }) },
        async () => { const { wc, account } = need(); return wc.writeContract({ address: ADDR.evaluator, abi: evaluatorAbi, functionName: 'ex2_boughtFakeNefturians', account, chain: wc.chain }) },
      )}>Valider ex2</button>
      <TxStatus state={ev.state} />
      {w.account && <p><Link to={`/fakeNefturians/${w.account}`}>Mes tokens</Link></p>}
    </div>
  )
}
