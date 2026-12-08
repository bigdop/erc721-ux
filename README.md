# ERC721 UX 101

dApp Vite + React + TypeScript + viem sur Sepolia (FakeBAYC, FakeNefturians, FakeMeebits).
Wallet : `window.ethereum` et WalletConnect v2 sans librairie de connecteurs.

## Lancer
```
npm install
cp .env.example .env.local   # renseigner VITE_SEPOLIA_RPC_URL et VITE_WALLETCONNECT_PROJECT_ID
npm run dev
```

## Routes
`/`, `/chain-info`, `/wrong-chain`, `/fakeBayc`, `/fakeBayc/:tokenId`, `/fakeBayc/gallery/:address`,
`/fakeNefturians`, `/fakeNefturians/:address`, `/fakeMeebits`.

Chaque transaction : simulation, signature, attente, lien Etherscan, erreurs lisibles. Noms ENS via mainnet.
