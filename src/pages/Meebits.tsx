import { useState } from 'react'
import { ADDR, claimerAbi, evaluatorAbi, publicClient } from '../config'
import sigs from '../signatures.json'
import { useLoad } from '../useLoad'
import { useRequireWallet, useWallet } from '../WalletContext'
import { TxStatus, useTx } from '../tx'

const signatures = sigs as { tokenNumber: number; signature: `0x${string}` }[]

export function Meebits() {
  const w = useWallet()
  const need = useRequireWallet()
  const [sel, setSel] = useState<number>()
  const { data, error, reload } = useLoad(async () => {
    const flags = await Promise.all(signatures.map((s) =>
      publicClient.readContract({ address: ADDR.claimer, abi: claimerAbi, functionName: 'tokensThatWereClaimed', args: [BigInt(s.tokenNumber)] })))
    return signatures.filter((_, i) => !flags[i])
  }, [])
  const claim = useTx()
  const ev = useTx()
  const chosen = data?.find((s) => s.tokenNumber === sel)
  return (
    <div>
      <h2>FakeMeebits</h2>
      {error && <p style={{ color: 'crimson' }}>{error}</p>}
      <label>Token non reclame :{' '}
        <select value={sel ?? ''} onChange={(e) => setSel(e.target.value === '' ? undefined : Number(e.target.value))}>
          <option value="">-- choisir --</option>
          {data?.map((s) => <option key={s.tokenNumber} value={s.tokenNumber}>#{s.tokenNumber}</option>)}
        </select>
      </label>
      {chosen && <p><small>Signature : {chosen.signature.slice(0, 20)}...</small></p>}
      <button disabled={!w.account || !chosen || claim.busy} onClick={() => chosen && claim.run(
        async () => { const { account } = need(); await publicClient.simulateContract({ address: ADDR.claimer, abi: claimerAbi, functionName: 'claimAToken', args: [BigInt(chosen.tokenNumber), chosen.signature], account }) },
        async () => { const { wc, account } = need(); return wc.writeContract({ address: ADDR.claimer, abi: claimerAbi, functionName: 'claimAToken', args: [BigInt(chosen.tokenNumber), chosen.signature], account, chain: wc.chain }) },
        () => { setSel(undefined); reload() },
      )}>Claim</button>
      <TxStatus state={claim.state} />
      <h3>Evaluator</h3>
      <button disabled={!w.account || ev.busy} onClick={() => ev.run(
        async () => { const { account } = need(); await publicClient.simulateContract({ address: ADDR.evaluator, abi: evaluatorAbi, functionName: 'ex3_claimedFakeMeebits', account }) },
        async () => { const { wc, account } = need(); return wc.writeContract({ address: ADDR.evaluator, abi: evaluatorAbi, functionName: 'ex3_claimedFakeMeebits', account, chain: wc.chain }) },
      )}>Valider ex3</button>
      <TxStatus state={ev.state} />
    </div>
  )
}
