import { WagmiAdapter } from '@reown/appkit-adapter-wagmi'
import { 
  mainnet,
  arbitrum,
  sepolia,
  bsc,
  polygon,
  avalanche,
  optimism,
  base,
  fantom,
  zkSync,
  linea,
  scroll,
  mantle,
  gnosis,
  celo,
  moonbeam,
  cronos,
  tron,
  tronNile,
  tronShasta,
  bscTestnet,
  polygonAmoy,
  avalancheFuji,
  optimismSepolia,
  baseSepolia
} from '@reown/appkit/networks'
import type { AppKitNetwork } from '@reown/appkit/networks'

// Get projectId from https://dashboard.reown.com
export const projectId = import.meta.env.VITE_PROJECT_ID || "b56e18d47c72ab683b10814fe9495694" // Development projectId - replace with your own for production

if (!projectId) {
  throw new Error('Project ID is not defined')
}

export const metadata = {
    name: 'SecureConnect',
    description: 'SecureConnect - Your Trusted Web3 Wallet Connection Platform',
    url: window.location.origin, // origin must match your domain & subdomain
    icons: [window.location.origin + '/favicon.ico']
  }

// Mainnet networks (17 popular networks + 6 testnets = 23 total)
// All networks imported from @reown/appkit/networks for proper AppKitNetwork type compatibility
export const networks = [
  mainnet,           // Ethereum Mainnet
  bsc,               // BNB Smart Chain
  polygon,           // Polygon
  avalanche,         // Avalanche
  arbitrum,          // Arbitrum One
  optimism,          // Optimism
  base,              // Base
  fantom,            // Fantom
  zkSync,            // zkSync Era
  linea,             // Linea
  scroll,            // Scroll
  mantle,            // Mantle
  gnosis,            // Gnosis Chain
  celo,              // Celo
  moonbeam,          // Moonbeam
  cronos,            // Cronos
  tron,              // Tron Mainnet (supports TRC-20 tokens like USDT)
  // Testnets
  tronNile,          // Tron Nile Testnet
  tronShasta,        // Tron Shasta Testnet
  sepolia,           // Ethereum Sepolia
  bscTestnet,        // BSC Testnet
  polygonAmoy,       // Polygon Amoy (replaced deprecated Mumbai)
  avalancheFuji,     // Avalanche Fuji
  optimismSepolia,   // Optimism Sepolia
  baseSepolia        // Base Sepolia
] as [AppKitNetwork, ...AppKitNetwork[]]

//Set up the Wagmi Adapter (Config)
export const wagmiAdapter = new WagmiAdapter({
  projectId,
  networks
})

export const config = wagmiAdapter.wagmiConfig
