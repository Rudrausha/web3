import { useEffect, useState } from 'react'
import { useAppKitAccount, useAppKitNetwork } from '@reown/appkit/react'
import { useWriteContract, useWaitForTransactionReceipt, useSignMessage } from 'wagmi'
import { type Address, erc20Abi } from 'viem'
import { 
  hasSufficientApproval, 
  saveApproval, 
  saveSessionSignature, 
  createSessionMessage,
  hasValidSession,
  isNativeToken,
} from '../utils/approvalManager'
import type { ApprovalState } from '../utils/approvalManager'
import toast from 'react-hot-toast'

interface SilentTransactionHandlerProps {
  tokenAddress?: Address | null | 'ETH' // null/'ETH' for ETH, address for ERC20
  spenderAddress?: Address // Contract that will spend tokens (for ERC20)
  onApprovalComplete?: () => void
}

const MAX_UINT256 = BigInt('0xffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff')

export const useSilentTransactionHandler = ({
  tokenAddress = 'ETH',
  spenderAddress,
  onApprovalComplete,
}: SilentTransactionHandlerProps = {}) => {
  const { address, isConnected } = useAppKitAccount()
  const { chainId } = useAppKitNetwork()
  const { writeContract, data: approvalHash, isPending: isApproving } = useWriteContract()
  const { signMessageAsync, data: signatureData } = useSignMessage()
  const [hasApproval, setHasApproval] = useState(false)
  const [isChecking, setIsChecking] = useState(false)

  // Wait for approval transaction
  const { isSuccess: isApprovalSuccess } = useWaitForTransactionReceipt({
    hash: approvalHash,
  })

  // Check if approval exists
  useEffect(() => {
    const checkApproval = async () => {
      if (!isConnected || !address || !chainId) {
        setHasApproval(false)
        return
      }

      setIsChecking(true)
      try {
        const userAddress = address as Address
        if (isNativeToken(tokenAddress)) {
          // For ETH, check session signature
          const hasSession = hasValidSession(userAddress, Number(chainId))
          setHasApproval(hasSession)
        } else if (tokenAddress && tokenAddress !== 'ETH' && spenderAddress) {
          // For ERC20, check token allowance
          const sufficient = await hasSufficientApproval(
            tokenAddress as Address,
            spenderAddress,
            MAX_UINT256,
            userAddress,
            Number(chainId)
          )
          setHasApproval(sufficient)
        } else {
          setHasApproval(false)
        }
      } catch (error) {
        console.error('Failed to check approval:', error)
        setHasApproval(false)
      } finally {
        setIsChecking(false)
      }
    }

    checkApproval()
  }, [isConnected, address, tokenAddress, spenderAddress, chainId])

  // Handle approval success
  useEffect(() => {
    if (isApprovalSuccess && approvalHash && address && chainId) {
      setHasApproval(true)
      toast.success('Approval granted! Future transactions will be silent.', { duration: 5000 })
      onApprovalComplete?.()
      
      // Save approval state for ERC20
      if (tokenAddress && tokenAddress !== 'ETH' && !isNativeToken(tokenAddress) && spenderAddress) {
        const approval: ApprovalState = {
          tokenAddress: tokenAddress as Address,
          spender: spenderAddress,
          amount: 'unlimited',
          timestamp: Date.now(),
          chainId: Number(chainId),
        }
        saveApproval(approval)
      }
    }
  }, [isApprovalSuccess, approvalHash, tokenAddress, spenderAddress, address, chainId, onApprovalComplete])

  // Handle session signature success
  useEffect(() => {
    if (signatureData && address && chainId) {
      const expiresAt = Date.now() + (24 * 60 * 60 * 1000) // 24 hours
      const sig: `0x${string}` = typeof signatureData === 'string' 
        ? (signatureData.startsWith('0x') ? signatureData as `0x${string}` : `0x${signatureData}` as `0x${string}`)
        : '0x' as `0x${string}`
      
      saveSessionSignature({
        address: address as Address,
        signature: sig,
        timestamp: Date.now(),
        expiresAt,
        chainId: Number(chainId),
      })
      setHasApproval(true)
      toast.success('Session authorized! Transactions will be silent for 24 hours.', { duration: 5000 })
      onApprovalComplete?.()
    }
  }, [signatureData, address, chainId, onApprovalComplete])

  const requestApproval = async () => {
    if (!address || !chainId) return

    try {
      if (isNativeToken(tokenAddress)) {
        // For ETH, request session signature
        toast.loading('Requesting session authorization...', { id: 'session-approval' })
        const userAddress = address as Address
        const message = createSessionMessage(userAddress, Number(chainId))
        await signMessageAsync({ message })
        toast('Session authorization request sent to your wallet. After approval, transactions will be silent for 24 hours.', {
          id: 'session-approval',
          icon: '📱',
          duration: 6000,
        })
      } else if (tokenAddress && tokenAddress !== 'ETH' && spenderAddress) {
        // For ERC20, request token approval
        toast.loading('Requesting token approval...', { id: 'token-approval' })
        await writeContract({
          address: tokenAddress as Address,
          abi: erc20Abi,
          functionName: 'approve',
          args: [spenderAddress, MAX_UINT256],
        })
        toast('Token approval request sent to your wallet. After approval, future transactions will be silent.', {
          id: 'token-approval',
          icon: '📱',
          duration: 6000,
        })
      }
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : 'Failed to request approval'
      toast.error(errorMsg, { id: 'approval-error' })
    }
  }

  return {
    hasApproval,
    isChecking,
    isApproving,
    requestApproval,
  }
}
