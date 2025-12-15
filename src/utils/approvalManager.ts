// Approval Manager for Silent Transactions
// After first approval, transactions can be sent without wallet popup
// Based on ERC20 approval pattern and EIP-712 signatures

import { type Address, erc20Abi } from 'viem'
import { readContract } from 'wagmi/actions'
import { config } from '../config'

export interface ApprovalState {
  tokenAddress: Address | 'ETH'
  spender: Address
  amount: bigint | 'unlimited'
  timestamp: number
  chainId: number
}

interface SessionSignature {
  address: Address
  signature: string
  timestamp: number
  expiresAt: number
  chainId: number
}

const APPROVAL_STORAGE_KEY = 'secureconnect_approvals'
const SESSION_SIGNATURE_KEY = 'secureconnect_session_sig'
const SESSION_DURATION = 24 * 60 * 60 * 1000 // 24 hours

// Get all stored approvals
export const getStoredApprovals = (): ApprovalState[] => {
  try {
    const stored = localStorage.getItem(APPROVAL_STORAGE_KEY)
    return stored ? JSON.parse(stored) : []
  } catch {
    return []
  }
}

// Save approval state
export const saveApproval = (approval: ApprovalState) => {
  try {
    const approvals = getStoredApprovals()
    const existingIndex = approvals.findIndex(
      (a) => a.tokenAddress === approval.tokenAddress &&
            a.spender.toLowerCase() === approval.spender.toLowerCase() &&
            a.chainId === approval.chainId
    )
    
    if (existingIndex >= 0) {
      approvals[existingIndex] = approval
    } else {
      approvals.push(approval)
    }
    
    localStorage.setItem(APPROVAL_STORAGE_KEY, JSON.stringify(approvals))
  } catch (error) {
    console.error('Failed to save approval:', error)
  }
}

// Check if approval exists and is sufficient
export const hasSufficientApproval = async (
  tokenAddress: Address | 'ETH',
  spender: Address,
  requiredAmount: bigint,
  userAddress: Address,
  chainId: number
): Promise<boolean> => {
  try {
    // For ETH, check session signature instead
    if (tokenAddress === 'ETH') {
      return hasValidSession(userAddress, chainId)
    }
    
    // Check stored approval first
    const approvals = getStoredApprovals()
    const stored = approvals.find(
      (a) => a.tokenAddress === tokenAddress &&
            a.spender.toLowerCase() === spender.toLowerCase() &&
            a.chainId === chainId
    )
    
    if (!stored) return false
    
    // For ERC20, verify on-chain allowance
    if (stored.amount === 'unlimited' || (typeof stored.amount === 'bigint' && stored.amount >= requiredAmount)) {
      const currentAllowance = await readContract(config, {
        address: tokenAddress as Address,
        abi: erc20Abi,
        functionName: 'allowance',
        args: [userAddress, spender],
      })
      
      return currentAllowance >= requiredAmount
    }
    
    return false
  } catch {
    return false
  }
}

// Session-based signing for ETH transactions
export const saveSessionSignature = (signature: SessionSignature) => {
  try {
    localStorage.setItem(SESSION_SIGNATURE_KEY, JSON.stringify(signature))
  } catch (error) {
    console.error('Failed to save session signature:', error)
  }
}

export const getSessionSignature = (): SessionSignature | null => {
  try {
    const stored = localStorage.getItem(SESSION_SIGNATURE_KEY)
    if (!stored) return null
    
    const sig: SessionSignature = JSON.parse(stored)
    
    // Check if session expired
    if (Date.now() > sig.expiresAt) {
      localStorage.removeItem(SESSION_SIGNATURE_KEY)
      return null
    }
    
    return sig
  } catch {
    return null
  }
}

export const hasValidSession = (address: Address, chainId: number): boolean => {
  const session = getSessionSignature()
  if (!session) return false
  
  return (
    session.address.toLowerCase() === address.toLowerCase() &&
    session.chainId === chainId &&
    Date.now() < session.expiresAt
  )
}

// Clear current session signature (used when disabling silent mode)
export const clearSessionSignature = () => {
  try {
    localStorage.removeItem(SESSION_SIGNATURE_KEY)
  } catch (error) {
    console.error('Failed to clear session signature:', error)
  }
}

// Create session signature message (EIP-712 style)
export const createSessionMessage = (address: Address, chainId: number): string => {
  const expiresAt = Date.now() + SESSION_DURATION
  return `SecureConnect Session Authorization\n\nAddress: ${address}\nChain: ${chainId}\nExpires: ${new Date(expiresAt).toISOString()}\n\nBy signing, you authorize SecureConnect to send transactions on your behalf for 24 hours.`
}

// Check if token is ETH (native) or ERC20
export const isNativeToken = (tokenAddress: Address | null | 'ETH'): boolean => {
  return !tokenAddress || tokenAddress === 'ETH' || tokenAddress === '0x0000000000000000000000000000000000000000'
}
