import { useWallet } from '../WalletContext'
import { Who } from '../Address'

export function Home() {
  const w = useWallet()
  if (w.account)
    return (
      <div>
        <p>Connecte : <Who address={w.account} /> <small>({w.account})</small></p>
        <p>Reseau : {w.chainId} {w.isSepolia ? '(Sepolia)' : '(mauvais reseau)'}</p>
        {!w.isSepolia && <button onClick={w.switchSepolia}>Passer sur Sepolia</button>}{' '}
        <button onClick={w.disconnect}>Deconnexion</button>
      </div>
    )
  return (
    <div>
      <h1>ERC721 UX 101</h1>
      <button onClick={w.connectInjected}>Connecter (window.ethereum)</button>{' '}
      <button onClick={w.connectWC}>WalletConnect</button>
    </div>
  )
}
