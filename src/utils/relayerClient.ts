// Relayer Client - Frontend integration for silent transactions
import { type Address, type Hash } from 'viem'

// On Vercel, API routes are automatically available at /api/*
// For local dev, use localhost:3001, for production use relative paths
const RELAYER_API_URL = import.meta.env.VITE_RELAYER_API_URL || (import.meta.env.DEV ? 'http://localhost:3001' : '')
const RELAYER_CONTRACT_ADDRESS = import.meta.env.VITE_RELAYER_CONTRACT_ADDRESS || '0x0000000000000000000000000000000000000000'

interface RelayerTransaction {
  to: Address
  value: bigint
  data?: `0x${string}`
  chainId: number
}

interface RelayerResponse {
  success: boolean
  txHash?: Hash
  error?: string
  message?: string
}

interface SessionStatus {
  isActive: boolean
  nonce: string
}

/**
 * Create a session for silent transactions
 * @param signature Optional - if provided, uses this signature directly. Otherwise calls signMessageFn.
 */
export const createRelayerSession = async (
  userAddress: Address | string,
  chainId: number,
  expiresAt: number,
  signMessageFnOrSignature: ((message: string) => Promise<`0x${string}`>) | `0x${string}`
): Promise<Hash | null> => {
  try {
    let signature: `0x${string}`
    
    // If signature is provided directly, use it
    if (typeof signMessageFnOrSignature === 'string' && signMessageFnOrSignature.startsWith('0x')) {
      signature = signMessageFnOrSignature
    } else {
      // Otherwise, create message and sign it
      const message = `SecureConnect Session\nUser: ${userAddress}\nChain: ${chainId}\nExpires: ${expiresAt}\nContract: ${RELAYER_CONTRACT_ADDRESS}`
      signature = await (signMessageFnOrSignature as (message: string) => Promise<`0x${string}`>)(message)
    }

    // Send to backend (Vercel serverless function)
    const apiUrl = RELAYER_API_URL || '/api'
    const response = await fetch(`${apiUrl}/create-session`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        userAddress,
        chainId,
        expiresAt,
        signature,
      }),
    })

    const data: RelayerResponse = await response.json()

    if (data.success && data.txHash) {
      return data.txHash as Hash
    }

    throw new Error(data.error || 'Session creation failed')
  } catch (error) {
    console.error('Failed to create relayer session:', error)
    return null
  }
}

/**
 * Check if session is active
 */
export const checkSessionStatus = async (
  userAddress: Address | string,
  chainId: number
): Promise<SessionStatus | null> => {
  try {
    const apiUrl = RELAYER_API_URL || '/api'
    const response = await fetch(
      `${apiUrl}/session-status?userAddress=${userAddress}&chainId=${chainId}`
    )

    if (!response.ok) {
      return null
    }

    return await response.json()
  } catch (error) {
    console.error('Failed to check session:', error)
    return null
  }
}

/**
 * Execute transaction via relayer (TRUE SILENT - no wallet popup)
 * Session/delegation already verified on-chain during setup
 * No signature needed - just execute with nonce
 */
export const executeViaRelayer = async (
  transaction: RelayerTransaction,
  userAddress: Address | string,
  nonce: bigint,
  delegationSignature?: `0x${string}` // Optional - for logging/verification only, not used in contract call
): Promise<Hash | null> => {
  try {
    // TRUE SILENT TRANSACTION - NO WALLET POPUP REQUIRED
    // Session/delegation already verified on-chain during createSession
    // Contract only checks: session active + nonce valid
    // No per-transaction signature needed!

    // Send to relayer backend (Vercel serverless function)
    const apiUrl = RELAYER_API_URL || '/api'
    const response = await fetch(`${apiUrl}/relay-transaction`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        userAddress,
        chainId: transaction.chainId,
        to: transaction.to,
        value: transaction.value.toString(),
        data: transaction.data || '0x',
        delegationSignature, // Optional - included for logging/verification
        nonce: nonce.toString(),
      }),
    })

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({ error: 'Unknown error' }))
      throw new Error(errorData.error || errorData.message || 'Relayer request failed')
    }

    const data: RelayerResponse = await response.json()

    if (data.success && data.txHash) {
      return data.txHash as Hash
    }

    throw new Error(data.error || data.message || 'Relayer execution failed')
  } catch (error) {
    console.error('Relayer execution failed:', error)
    throw error
  }
}
