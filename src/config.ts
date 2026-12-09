import { createPublicClient, http, parseAbi } from 'viem'
import { mainnet, sepolia } from 'viem/chains'

export const SEPOLIA_ID = sepolia.id
export const SEPOLIA_HEX = '0xaa36a7'

export const SEPOLIA_RPC =
  import.meta.env.VITE_SEPOLIA_RPC_URL || 'https://ethereum-sepolia-rpc.publicnode.com'
export const MAINNET_RPC =
  import.meta.env.VITE_MAINNET_RPC_URL || 'https://ethereum-rpc.publicnode.com'
export const WC_PROJECT_ID = import.meta.env.VITE_WALLETCONNECT_PROJECT_ID || ''

export const ADDR = {
  points: '0x996BA4faE3a3c2d07aC780401B07E103553eAB92',
  evaluator: '0xe446502701fA5808DB07D817B00B660fB5EA6bFB',
  bayc: '0x262fc337408995376b35f950e98b7fB60CF691f5',
  nefturians: '0x4F4f92733eEEe8405764EaA6D2B7304B59642469',
  meebits: '0x589d269675BE36E4cFc3a4e04c9E5dad2ef2C4d6',
  claimer: '0xA45C08F929dfEf9a2B3E9eB3A5f9728F594f215a',
} as const

export const baycAbi = parseAbi([
  'function name() view returns (string)',
  'function totalSupply() view returns (uint256)',
  'function balanceOf(address) view returns (uint256)',
  'function tokenOfOwnerByIndex(address,uint256) view returns (uint256)',
  'function ownerOf(uint256) view returns (address)',
  'function tokenURI(uint256) view returns (string)',
  'function claimAToken()',
])

export const nefturiansAbi = parseAbi([
  'function name() view returns (string)',
  'function tokenPrice() view returns (uint256)',
  'function totalSupply() view returns (uint256)',
  'function balanceOf(address) view returns (uint256)',
  'function tokenOfOwnerByIndex(address,uint256) view returns (uint256)',
  'function buyAToken() payable',
])

export const claimerAbi = parseAbi([
  'function tokensThatWereClaimed(uint256) view returns (bool)',
  'function maxTokenId() view returns (uint256)',
  'function claimAToken(uint256 tokenId, bytes signature) payable',
])

export const meebitsAbi = parseAbi([
  'function balanceOf(address) view returns (uint256)',
  'function ownerOf(uint256) view returns (address)',
])

export const evaluatorAbi = parseAbi([
  'function hasSubmitted(address) view returns (bool)',
  'function exerciseProgression(address,uint256) view returns (bool)',
  'function submitExercise()',
  'function ex1_claimedFakeBAYC()',
  'function ex2_boughtFakeNefturians()',
  'function ex3_claimedFakeMeebits()',
])

export const pointsAbi = parseAbi([
  'function balanceOf(address) view returns (uint256)',
  'function symbol() view returns (string)',
])

export const publicClient = createPublicClient({ chain: sepolia, transport: http(SEPOLIA_RPC) })
export const mainnetClient = createPublicClient({ chain: mainnet, transport: http(MAINNET_RPC) })

export const etherscanTx = (h: string) => `https://sepolia.etherscan.io/tx/${h}`
