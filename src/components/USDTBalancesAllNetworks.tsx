import { useEffect, useState } from 'react'
import { useAppKitAccount, useAppKitNetwork } from '@reown/appkit/react'
import { formatUnits, createPublicClient, http } from 'viem'
import { 
  mainnet, bsc, polygon, arbitrum, optimism, base, avalanche, fantom,
  zkSync, linea, scroll, mantle, gnosis, celo, moonbeam, cronos
} from 'viem/chains'
import { networks } from '../config'

interface NetworkUSDTBalance {
  networkId: number | string
  networkName: string
  usdtBalance: string
  usdtValue: number
  isLoading: boolean
  error: string | null
  isTron?: boolean
}

// Map chain IDs to viem chains for RPC access
import type { Chain } from 'viem'

const getViemChain = (chainId: number): Chain | undefined => {
  const chainMap: Record<number, Chain> = {
    1: mainnet,
    56: bsc,
    137: polygon,
    42161: arbitrum,
    10: optimism,
    8453: base,
    43114: avalanche,
    250: fantom,
    324: zkSync,
    59144: linea,
    534352: scroll,
    5000: mantle,
    100: gnosis,
    42220: celo,
    1284: moonbeam,
    25: cronos,
  }
  return chainMap[chainId]
}

// Fetch USDT balance for EVM network using viem public client
const fetchEVMUSDTBalance = async (
  chainId: number,
  address: string,
  networkName: string
): Promise<NetworkUSDTBalance> => {
  try {
    const viemChain = getViemChain(chainId)
    if (!viemChain) {
      return {
        networkId: chainId,
        networkName,
        usdtBalance: '0.00',
        usdtValue: 0,
        isLoading: false,
        error: 'Network not supported',
      }
    }

    // Get USDT contract address from API
    const usdtContract = await getUSDTContractAddress(chainId)
    if (!usdtContract) {
      return {
        networkId: chainId,
        networkName,
        usdtBalance: '0.00',
        usdtValue: 0,
        isLoading: false,
        error: 'USDT not available on this network',
      }
    }

    // Create public client and fetch balance
    const publicClient = createPublicClient({
      chain: viemChain,
      transport: http(),
    })

    // ERC20 balanceOf ABI
    const balance = await publicClient.readContract({
      address: usdtContract as `0x${string}`,
      abi: [{
        constant: true,
        inputs: [{ name: '_owner', type: 'address' }],
        name: 'balanceOf',
        outputs: [{ name: 'balance', type: 'uint256' }],
        type: 'function',
      }],
      functionName: 'balanceOf',
      args: [address as `0x${string}`],
    })

    const formattedBalance = parseFloat(formatUnits(balance as bigint, 6))
    const usdtValue = formattedBalance * 1 // 1 USDT = 1 USD

    return {
      networkId: chainId,
      networkName,
      usdtBalance: formattedBalance.toFixed(2),
      usdtValue,
      isLoading: false,
      error: null,
    }
  } catch (err) {
    return {
      networkId: chainId,
      networkName,
      usdtBalance: '0.00',
      usdtValue: 0,
      isLoading: false,
      error: err instanceof Error ? err.message : 'Failed to fetch',
    }
  }
}


// Fetch USDT contract address from token registry API
const getUSDTContractAddress = async (chainId: number): Promise<string | null> => {
  try {
    // Use 1inch token registry or similar API
    // For now, using known addresses as USDT contracts are standardized
    // In production, fetch from: https://api.1inch.io/v5.0/{chainId}/tokens
    const response = await fetch(`https://tokens.1inch.io/v1.1/${chainId}`)
    if (response.ok) {
      const tokens = await response.json()
      const usdtToken = tokens.find((token: any) => 
        token.symbol === 'USDT' && token.name === 'Tether USD'
      )
      if (usdtToken) {
        return usdtToken.address
      }
    }
  } catch (error) {
    console.log('Token registry API failed, using known addresses')
  }
  
  // Fallback to known addresses (USDT contracts are standardized)
  const knownAddresses: Record<number, string> = {
    1: '0xdac17f958d2ee523a2206206994597c13d831ec7',
    56: '0x55d398326f99059ff775485246999027b3197955',
    137: '0xc2132d05d31c914a87c6611c10748aeb04b58e8f',
    42161: '0xfd086bc7cd5c481dcc9c85ebe478a1c0b69fcbb9',
    10: '0x94b008aa00579c1307b0ef2c499ad98a8ce58e58',
    8453: '0x833589fcd6edb6e08f4c7c32d4f71b54bda02913',
    43114: '0x9702230A8Ea53601f5cD2dc00fDBc13d4dF4A8c7',
  }
  return knownAddresses[chainId] || null
}

// Fetch Tron USDT balance using TronGrid API
const fetchTronUSDTBalance = async (tronAddress: string): Promise<NetworkUSDTBalance> => {
  try {
    const tronUSDTContract = 'TR7NHqjeKQxGTCi8q8ZY4pL8otSzgjLj6t'
    
    // Validate Tron address format (should start with T and be 34 chars)
    if (!tronAddress || (!tronAddress.startsWith('T') && tronAddress.length !== 34)) {
      // Invalid Tron address format
      return {
        networkId: 728126428,
        networkName: 'Tron',
        usdtBalance: '0.00',
        usdtValue: 0,
        isLoading: false,
        error: 'Invalid Tron address format',
        isTron: true,
      }
    }
    
    // Use TronGrid API to fetch token balance
    // Fetch all tokens for the account
    const response = await fetch(
      `https://api.trongrid.io/v1/accounts/${tronAddress}/tokens`,
      { 
        method: 'GET',
        headers: { 
          'Content-Type': 'application/json',
          'TRON-PRO-API-KEY': '', // Add your API key if needed
        } 
      }
    )
    
    if (!response.ok) {
      throw new Error(`TronGrid API error: ${response.status}`)
    }
    
    const data = await response.json()
    
    if (data.data && Array.isArray(data.data)) {
      interface TronToken {
        token_address: string
        balance: string
      }
      const usdtToken = data.data.find((token: TronToken) => 
        token.token_address === tronUSDTContract || 
        token.token_address?.toLowerCase() === tronUSDTContract.toLowerCase()
      )
      
      if (usdtToken && usdtToken.balance) {
        const balance = parseFloat(usdtToken.balance) / 1e6 // USDT has 6 decimals on Tron
        return {
          networkId: 728126428,
          networkName: 'Tron',
          usdtBalance: balance.toFixed(2),
          usdtValue: balance,
          isLoading: false,
          error: null,
          isTron: true,
        }
      }
    }
    
    // No USDT found or zero balance
    return {
      networkId: 728126428,
      networkName: 'Tron',
      usdtBalance: '0.00',
      usdtValue: 0,
      isLoading: false,
      error: null,
      isTron: true,
    }
  } catch (error) {
    return {
      networkId: 728126428,
      networkName: 'Tron',
      usdtBalance: '0.00',
      usdtValue: 0,
      isLoading: false,
      error: error instanceof Error ? error.message : 'Failed to fetch Tron balance',
      isTron: true,
    }
  }
}

export const USDTBalancesAllNetworks = () => {
  const { address, isConnected, caipAddress } = useAppKitAccount()
  const { switchNetwork } = useAppKitNetwork()
  const [balances, setBalances] = useState<NetworkUSDTBalance[]>([])
  const [isLoading, setIsLoading] = useState(false)
  
  // Extract Tron address from CAIP address if available
  const getTronAddress = (): string | null => {
    if (!caipAddress && !address) return null
    
    // Check CAIP address for Tron namespace
    if (caipAddress) {
      const tronCaip = caipAddress.split(',').find((addr: string) => addr.startsWith('tron:'))
      if (tronCaip) {
        const parts = tronCaip.split(':')
        return parts[2] // Tron address is the third part
      }
    }
    
    // Check if TronLink is available
    if (typeof window !== 'undefined' && (window as any).tronWeb && (window as any).tronWeb.ready) {
      return (window as any).tronWeb.defaultAddress.base58
    }
    
    // Fallback: if address starts with T, it's already a Tron address
    if (address && address.startsWith('T')) {
      return address
    }
    
    return null
  }

  useEffect(() => {
    if (!isConnected || !address) {
      setBalances([])
      return
    }

    const fetchAllBalances = async () => {
      setIsLoading(true)
      const balancePromises: Promise<NetworkUSDTBalance>[] = []

      networks.forEach((network) => {
        const networkId = network.id
        const networkName = network.name || 'Unknown'
        
        // Handle Tron networks
        if (networkId === 728126428 || networkName.toLowerCase().includes('tron')) {
          const tronAddress = getTronAddress()
          if (tronAddress) {
            balancePromises.push(fetchTronUSDTBalance(tronAddress))
          } else {
            // Still try with EVM address format (might work for some wallets)
            balancePromises.push(fetchTronUSDTBalance(address))
          }
        } 
        // Handle EVM networks
        else if (typeof networkId === 'number' && networkId < 1000000) {
          balancePromises.push(
            fetchEVMUSDTBalance(networkId, address, networkName)
          )
        }
      })

      try {
        const results = await Promise.all(balancePromises)
        // Show all networks, even with 0 balance
        setBalances(results)
      } catch (error) {
        console.error('Error fetching balances:', error)
      } finally {
        setIsLoading(false)
      }
    }

    fetchAllBalances()
    const interval = setInterval(fetchAllBalances, 30000)
    return () => clearInterval(interval)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isConnected, address, caipAddress])

  if (!isConnected) {
    return null
  }

  return (
    <div className="info-card" style={{ marginTop: '1.5rem' }}>
      <h2 className="card-title">USDT Balances - All Networks</h2>
      
      {isLoading && balances.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '2rem' }}>
          <span className="status-badge status-pending">Loading USDT balances from all networks...</span>
        </div>
      ) : (
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
          gap: '1rem',
          marginTop: '1rem'
        }}>
          {balances.map((balance) => {
            const network = networks.find(n => n.id === balance.networkId)
            const hasBalance = parseFloat(balance.usdtBalance) > 0
            
            return (
              <div
                key={balance.networkId}
                onClick={async () => {
                  if (network) {
                    try {
                      await switchNetwork(network)
                    } catch (err) {
                      console.error('Failed to switch network:', err)
                    }
                  }
                }}
                style={{
                  padding: '1.25rem',
                  background: hasBalance 
                    ? 'rgba(34, 197, 94, 0.1)' 
                    : 'rgba(139, 92, 246, 0.1)',
                  borderRadius: '16px',
                  border: `2px solid ${hasBalance 
                    ? 'rgba(34, 197, 94, 0.3)' 
                    : 'rgba(139, 92, 246, 0.2)'}`,
                  cursor: 'pointer',
                  transition: 'all 0.3s ease',
                  position: 'relative',
                  overflow: 'hidden',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = 'translateY(-4px) scale(1.02)'
                  e.currentTarget.style.boxShadow = '0 8px 24px rgba(139, 92, 246, 0.3)'
                  e.currentTarget.style.borderColor = 'rgba(139, 92, 246, 0.5)'
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'translateY(0) scale(1)'
                  e.currentTarget.style.boxShadow = 'none'
                  e.currentTarget.style.borderColor = hasBalance 
                    ? 'rgba(34, 197, 94, 0.3)' 
                    : 'rgba(139, 92, 246, 0.2)'
                }}
              >
                {/* Network Icon and Info */}
                <div style={{ display: 'flex', alignItems: 'flex-start', marginBottom: '1rem' }}>
                  <div style={{
                    width: '56px',
                    height: '56px',
                    borderRadius: '12px',
                    background: hasBalance 
                      ? 'linear-gradient(135deg, rgba(34, 197, 94, 0.2), rgba(34, 197, 94, 0.1))' 
                      : 'linear-gradient(135deg, rgba(139, 92, 246, 0.2), rgba(139, 92, 246, 0.1))',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginRight: '1rem',
                    fontSize: '1.75rem',
                    border: `2px solid ${hasBalance ? 'rgba(34, 197, 94, 0.3)' : 'rgba(139, 92, 246, 0.3)'}`
                  }}>
                    💰
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ 
                      display: 'flex', 
                      alignItems: 'center', 
                      justifyContent: 'space-between',
                      marginBottom: '0.25rem'
                    }}>
                      <div style={{ fontWeight: '700', color: 'var(--text-primary)', fontSize: '1.125rem' }}>
                        USDT
                      </div>
                      {hasBalance && (
                        <div style={{
                          padding: '0.25rem 0.5rem',
                          background: 'rgba(34, 197, 94, 0.2)',
                          borderRadius: '6px',
                          fontSize: '0.75rem',
                          color: '#22c55e',
                          fontWeight: '600'
                        }}>
                          Active
                        </div>
                      )}
                    </div>
                    <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                      {balance.networkName} {balance.isTron ? '(TRC-20)' : '(ERC-20)'}
                    </div>
                  </div>
                </div>
                
                {/* Balance Display */}
                <div style={{ 
                  padding: '1rem',
                  background: 'rgba(0, 0, 0, 0.2)',
                  borderRadius: '12px',
                  marginTop: '0.5rem'
                }}>
                  <div style={{ 
                    fontSize: '2rem', 
                    fontWeight: '700', 
                    color: hasBalance ? '#22c55e' : 'var(--text-primary)',
                    marginBottom: '0.25rem',
                    lineHeight: '1.2'
                  }}>
                    {balance.usdtBalance}
                  </div>
                  <div style={{ 
                    fontSize: '0.875rem', 
                    color: 'var(--text-secondary)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem'
                  }}>
                    <span>USDT</span>
                    <span>•</span>
                    <span>≈ ${balance.usdtValue.toFixed(2)} USD</span>
                  </div>
                </div>
                
                {/* Action Buttons */}
                <div style={{ 
                  display: 'flex', 
                  gap: '0.5rem', 
                  marginTop: '1rem',
                  justifyContent: 'flex-end'
                }}>
                  <button
                    onClick={(e) => {
                      e.stopPropagation()
                      // Copy address or show QR
                      navigator.clipboard.writeText(address || '')
                    }}
                    style={{
                      padding: '0.5rem 1rem',
                      background: 'rgba(139, 92, 246, 0.2)',
                      border: '1px solid rgba(139, 92, 246, 0.3)',
                      borderRadius: '8px',
                      color: 'var(--primary-violet-light)',
                      fontSize: '0.875rem',
                      cursor: 'pointer',
                      fontWeight: '600'
                    }}
                  >
                    📋 Copy
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation()
                      if (network) switchNetwork(network)
                    }}
                    style={{
                      padding: '0.5rem 1rem',
                      background: 'var(--primary-violet-light)',
                      border: 'none',
                      borderRadius: '8px',
                      color: 'white',
                      fontSize: '0.875rem',
                      cursor: 'pointer',
                      fontWeight: '600'
                    }}
                  >
                    🔄 Switch
                  </button>
                </div>
                
                {balance.error && (
                  <div style={{ 
                    marginTop: '0.75rem', 
                    fontSize: '0.75rem', 
                    color: '#ef4444',
                    padding: '0.75rem',
                    background: 'rgba(239, 68, 68, 0.1)',
                    borderRadius: '8px',
                    border: '1px solid rgba(239, 68, 68, 0.2)'
                  }}>
                    ⚠️ {balance.error}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
