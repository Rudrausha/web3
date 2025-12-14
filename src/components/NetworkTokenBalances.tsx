import { useAppKitAccount, useAppKitNetwork } from '@reown/appkit/react'
import { useReadContract } from 'wagmi'
import { formatUnits } from 'viem'
import { networks } from '../config'

// USDT contract addresses for different networks
const USDT_CONTRACTS: Record<number, `0x${string}`> = {
  1: '0xdac17f958d2ee523a2206206994597c13d831ec7', // Ethereum Mainnet
  56: '0x55d398326f99059ff775485246999027b3197955', // BSC
  137: '0xc2132d05d31c914a87c6611c10748aeb04b58e8f', // Polygon
  42161: '0xfd086bc7cd5c481dcc9c85ebe478a1c0b69fcbb9', // Arbitrum
  10: '0x94b008aa00579c1307b0ef2c499ad98a8ce58e58', // Optimism
  8453: '0x833589fcd6edb6e08f4c7c32d4f71b54bda02913', // Base
  250: '0x049d68029688eabf473097a2fc38ef61633a3c7a', // Fantom
  324: '0x493257fd37edb34451f62edf8d2a0c418852ba4c', // zkSync Era
  59144: '0xa219439258ca9da29e9cc4ce5596924745e12b93', // Linea
  534352: '0xf55bec9cafdbe8730f096aa55dad6d22d44099df', // Scroll
  5000: '0x201eba5cc46d2160616d7c8b3f2c6f0e2c5e3f6c', // Mantle
  100: '0x4ecaba5870353805a9f068101a40e0f32ed605c6', // Gnosis
  42220: '0x88eeC49252c8cbc039DCdB394c0c2BA2f1637EA0', // Celo
  1284: '0x818ec0a7fe18ff94269904fced6ae3dae6d6dc0b', // Moonbeam
  25: '0x66e428c3f679a9a15c2a5c5f676357d438964c99', // Cronos
  11155111: '0xa0b86991c6218b36c1d19d4a2e9eb0ce3606eb48', // Sepolia (testnet USDT)
}

// ERC20 ABI for balanceOf
const ERC20_ABI = [
  {
    constant: true,
    inputs: [{ name: '_owner', type: 'address' }],
    name: 'balanceOf',
    outputs: [{ name: 'balance', type: 'uint256' }],
    type: 'function',
  },
] as const


export const NetworkTokenBalances = () => {
  const { address, isConnected } = useAppKitAccount()
  const { chainId } = useAppKitNetwork()

  // Fetch USDT balance for current network
  const usdtContract = chainId && USDT_CONTRACTS[chainId as number] 
    ? USDT_CONTRACTS[chainId as number] 
    : undefined

  const { data: usdtBalance, isLoading: isLoadingUSDT } = useReadContract({
    address: usdtContract,
    abi: ERC20_ABI,
    functionName: 'balanceOf',
    args: address ? [address as `0x${string}`] : undefined,
    query: {
      enabled: !!usdtContract && !!address && isConnected,
    },
  })

  if (!isConnected) {
    return null
  }

  const formattedUSDT = usdtBalance && typeof usdtBalance === 'bigint'
    ? parseFloat(formatUnits(usdtBalance, 6)).toFixed(2) 
    : '0.00'

  return (
    <div className="info-card" style={{ marginTop: '1.5rem' }}>
      <h2 className="card-title">Token Balances</h2>
      <div className="wallet-info-grid">
        <div className="wallet-info-column">
          <div className="info-field">
            <span className="field-label">USDT Balance ({chainId ? networks.find(n => n.id === chainId)?.name : 'Current Network'})</span>
            <div className="field-value">
              {isLoadingUSDT ? (
                <span className="status-badge status-pending">Loading...</span>
              ) : (
                <span style={{ fontWeight: '600', color: 'var(--primary-violet-light)' }}>
                  {formattedUSDT} USDT
                </span>
              )}
            </div>
          </div>
        </div>
      </div>
      <div style={{ 
        marginTop: '1rem', 
        padding: '0.875rem', 
        background: 'rgba(139, 92, 246, 0.1)', 
        borderRadius: '8px',
        border: '1px solid rgba(139, 92, 246, 0.2)',
        fontSize: '0.875rem',
        color: 'var(--text-secondary)'
      }}>
        <div style={{ fontWeight: '600', marginBottom: '0.25rem', color: 'var(--primary-violet-light)' }}>
          💡 Token Information
        </div>
        <div style={{ lineHeight: '1.5' }}>
          USDT (Tether) is available on multiple networks. Switch networks to see USDT balances on different chains.
          USDT contract addresses are automatically detected for supported networks.
        </div>
      </div>
    </div>
  )
}
