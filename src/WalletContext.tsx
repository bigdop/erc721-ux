import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { createWalletClient, custom, type WalletClient } from 'viem'
import { sepolia } from 'viem/chains'
import { SEPOLIA_ID } from './config'
import { connectInjected, connectWalletConnect, parseChainId, switchToSepolia, walletError, type Eip1193 } from './wallet'

type Ctx = {
  account?: `0x${string}`
  chainId?: number
  provider?: Eip1193
  walletClient?: WalletClient
  isSepolia: boolean
  error?: string
  wcUri?: string
  connectInjected(): Promise<void>
  connectWC(): Promise<void>
  switchSepolia(): Promise<void>
  disconnect(): void
}

const C = createContext<Ctx>(null as never)
export const useWallet = () => useContext(C)

export function WalletProvider({ children }: { children: ReactNode }) {
  const [provider, setProvider] = useState<Eip1193>()
  const [account, setAccount] = useState<`0x${string}`>()
  const [chainId, setChainId] = useState<number>()
  const [error, setError] = useState<string>()
  const [wcUri, setWcUri] = useState<string>()

  useEffect(() => {
    if (!provider?.on) return
    const onAcc = (a: string[]) => setAccount(a[0] as `0x${string}` | undefined)
    const onChain = (c: unknown) => setChainId(parseChainId(c))
    const onDisc = () => { setAccount(undefined); setProvider(undefined) }
    provider.on('accountsChanged', onAcc)
    provider.on('chainChanged', onChain)
    provider.on('disconnect', onDisc)
    return () => {
      provider.removeListener?.('accountsChanged', onAcc)
      provider.removeListener?.('chainChanged', onChain)
      provider.removeListener?.('disconnect', onDisc)
    }
  }, [provider])

  const apply = (r: { provider: Eip1193; account: string; chainId: number }) => {
    setProvider(r.provider); setAccount(r.account as `0x${string}`); setChainId(r.chainId); setError(undefined)
  }

  const value = useMemo<Ctx>(() => ({
    account, chainId, provider, error, wcUri,
    isSepolia: chainId === SEPOLIA_ID,
    walletClient: provider && account
      ? createWalletClient({ account, chain: sepolia, transport: custom(provider) })
      : undefined,
    connectInjected: async () => { try { apply(await connectInjected()) } catch (e) { setError(walletError(e)) } },
    connectWC: async () => {
      try { apply(await connectWalletConnect(setWcUri)); setWcUri(undefined) }
      catch (e) { setWcUri(undefined); setError(walletError(e)) }
    },
    switchSepolia: async () => { if (provider) try { await switchToSepolia(provider) } catch (e) { setError(walletError(e)) } },
    disconnect: () => { provider?.disconnect?.().catch(() => {}); setProvider(undefined); setAccount(undefined); setChainId(undefined) },
  }), [account, chainId, provider, error, wcUri])

  return <C.Provider value={value}>{children}</C.Provider>
}

export const useRequireWallet = () => {
  const w = useWallet()
  return useCallback(() => {
    if (!w.walletClient || !w.account) throw new Error('Connecte ton wallet.')
    return { wc: w.walletClient, account: w.account }
  }, [w.walletClient, w.account])
}
