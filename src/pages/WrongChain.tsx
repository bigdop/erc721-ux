import { Navigate } from 'react-router-dom'
import { useWallet } from '../WalletContext'

export function WrongChain() {
  const w = useWallet()
  if (!w.account || w.isSepolia) return <Navigate to="/" replace />
  return (
    <div>
      <h2>Mauvais reseau</h2>
      <p>Tu es sur la chaine {w.chainId}. Cette app fonctionne uniquement sur Sepolia (11155111).</p>
      <button onClick={w.switchSepolia}>Passer sur Sepolia</button>
    </div>
  )
}
