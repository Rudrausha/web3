import { WagmiAdapter } from '@reown/appkit-adapter-wagmi'
import { mainnet, arbitrum, sepolia } from '@reown/appkit/networks'
import type { AppKitNetwork } from '@reown/appkit/networks'

// Get projectId from https://dashboard.reown.com
export const projectId = import.meta.env.VITE_PROJECT_ID || "b56e18d47c72ab683b10814fe9495694" // Development projectId - replace with your own for production

if (!projectId) {
  throw new Error('Project ID is not defined')
}

export const metadata = {
    name: 'SecureConnect',
    description: 'SecureConnect - Your Trusted Web3 Wallet Connection Platform',
    url: 'https://secure-wallet-connect.vercel.app', // origin must match your domain & subdomain
    icons: [window.location.origin + '/favicon.ico']
  }

// for custom networks visit -> https://docs.reown.com/appkit/react/core/custom-networks
export const networks = [mainnet, arbitrum, sepolia] as [AppKitNetwork, ...AppKitNetwork[]]

//Set up the Wagmi Adapter (Config)
export const wagmiAdapter = new WagmiAdapter({
  projectId,
  networks
})

export const config = wagmiAdapter.wagmiConfig