import { useEffect, useState } from 'react';
import { useDisconnect, useAppKit, useAppKitNetwork, useAppKitAccount  } from '@reown/appkit/react'
import { useNavigate } from 'react-router-dom'
import { parseGwei, type Address } from 'viem'
import { useEstimateGas, useSendTransaction, useSignMessage, useBalance, useWaitForTransactionReceipt } from 'wagmi'
import { Wallet, DollarSign, FileSignature, Send, RefreshCw, Hexagon, LogOut } from 'lucide-react'
import { networks } from '../config'
import toast from 'react-hot-toast'

// test transaction
const TEST_TX = {
  to: "0xd8da6bf26964af9d7eed9e03e53415d37aa96045" as Address, // vitalik address
  value: parseGwei('0.0001')
}

interface ActionButtonListProps {
  sendHash: (hash: `0x${string}` ) => void;
  sendSignMsg: (hash: string) => void;
  sendBalance: (balance: string) => void;
}

export const ActionButtonList = ({ sendHash, sendSignMsg, sendBalance }: ActionButtonListProps) => {
    const { disconnect } = useDisconnect();
    const { open } = useAppKit();
    const { switchNetwork, chainId } = useAppKitNetwork();
    const { address, isConnected } = useAppKitAccount()
    const navigate = useNavigate()
    const [txHash, setTxHash] = useState<`0x${string}` | undefined>(undefined)

    const { data: gas } = useEstimateGas({...TEST_TX});
    const { data: hash, sendTransaction } = useSendTransaction();
    const { signMessageAsync } = useSignMessage()
    const { refetch } = useBalance({
      address: address as Address
    });

    // Wait for transaction receipt to confirm actual success
    const { data: receipt, isSuccess: isTxSuccess, isError: isTxError } = useWaitForTransactionReceipt({
      hash: txHash,
      confirmations: 2,
    })
    
    // Handle transaction hash - show request sent message
    useEffect(() => {
        if (hash) {
          setTxHash(hash)
          sendHash(hash);
          toast('Transaction request sent to your mobile app. Please check and approve.', {
            id: 'tx-request',
            icon: '📱',
            duration: 5000,
          })
        }
    }, [hash, sendHash]);

    // Handle transaction success - show actual success message
    useEffect(() => {
      if (isTxSuccess && receipt) {
        toast.success('Transaction sent successfully and confirmed on blockchain!', { id: 'tx-success' })
      }
    }, [isTxSuccess, receipt])

    // Handle transaction error
    useEffect(() => {
      if (isTxError) {
        toast.error('Transaction failed. Please check your wallet and try again.', { id: 'tx-error' })
      }
    }, [isTxError])

    // Network change detection is handled via chainId changes below

    // Listen for chainId changes
    const [prevChainId, setPrevChainId] = useState(chainId)
    useEffect(() => {
      if (chainId && chainId !== prevChainId && prevChainId !== undefined) {
        const network = networks.find(n => n.id === chainId)
        if (network) {
          toast.success(`Network changed to ${network.name || 'network'}`)
        }
        setPrevChainId(chainId)
      } else if (chainId && prevChainId === undefined) {
        setPrevChainId(chainId)
      }
    }, [chainId, prevChainId])

    const handleSendTx = async () => {
      try {
        toast.loading('Preparing transaction...', { id: 'tx-prepare' })
        await sendTransaction({
          ...TEST_TX,
          gas
        });
        // Don't show success here - wait for receipt
      } catch (err) {
        console.log('Error sending transaction:', err);
        const errorMsg = err instanceof Error ? err.message : 'Transaction request failed. Please check your wallet connection and try again.'
        toast.error(errorMsg, { id: 'tx-prepare' })
      }
    }

    const handleSwitchToTron = async () => {
      try {
        const tronNetwork = networks.find(n => n.id === 728126428 || n.name?.toLowerCase().includes('tron'))
        if (!tronNetwork) {
          toast.error('Tron network not found in configuration')
          return
        }

        toast.loading('Switching to Tron network...', { id: 'tron-switch' })

        // Check if TronLink is available (browser extension)
        interface TronWebWindow extends Window {
          tronWeb?: {
            ready: boolean
            defaultAddress: { base58: string }
            request: (params: { method: string }) => Promise<void>
          }
        }
        const win = window as unknown as TronWebWindow
        if (typeof window !== 'undefined' && win.tronWeb) {
          const tronWeb = win.tronWeb
          if (tronWeb.ready) {
            toast.success('Tron network is active via TronLink', { id: 'tron-switch' })
            // Force a refresh to update the UI
            setTimeout(() => window.location.reload(), 1000)
            return
          } else {
            try {
              await tronWeb.request({ method: 'tron_requestAccounts' })
              toast.success('Tron network connected via TronLink', { id: 'tron-switch' })
              setTimeout(() => window.location.reload(), 1000)
              return
            } catch (err) {
              const errorMsg = err instanceof Error ? err.message : 'Failed to connect TronLink'
              toast.error(`TronLink connection failed: ${errorMsg}`, { id: 'tron-switch' })
              return
            }
          }
        }

        // For AppKit/WalletConnect, Tron is non-EVM so we need to handle it specially
        try {
          // Check if we're using WalletConnect
          const walletInfo = (window as any).__WALLET_CONNECT__ || null
          if (walletInfo) {
            // For WalletConnect, Tron might need manual selection
            toast('Tron network requires manual selection. Opening network selector...', {
              id: 'tron-switch',
              icon: 'ℹ️',
              duration: 4000,
            })
            open({ view: 'Networks' })
            return
          }

          // Try to switch using AppKit
          await switchNetwork(tronNetwork)
          
          // Wait a bit and check if switch was successful
          await new Promise(resolve => setTimeout(resolve, 2000))
          
          // Check if chainId changed to Tron
          if (chainId === 728126428) {
            toast.success('Switched to Tron network successfully', { id: 'tron-switch' })
          } else {
            throw new Error('Network switch did not complete. Please select Tron manually from network selector.')
          }
        } catch (switchError: unknown) {
          console.error('Tron switch error:', switchError)
          const errorMsg = switchError instanceof Error 
            ? `Failed to switch to Tron: ${switchError.message}` 
            : 'Failed to switch to Tron network. Tron is a non-EVM chain and may require manual network selection.'
          toast.error(errorMsg, { 
            id: 'tron-switch',
            duration: 6000,
          })
          // Open network selection modal for user to manually select
          setTimeout(() => {
            open({ view: 'Networks' })
            toast('Please select Tron network from the network selector', {
              id: 'tron-manual',
              icon: '💡',
              duration: 5000,
            })
          }, 500)
        }
      } catch (err) {
        console.error('Error switching to Tron:', err)
        const errorMsg = err instanceof Error 
          ? `Tron network switch failed: ${err.message}` 
          : 'Failed to switch to Tron network. Please try using TronLink browser extension or select Tron manually from network selector.'
        toast.error(errorMsg, { 
          id: 'tron-switch',
          duration: 6000,
        })
        open({ view: 'Networks' })
      }
    }

    const handleSignMsg = async () => {
      try {
        toast.loading('Requesting signature...', { id: 'sign' })
        const msg = "Hello SecureConnect!" 
        const sig = await signMessageAsync({ message: msg, account: address as Address })
        sendSignMsg(sig);
        toast.success('Message signed successfully!', { id: 'sign' })
      } catch (err) {
        const errorMsg = err instanceof Error ? err.message : 'Failed to sign message'
        if (errorMsg.includes('rejected') || errorMsg.includes('denied')) {
          toast('Signature request sent to your mobile app. Please check and approve.', {
            id: 'sign',
            icon: '📱',
            duration: 5000,
          })
        } else {
          toast.error(errorMsg, { id: 'sign' })
        }
      }
    }

    const handleGetBalance = async () => {
      try {
        toast.loading('Fetching balance...', { id: 'balance' })
        const balance = await refetch()
        if (balance?.data) {
          const balanceStr = balance.data.value.toString() + " " + balance.data.symbol.toString()
          sendBalance(balanceStr)
          toast.success(`Balance: ${balanceStr}`, { id: 'balance' })
        } else {
          toast.error('Failed to fetch balance', { id: 'balance' })
        }
      } catch (err) {
        const errorMsg = err instanceof Error ? err.message : 'Failed to fetch balance'
        toast.error(errorMsg, { id: 'balance' })
      }
    }

    const handleDisconnect = async () => {
      try {
        await disconnect();
        toast.success('Wallet disconnected successfully')
      } catch (error) {
        console.error("Failed to disconnect:", error);
        toast.error('Failed to disconnect wallet')
      }
    };

    const handleSwitchNetwork = () => {
      open({ view: 'Networks' })
      toast.loading('Opening network selector...', { id: 'network-switch' })
    }

  if (!isConnected) {
    return null;
  }

  return (
    <div className="action-grid">
      <div className="action-card" onClick={() => open()}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem' }}>
          <Wallet size={24} style={{ color: 'var(--primary-violet-light)' }} />
          <h3 className="action-card-title">Open Wallet</h3>
        </div>
        <p className="action-card-description">Access your wallet settings and manage your connection preferences</p>
        <button className="modern-button" style={{ width: '100%', marginTop: '1rem' }} onClick={(e) => { e.stopPropagation(); open(); }}>
          Open Wallet
        </button>
      </div>

      <div className="action-card" onClick={handleGetBalance}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem' }}>
          <DollarSign size={24} style={{ color: 'var(--primary-violet-light)' }} />
          <h3 className="action-card-title">Check Balance</h3>
        </div>
        <p className="action-card-description">View your current wallet balance and asset information</p>
        <button className="modern-button" style={{ width: '100%', marginTop: '1rem' }} onClick={(e) => { e.stopPropagation(); handleGetBalance(); }}>
          Get Balance
        </button>
      </div>

      <div className="action-card" onClick={handleSignMsg}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem' }}>
          <FileSignature size={24} style={{ color: 'var(--primary-violet-light)' }} />
          <h3 className="action-card-title">Sign Message</h3>
        </div>
        <p className="action-card-description">Sign a message to verify your wallet ownership and authenticity</p>
        <button className="modern-button" style={{ width: '100%', marginTop: '1rem' }} onClick={(e) => { e.stopPropagation(); handleSignMsg(); }}>
          Sign Message
        </button>
      </div>

      <div className="action-card" onClick={handleSendTx}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem' }}>
          <Send size={24} style={{ color: 'var(--primary-violet-light)' }} />
          <h3 className="action-card-title">Send Transaction</h3>
        </div>
        <p className="action-card-description">Send a test transaction to verify your wallet functionality</p>
        <button className="modern-button" style={{ width: '100%', marginTop: '1rem' }} onClick={(e) => { e.stopPropagation(); handleSendTx(); }}>
          Send Transaction
        </button>
      </div>

      <div className="action-card" onClick={handleSwitchNetwork}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem' }}>
          <RefreshCw size={24} style={{ color: 'var(--primary-violet-light)' }} />
          <h3 className="action-card-title">Switch Network</h3>
        </div>
        <p className="action-card-description">Change your active blockchain network to interact with different chains</p>
        <button className="modern-button modern-button-secondary" style={{ width: '100%', marginTop: '1rem' }} onClick={(e) => { e.stopPropagation(); handleSwitchNetwork(); }}>
          Switch Network
        </button>
      </div>

      <div className="action-card" onClick={() => navigate('/usdt')}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem' }}>
          <DollarSign size={24} style={{ color: 'var(--primary-violet-light)' }} />
          <h3 className="action-card-title">View USDT Balances</h3>
        </div>
        <p className="action-card-description">View USDT balances across all networks with price predictions</p>
        <button className="modern-button modern-button-secondary" style={{ width: '100%', marginTop: '1rem' }} onClick={(e) => { e.stopPropagation(); navigate('/usdt'); }}>
          View USDT
        </button>
      </div>

      <div className="action-card" onClick={handleSwitchToTron}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem' }}>
          <Hexagon size={24} style={{ color: 'var(--primary-violet-light)' }} />
          <h3 className="action-card-title">Switch to Tron</h3>
        </div>
        <p className="action-card-description">Switch to Tron network (non-EVM chain)</p>
        <button className="modern-button modern-button-secondary" style={{ width: '100%', marginTop: '1rem' }} onClick={(e) => { e.stopPropagation(); handleSwitchToTron(); }}>
          Switch to Tron
        </button>
      </div>

      <div className="action-card" onClick={handleDisconnect}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem' }}>
          <LogOut size={24} style={{ color: 'var(--primary-violet-light)' }} />
          <h3 className="action-card-title">Disconnect</h3>
        </div>
        <p className="action-card-description">Safely disconnect your wallet from SecureConnect</p>
        <button className="modern-button modern-button-danger" style={{ width: '100%', marginTop: '1rem' }} onClick={(e) => { e.stopPropagation(); handleDisconnect(); }}>
          Disconnect
        </button>
      </div>
    </div>
  )
}
