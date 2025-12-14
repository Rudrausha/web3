import { useEffect, useState } from 'react'
import { useAppKitAccount, useAppKitNetwork } from '@reown/appkit/react'
import { useNavigate } from 'react-router-dom'
import { formatUnits, createPublicClient, http } from 'viem'
import { 
  mainnet, bsc, polygon, arbitrum, optimism, base, avalanche, fantom,
  zkSync, linea, scroll, mantle, gnosis, celo, moonbeam, cronos
} from 'viem/chains'
import { networks } from '../config'
import { ArrowLeft, TrendingUp, TrendingDown, Copy, RefreshCw } from 'lucide-react'
import toast from 'react-hot-toast'

interface NetworkUSDTData {
  networkId: number | string
  networkName: string
  usdtBalance: string
  usdtValue: number
  priceChange24h: number
  isLoading: boolean
  error: string | null
  isTron?: boolean
  icon?: string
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

// Fetch USDT price change from CoinGecko API
const fetchUSDTPriceChange = async (networkName: string): Promise<number> => {
  try {
    // Map network names to CoinGecko IDs
    const networkMap: Record<string, string> = {
      'Ethereum': 'ethereum',
      'BNB Smart Chain': 'binancecoin',
      'Polygon': 'matic-network',
      'Arbitrum': 'arbitrum',
      'Optimism': 'optimism',
      'Base': 'base',
      'Avalanche': 'avalanche-2',
      'Fantom': 'fantom',
      'Tron': 'tron',
    }
    
    const coinId = networkMap[networkName] || 'tether'
    const response = await fetch(
      `https://api.coingecko.com/api/v3/simple/price?ids=${coinId}&vs_currencies=usd&include_24hr_change=true`
    )
    
    if (!response.ok) return 0
    
    const data = await response.json()
    const coinData = data[coinId]
    
    // For USDT, we want the price change of the network's native token
    // But since USDT is a stablecoin, we'll show the network token's change
    return coinData?.usd_24h_change || 0
  } catch {
    return 0
  }
}

// Fetch USDT contract address from token registry API
const getUSDTContractAddress = async (chainId: number): Promise<string | null> => {
  try {
    const response = await fetch(`https://tokens.1inch.io/v1.1/${chainId}`)
    if (response.ok) {
      const tokens = await response.json()
      const usdtToken = tokens.find((token: { symbol: string; name: string; address: string }) => 
        token.symbol === 'USDT' && token.name === 'Tether USD'
      )
      if (usdtToken) {
        return usdtToken.address
      }
    }
  } catch {
    // Fallback to known addresses
  }
  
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

// Fetch USDT balance for EVM network
const fetchEVMUSDTBalance = async (
  chainId: number,
  address: string,
  networkName: string
): Promise<NetworkUSDTData> => {
  try {
    const viemChain = getViemChain(chainId)
    if (!viemChain) {
      return {
        networkId: chainId,
        networkName,
        usdtBalance: '0.00',
        usdtValue: 0,
        priceChange24h: 0,
        isLoading: false,
        error: 'Network not supported',
      }
    }

    const usdtContract = await getUSDTContractAddress(chainId)
    if (!usdtContract) {
      return {
        networkId: chainId,
        networkName,
        usdtBalance: '0.00',
        usdtValue: 0,
        priceChange24h: 0,
        isLoading: false,
        error: 'USDT not available on this network',
      }
    }

    const publicClient = createPublicClient({
      chain: viemChain,
      transport: http(),
    })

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
    const priceChange = await fetchUSDTPriceChange(networkName)

    return {
      networkId: chainId,
      networkName,
      usdtBalance: formattedBalance.toFixed(2),
      usdtValue: formattedBalance,
      priceChange24h: priceChange,
      isLoading: false,
      error: null,
    }
  } catch (err) {
    return {
      networkId: chainId,
      networkName,
      usdtBalance: '0.00',
      usdtValue: 0,
      priceChange24h: 0,
      isLoading: false,
      error: err instanceof Error ? err.message : 'Failed to fetch',
    }
  }
}

// Fetch Tron USDT balance using TronGrid API
const fetchTronUSDTBalance = async (tronAddress: string | null): Promise<NetworkUSDTData> => {
  try {
    const tronUSDTContract = 'TR7NHqjeKQxGTCi8q8ZY4pL8otSzgjLj6t'
    
    // If no Tron address, try to get it from various sources
    let finalTronAddress = tronAddress
    
    if (!finalTronAddress || (!finalTronAddress.startsWith('T') || finalTronAddress.length !== 34)) {
      // Try to get from TronLink
      interface TronWebWindow extends Window {
        tronWeb?: {
          ready: boolean
          defaultAddress: { base58: string }
        }
      }
      const win = window as unknown as TronWebWindow
      if (typeof window !== 'undefined' && win.tronWeb && win.tronWeb.ready) {
        finalTronAddress = win.tronWeb.defaultAddress.base58
      }
    }
    
    if (!finalTronAddress || !finalTronAddress.startsWith('T') || finalTronAddress.length !== 34) {
      return {
        networkId: 728126428,
        networkName: 'Tron',
        usdtBalance: '0.00',
        usdtValue: 0,
        priceChange24h: 0,
        isLoading: false,
        error: 'Tron address not available. Please switch to Tron network or connect with TronLink to view USDT balance.',
        isTron: true,
      }
    }
    
    const response = await fetch(
      `https://api.trongrid.io/v1/accounts/${finalTronAddress}/tokens`,
      { 
        method: 'GET',
        headers: { 
          'Content-Type': 'application/json',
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
        const balance = parseFloat(usdtToken.balance) / 1e6
        const priceChange = await fetchUSDTPriceChange('Tron')
        
        return {
          networkId: 728126428,
          networkName: 'Tron',
          usdtBalance: balance.toFixed(2),
          usdtValue: balance,
          priceChange24h: priceChange,
          isLoading: false,
          error: null,
          isTron: true,
        }
      }
    }
    
    const priceChange = await fetchUSDTPriceChange('Tron')
    return {
      networkId: 728126428,
      networkName: 'Tron',
      usdtBalance: '0.00',
      usdtValue: 0,
      priceChange24h: priceChange,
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
      priceChange24h: 0,
      isLoading: false,
      error: error instanceof Error ? error.message : 'Failed to fetch Tron balance',
      isTron: true,
    }
  }
}

export const USDTBalancesPage = () => {
  const { address, isConnected, caipAddress } = useAppKitAccount()
  const { switchNetwork } = useAppKitNetwork()
  const navigate = useNavigate()
  const [balances, setBalances] = useState<NetworkUSDTData[]>([])
  const [isLoading, setIsLoading] = useState(false)
  
  // Extract Tron address from CAIP address if available
  const getTronAddress = (): string | null => {
    if (!caipAddress && !address) return null
    
    if (caipAddress) {
      const tronCaip = caipAddress.split(',').find((addr: string) => addr.startsWith('tron:'))
      if (tronCaip) {
        const parts = tronCaip.split(':')
        return parts[2] || null
      }
    }
    
    interface TronWebWindow extends Window {
      tronWeb?: {
        ready: boolean
        defaultAddress: { base58: string }
      }
    }
    const win = window as unknown as TronWebWindow
    if (typeof window !== 'undefined' && win.tronWeb && win.tronWeb.ready) {
      return win.tronWeb.defaultAddress.base58
    }
    
    if (address && address.startsWith('T')) {
      return address
    }
    
    return null
  }

  const fetchAllBalances = async () => {
    if (!isConnected || !address) {
      setBalances([])
      return
    }

    setIsLoading(true)
    const balancePromises: Promise<NetworkUSDTData>[] = []

    networks.forEach((network) => {
      const networkId = network.id
      const networkName = network.name || 'Unknown'
      
      if (networkId === 728126428 || networkName.toLowerCase().includes('tron')) {
        const tronAddress = getTronAddress()
        balancePromises.push(fetchTronUSDTBalance(tronAddress))
      } else if (typeof networkId === 'number' && networkId < 1000000) {
        balancePromises.push(fetchEVMUSDTBalance(networkId, address, networkName))
      }
    })

    try {
      const results = await Promise.all(balancePromises)
      setBalances(results)
    } catch (error) {
      console.error('Error fetching balances:', error)
      toast.error('Failed to fetch USDT balances')
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchAllBalances()
    const interval = setInterval(fetchAllBalances, 30000)
    return () => clearInterval(interval)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isConnected, address, caipAddress])

  const handleSwitchNetwork = async (network: typeof networks[0]) => {
    try {
      await switchNetwork(network)
      toast.success(`Switched to ${network.name || 'network'} successfully`)
      setTimeout(() => fetchAllBalances(), 1000)
    } catch (error) {
      toast.error(`Failed to switch to ${network.name || 'network'}`)
      console.error('Network switch error:', error)
    }
  }

  const handleCopyAddress = () => {
    if (address) {
      navigator.clipboard.writeText(address)
      toast.success('Address copied to clipboard')
    }
  }

  if (!isConnected) {
    return (
      <div style={{ padding: '2rem', textAlign: 'center' }}>
        <p>Please connect your wallet to view USDT balances</p>
        <button onClick={() => navigate('/')} style={{ marginTop: '1rem' }}>
          Go to Dashboard
        </button>
      </div>
    )
  }

  return (
    <div style={{ padding: '2rem', maxWidth: '1400px', margin: '0 auto' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '2rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <button
            onClick={() => navigate('/')}
            style={{
              padding: '0.5rem',
              background: 'rgba(139, 92, 246, 0.1)',
              border: '1px solid rgba(139, 92, 246, 0.3)',
              borderRadius: '8px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              color: 'var(--primary-violet-light)',
            }}
          >
            <ArrowLeft size={20} />
          </button>
          <h1 style={{ fontSize: '2rem', fontWeight: '700', color: 'var(--text-primary)' }}>
            USDT Balances
          </h1>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button
            onClick={handleCopyAddress}
            style={{
              padding: '0.75rem 1.5rem',
              background: 'rgba(139, 92, 246, 0.1)',
              border: '1px solid rgba(139, 92, 246, 0.3)',
              borderRadius: '8px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              color: 'var(--primary-violet-light)',
              fontWeight: '600',
            }}
          >
            <Copy size={18} />
            Copy Address
          </button>
          <button
            onClick={fetchAllBalances}
            disabled={isLoading}
            style={{
              padding: '0.75rem 1.5rem',
              background: 'var(--primary-violet-light)',
              border: 'none',
              borderRadius: '8px',
              cursor: isLoading ? 'not-allowed' : 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              color: 'white',
              fontWeight: '600',
              opacity: isLoading ? 0.6 : 1,
            }}
          >
            <RefreshCw size={18} className={isLoading ? 'spin' : ''} />
            Refresh
          </button>
        </div>
      </div>

      {isLoading && balances.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '4rem' }}>
          <RefreshCw size={48} className="spin" style={{ color: 'var(--primary-violet-light)', margin: '0 auto' }} />
          <p style={{ marginTop: '1rem', color: 'var(--text-secondary)' }}>Loading USDT balances...</p>
        </div>
      ) : (
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
          gap: '1.5rem',
        }}>
          {balances.map((balance) => {
            const network = networks.find(n => n.id === balance.networkId)
            const hasBalance = parseFloat(balance.usdtBalance) > 0
            const isPositive = balance.priceChange24h > 0
            
            return (
              <div
                key={balance.networkId}
                style={{
                  padding: '1.5rem',
                  background: 'rgba(15, 23, 42, 0.8)',
                  borderRadius: '16px',
                  border: `1px solid ${hasBalance ? 'rgba(34, 197, 94, 0.2)' : 'rgba(139, 92, 246, 0.2)'}`,
                  transition: 'all 0.3s ease',
                  cursor: 'pointer',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = 'translateY(-4px)'
                  e.currentTarget.style.boxShadow = '0 12px 32px rgba(139, 92, 246, 0.2)'
                  e.currentTarget.style.borderColor = hasBalance ? 'rgba(34, 197, 94, 0.4)' : 'rgba(139, 92, 246, 0.4)'
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'translateY(0)'
                  e.currentTarget.style.boxShadow = 'none'
                  e.currentTarget.style.borderColor = hasBalance ? 'rgba(34, 197, 94, 0.2)' : 'rgba(139, 92, 246, 0.2)'
                }}
                onClick={() => network && handleSwitchNetwork(network)}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <div style={{
                      width: '48px',
                      height: '48px',
                      borderRadius: '12px',
                      background: hasBalance 
                        ? 'linear-gradient(135deg, rgba(34, 197, 94, 0.2), rgba(34, 197, 94, 0.1))' 
                        : 'linear-gradient(135deg, rgba(139, 92, 246, 0.2), rgba(139, 92, 246, 0.1))',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      border: `2px solid ${hasBalance ? 'rgba(34, 197, 94, 0.3)' : 'rgba(139, 92, 246, 0.3)'}`,
                    }}>
                      <span style={{ fontSize: '1.5rem' }}>💵</span>
                    </div>
                    <div>
                      <div style={{ fontWeight: '700', color: 'var(--text-primary)', fontSize: '1.125rem' }}>
                        {balance.networkName}
                      </div>
                      <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                        {balance.isTron ? 'TRC-20' : 'ERC-20'}
                      </div>
                    </div>
                  </div>
                  {balance.priceChange24h !== 0 && (
                    <div style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.25rem',
                      padding: '0.5rem 0.75rem',
                      background: isPositive ? 'rgba(34, 197, 94, 0.1)' : 'rgba(239, 68, 68, 0.1)',
                      borderRadius: '8px',
                      color: isPositive ? '#22c55e' : '#ef4444',
                      fontSize: '0.875rem',
                      fontWeight: '600',
                    }}>
                      {isPositive ? <TrendingUp size={16} /> : <TrendingDown size={16} />}
                      {isPositive ? '+' : ''}{balance.priceChange24h.toFixed(2)}%
                    </div>
                  )}
                </div>
                
                <div style={{ 
                  padding: '1rem',
                  background: 'rgba(0, 0, 0, 0.3)',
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
                
                {balance.error && (
                  <div style={{ 
                    marginTop: '1rem', 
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
