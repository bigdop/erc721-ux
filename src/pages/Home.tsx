import { ADDR, evaluatorAbi, pointsAbi, publicClient } from '../config'
import { useLoad } from '../useLoad'
import { useRequireWallet, useWallet } from '../WalletContext'
import { TxStatus, useTx } from '../tx'
import { Who } from '../Address'

const STEPS = ['Inscription (submitExercise)', 'FakeBAYC (ex1)', 'FakeNefturians (ex2)', 'FakeMeebits (ex3)']

export function Home() {
  const w = useWallet()
  const need = useRequireWallet()
  const submit = useTx()
  const { data, reload } = useLoad(async () => {
    if (!w.account) return undefined
    const done = await Promise.all(STEPS.map((_, i) =>
      publicClient.readContract({ address: ADDR.evaluator, abi: evaluatorAbi, functionName: 'exerciseProgression', args: [w.account!, BigInt(i)] })))
    const points = await publicClient.readContract({ address: ADDR.points, abi: pointsAbi, functionName: 'balanceOf', args: [w.account] })
    return { done, points }
  }, [w.account])

  if (!w.account)
    return (
      <div>
        <h1>ERC721 UX 101</h1>
        <button onClick={w.connectInjected}>Connecter (window.ethereum)</button>{' '}
        <button onClick={w.connectWC}>WalletConnect</button>
      </div>
    )
  return (
    <div>
      <div className="card">
        <p>Connecte : <Who address={w.account} /> <small>({w.account})</small></p>
        <p>Reseau : {w.chainId} {w.isSepolia ? '(Sepolia)' : '(mauvais reseau)'}</p>
        {!w.isSepolia && <button onClick={w.switchSepolia}>Passer sur Sepolia</button>}{' '}
        <button onClick={w.disconnect}>Deconnexion</button>
      </div>
      <div className="card">
        <h3>Progression {data && <small>({data.points.toString()} points)</small>}</h3>
        <ul>{STEPS.map((s, i) => <li key={s}>{data?.done[i] ? <span className="ok">fait</span> : 'a faire'} : {s}</li>)}</ul>
        <button disabled={submit.busy || data?.done[0] || !w.isSepolia} onClick={() => submit.run(
          async () => { const { account } = need(); await publicClient.simulateContract({ address: ADDR.evaluator, abi: evaluatorAbi, functionName: 'submitExercise', account }) },
          async () => { const { wc, account } = need(); return wc.writeContract({ address: ADDR.evaluator, abi: evaluatorAbi, functionName: 'submitExercise', account, chain: wc.chain }) },
          reload,
        )}>submitExercise</button>
        <TxStatus state={submit.state} />
      </div>
    </div>
  )
}
