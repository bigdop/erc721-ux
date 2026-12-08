import { Link } from 'react-router-dom'
import { ADDR, baycAbi, evaluatorAbi, publicClient } from '../config'
import { useLoad } from '../useLoad'
import { useRequireWallet, useWallet } from '../WalletContext'
import { TxStatus, useTx } from '../tx'

export function Bayc() {
  const w = useWallet()
  const need = useRequireWallet()
  const { data, error, reload } = useLoad(async () => {
    const [name, total, submitted] = await Promise.all([
      publicClient.readContract({ address: ADDR.bayc, abi: baycAbi, functionName: 'name' }),
      publicClient.readContract({ address: ADDR.bayc, abi: baycAbi, functionName: 'totalSupply' }),
      w.account
        ? publicClient.readContract({ address: ADDR.evaluator, abi: evaluatorAbi, functionName: 'hasSubmitted', args: [w.account] })
        : Promise.resolve(false),
    ])
    return { name, total, submitted }
  }, [w.account])
  const claim = useTx()
  const evalTx = useTx()

  const call = (tx: ReturnType<typeof useTx>, address: `0x${string}`, abi: any, fn: string) =>
    tx.run(
      async () => { const { account } = need(); await publicClient.simulateContract({ address, abi, functionName: fn, account }) },
      async () => { const { wc, account } = need(); return wc.writeContract({ address, abi, functionName: fn, account, chain: wc.chain }) },
      reload,
    )

  return (
    <div>
      <h2>{data?.name ?? 'FakeBAYC'}</h2>
      {error && <p style={{ color: 'crimson' }}>{error}</p>}
      {data && <p>Total mint : {data.total.toString()}</p>}
      <button disabled={!w.account || claim.busy} onClick={() => call(claim, ADDR.bayc, baycAbi, 'claimAToken')}>Claim un token</button>
      <TxStatus state={claim.state} />
      <h3>Evaluator</h3>
      <button disabled={!w.account || evalTx.busy || data?.submitted} onClick={() => call(evalTx, ADDR.evaluator, evaluatorAbi, 'submitExercise')}>submitExercise {data?.submitted ? '(deja fait)' : ''}</button>{' '}
      <button disabled={!w.account || evalTx.busy} onClick={() => call(evalTx, ADDR.evaluator, evaluatorAbi, 'ex1_claimedFakeBAYC')}>Valider ex1</button>
      <TxStatus state={evalTx.state} />
      {w.account && <p><Link to={`/fakeBayc/gallery/${w.account}`}>Ma galerie</Link></p>}
    </div>
  )
}
