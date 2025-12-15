// Delegation Manager - True Silent Transactions
// User signs ONCE, then all transactions execute without wallet popups

import { type Address } from 'viem'

const DELEGATION_STORAGE_KEY = 'secureconnect_delegation'

interface DelegationSignature {
  userAddress: Address
  chainId: number
  signature: `0x${string}`
  expiresAt: number
  timestamp: number
}

/**
 * Store delegation signature (signed once, used for all transactions)
 */
export const saveDelegation = (delegation: DelegationSignature) => {
  try {
    localStorage.setItem(DELEGATION_STORAGE_KEY, JSON.stringify(delegation))
  } catch (error) {
    console.error('Failed to save delegation:', error)
  }
}

/**
 * Get stored delegation signature
 */
export const getDelegation = (userAddress: Address, chainId: number): DelegationSignature | null => {
  try {
    const stored = localStorage.getItem(DELEGATION_STORAGE_KEY)
    if (!stored) return null

    const delegation: DelegationSignature = JSON.parse(stored)

    // Check if delegation is valid
    if (
      delegation.userAddress.toLowerCase() === userAddress.toLowerCase() &&
      delegation.chainId === chainId &&
      Date.now() < delegation.expiresAt
    ) {
      return delegation
    }

    // Expired or invalid - remove it
    localStorage.removeItem(DELEGATION_STORAGE_KEY)
    return null
  } catch {
    return null
  }
}

/**
 * Check if delegation exists and is valid
 */
export const hasValidDelegation = (userAddress: Address, chainId: number): boolean => {
  const delegation = getDelegation(userAddress, chainId)
  return delegation !== null
}

/**
 * Clear any stored delegation signature (used when disabling silent mode)
 */
export const clearDelegation = () => {
  try {
    localStorage.removeItem(DELEGATION_STORAGE_KEY)
  } catch (error) {
    console.error('Failed to clear delegation:', error)
  }
}

/**
 * Create delegation message for signing (ONE TIME)
 * IMPORTANT: Message format must match contract's expected format:
 * keccak256(abi.encodePacked(user, chainId, expiresAt, address(this)))
 * 
 * For EIP-191 signing, we use the standard Ethereum message format
 */
export const createDelegationMessage = (
  userAddress: Address,
  chainId: number,
  expiresAt: number,
  relayerContract: Address
): string => {
  // Contract expects: keccak256(abi.encodePacked(user, chainId, expiresAt, address(this)))
  // For EIP-191, we need to create a message that when hashed matches this format
  // The contract will hash: keccak256(abi.encodePacked(user, chainId, expiresAt, address(this)))
  // So we create a human-readable message that includes these values
  // The actual signature verification happens on-chain with the exact format
  
  return `SecureConnect Delegation Authorization

I authorize SecureConnect Relayer to execute transactions on my behalf.

User: ${userAddress}
Chain: ${chainId}
Expires: ${expiresAt}
Relayer: ${relayerContract}

By signing, I grant permission for unlimited transactions until expiration.
This signature will be reused for all transactions - no additional approvals needed.

Timestamp: ${Date.now()}`
}
