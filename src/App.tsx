import { Link, Navigate, Route, Routes } from 'react-router-dom'
import QRCode from 'qrcode'
import { useEffect, useState } from 'react'
import { useWallet } from './WalletContext'
import { Who } from './Address'
import { Home } from './pages/Home'
import { ChainInfo } from './pages/ChainInfo'
import { WrongChain } from './pages/WrongChain'
import { Bayc } from './pages/Bayc'
import { BaycToken } from './pages/BaycToken'
import { BaycGallery } from './pages/BaycGallery'
import { Nefturians } from './pages/Nefturians'
import { NefturiansOwner } from './pages/NefturiansOwner'
import { Meebits } from './pages/Meebits'

function ThemeToggle() {
  const [dark, setDark] = useState(() => document.documentElement.dataset.theme
    ? document.documentElement.dataset.theme === 'dark'
    : window.matchMedia('(prefers-color-scheme: dark)').matches)
  useEffect(() => { document.documentElement.dataset.theme = dark ? 'dark' : 'light' }, [dark])
  return <button onClick={() => setDark(!dark)} aria-label="Theme">{dark ? 'Clair' : 'Sombre'}</button>
}

function Qr({ uri }: { uri: string }) {
  const [src, setSrc] = useState('')
  useEffect(() => { QRCode.toDataURL(uri, { width: 260 }).then(setSrc) }, [uri])
  return src ? <img src={src} alt="QR WalletConnect" /> : null
}

export function App() {
  const w = useWallet()
  const connected = !!w.account
  return (
    <div className="app">
      <nav>
        <Link to="/">Accueil</Link>
        <Link to="/chain-info">Chain info</Link>
        <Link to="/fakeBayc">FakeBAYC</Link>
        <Link to="/fakeNefturians">FakeNefturians</Link>
        <Link to="/fakeMeebits">FakeMeebits</Link>
        <span className="right">{connected ? <Who address={w.account!} /> : 'non connecte'}<ThemeToggle /></span>
      </nav>
      {w.error && <p className="err">{w.error}</p>}
      {w.wcUri && (<div><p>Scanne avec ton wallet :</p><Qr uri={w.wcUri} /></div>)}
      <hr />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/wrong-network" element={<WrongChain />} />
        <Route path="/chain-info" element={<Guard><ChainInfo /></Guard>} />
        <Route path="/fakeBayc" element={<Guard><Bayc /></Guard>} />
        <Route path="/fakeBayc/gallery/:address" element={<Guard><BaycGallery /></Guard>} />
        <Route path="/fakeBayc/:tokenId" element={<Guard><BaycToken /></Guard>} />
        <Route path="/fakeNefturians" element={<Guard><Nefturians /></Guard>} />
        <Route path="/fakeNefturians/:address" element={<Guard><NefturiansOwner /></Guard>} />
        <Route path="/fakeMeebits" element={<Guard><Meebits /></Guard>} />
      </Routes>
    </div>
  )
}

/** Redirect to the error page when a wallet is connected on the wrong chain. */
function Guard({ children }: { children: React.ReactNode }) {
  const w = useWallet()
  if (w.account && !w.isSepolia) return <Navigate to="/wrong-network" replace />
  return <>{children}</>
}
