import { SEPOLIA_HEX, SEPOLIA_RPC, WC_PROJECT_ID } from './config'

export type Eip1193 = {
  request(args: { method: string; params?: unknown[] | object }): Promise<unknown>
  on?(event: string, cb: (...a: any[]) => void): void
  removeListener?(event: string, cb: (...a: any[]) => void): void
  disconnect?(): Promise<void>
}

export const parseChainId = (v: unknown): number =>
  typeof v === 'string' ? parseInt(v, v.startsWith('0x') ? 16 : 10) : Number(v)

export async function connectInjected(): Promise<{ provider: Eip1193; account: string; chainId: number }> {
  const provider = (window as any).ethereum as Eip1193 | undefined
  if (!provider) throw new Error('Aucun wallet injecte (window.ethereum) detecte.')
  const accounts = (await provider.request({ method: 'eth_requestAccounts' })) as string[]
  const chainId = parseChainId(await provider.request({ method: 'eth_chainId' }))
  return { provider, account: accounts[0], chainId }
}

export async function connectWalletConnect(
  onUri: (uri: string) => void,
): Promise<{ provider: Eip1193; account: string; chainId: number }> {
  if (!WC_PROJECT_ID) throw new Error('VITE_WALLETCONNECT_PROJECT_ID manquant.')
  const { EthereumProvider } = await import('@walletconnect/ethereum-provider')
  const provider = await EthereumProvider.init({
    projectId: WC_PROJECT_ID,
    chains: [11155111],
    optionalChains: [11155111],
    showQrModal: false,
    rpcMap: { 11155111: SEPOLIA_RPC },
  })
  provider.on('display_uri', onUri)
  await provider.connect()
  const accounts = (await provider.request({ method: 'eth_accounts' })) as string[]
  return { provider: provider as unknown as Eip1193, account: accounts[0], chainId: parseChainId(provider.chainId) }
}

export async function switchToSepolia(provider: Eip1193) {
  try {
    await provider.request({ method: 'wallet_switchEthereumChain', params: [{ chainId: SEPOLIA_HEX }] })
  } catch (e: any) {
    if (e?.code === 4902 || e?.data?.originalError?.code === 4902) {
      await provider.request({
        method: 'wallet_addEthereumChain',
        params: [
          {
            chainId: SEPOLIA_HEX,
            chainName: 'Sepolia',
            nativeCurrency: { name: 'Sepolia Ether', symbol: 'ETH', decimals: 18 },
            rpcUrls: [SEPOLIA_RPC],
            blockExplorerUrls: ['https://sepolia.etherscan.io'],
          },
        ],
      })
    } else throw e
  }
}

export function walletError(e: any): string {
  if (e?.code === 4001 || /user rejected|denied/i.test(e?.message ?? '')) return 'Demande refusee dans le wallet.'
  if (e?.code === -32002) return 'Une demande est deja ouverte dans le wallet.'
  return e?.shortMessage || e?.message || String(e)
}
