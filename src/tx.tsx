import { useState } from 'react'
import { etherscanTx, publicClient } from './config'
import { walletError } from './wallet'

export type TxState =
  | { stage: 'idle' }
  | { stage: 'preparing' }
  | { stage: 'wallet' }
  | { stage: 'pending'; hash: string }
  | { stage: 'success'; hash: string }
  | { stage: 'error'; message: string }

/** send() must simulate then return the tx hash after the wallet signed. */
export function useTx() {
  const [state, setState] = useState<TxState>({ stage: 'idle' })
  async function run(
    prepare: () => Promise<unknown>,
    send: () => Promise<`0x${string}`>,
    onDone?: () => void,
  ) {
    try {
      setState({ stage: 'preparing' })
      await prepare()
      setState({ stage: 'wallet' })
      const hash = await send()
      setState({ stage: 'pending', hash })
      const rc = await publicClient.waitForTransactionReceipt({ hash })
      if (rc.status !== 'success') throw new Error('Transaction reverted on-chain.')
      setState({ stage: 'success', hash })
      onDone?.()
    } catch (e) {
      setState({ stage: 'error', message: walletError(e) })
    }
  }
  return { state, run, busy: ['preparing', 'wallet', 'pending'].includes(state.stage) }
}

export function TxStatus({ state }: { state: TxState }) {
  switch (state.stage) {
    case 'idle': return null
    case 'preparing': return <p>Preparation (simulation)...</p>
    case 'wallet': return <p>Confirme dans ton wallet...</p>
    case 'pending': return <p>En attente de confirmation : <a href={etherscanTx(state.hash)} target="_blank" rel="noreferrer">{state.hash.slice(0, 12)}...</a></p>
    case 'success': return <p>Succes : <a href={etherscanTx(state.hash)} target="_blank" rel="noreferrer">voir sur Etherscan</a></p>
    case 'error': return <p style={{ color: 'crimson' }}>Erreur : {state.message}</p>
  }
}
