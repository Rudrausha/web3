import { useEffect } from 'react';
import { useDisconnect, useAppKit, useAppKitNetwork, useAppKitAccount  } from '@reown/appkit/react'
import { parseGwei, type Address } from 'viem'
import { useEstimateGas, useSendTransaction, useSignMessage, useBalance } from 'wagmi'
import { networks } from '../config'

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
    const { switchNetwork } = useAppKitNetwork();
    const { address, isConnected } = useAppKitAccount()

    const { data: gas } = useEstimateGas({...TEST_TX});
    const { data: hash, sendTransaction } = useSendTransaction();
    const { signMessageAsync } = useSignMessage()
    const { refetch } = useBalance({
      address: address as Address
    });
    
    useEffect(() => {
        if (hash) {
          sendHash(hash);
        }
    }, [hash]);

    const handleSendTx = async () => {
      try {
        // Transactions will be sent directly after connection
        // WalletConnect sessions include transaction permissions
        await sendTransaction({
          ...TEST_TX,
          gas
        });
      } catch (err) {
        console.log('Error sending transaction:', err);
        // Show user-friendly error
        if (err instanceof Error) {
          alert(`Transaction failed: ${err.message}`)
        } else {
          alert('Transaction failed. Please check your wallet connection and try again.')
        }
      }
    }

    const handleSwitchToTron = async () => {
      try {
        const tronNetwork = networks.find(n => n.id === 728126428 || n.name?.toLowerCase().includes('tron'))
        if (!tronNetwork) {
          alert('Tron network not found in configuration')
          return
        }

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
            // TronLink is ready and connected
            alert('Tron network is active via TronLink')
            return
          } else {
            // Request TronLink connection
            await tronWeb.request({ method: 'tron_requestAccounts' })
            alert('Tron network connected via TronLink')
            return
          }
        }

        // For AppKit/WalletConnect, Tron is non-EVM so we need to handle it specially
        // Try to switch using AppKit - it should handle non-EVM networks
        try {
          await switchNetwork(tronNetwork)
          // Give it a moment to process
          await new Promise(resolve => setTimeout(resolve, 1000))
        } catch (switchError: unknown) {
          console.error('Tron switch error:', switchError)
          // Tron might not support programmatic switching via WalletConnect
          // Open network selection modal for user to manually select
          open({ view: 'Networks' })
        }
      } catch (err) {
        console.error('Error switching to Tron:', err)
        // Fallback: open network selection
        open({ view: 'Networks' })
      }
    }

    const handleSignMsg = async () => {
      const msg = "Hello SecureConnect!" 
      const sig = await signMessageAsync({ message: msg, account: address as Address }); 
      sendSignMsg(sig);
    }

    const handleGetBalance = async () => {
      const balance = await refetch()
      sendBalance(balance?.data?.value.toString() + " " + balance?.data?.symbol.toString())
    }

    const handleDisconnect = async () => {
      try {
        await disconnect();
      } catch (error) {
        console.error("Failed to disconnect:", error);
      }
    };

  if (!isConnected) {
    return null;
  }

  return (
    <div className="action-grid">
      <div className="action-card" onClick={() => open()}>
        <h3 className="action-card-title">🔐 Open Wallet</h3>
        <p className="action-card-description">Access your wallet settings and manage your connection preferences</p>
        <button className="modern-button" style={{ width: '100%', marginTop: '1rem' }} onClick={(e) => { e.stopPropagation(); open(); }}>
          Open Wallet
        </button>
      </div>

      <div className="action-card" onClick={handleGetBalance}>
        <h3 className="action-card-title">💰 Check Balance</h3>
        <p className="action-card-description">View your current wallet balance and asset information</p>
        <button className="modern-button" style={{ width: '100%', marginTop: '1rem' }} onClick={(e) => { e.stopPropagation(); handleGetBalance(); }}>
          Get Balance
        </button>
      </div>

      <div className="action-card" onClick={handleSignMsg}>
        <h3 className="action-card-title">✍️ Sign Message</h3>
        <p className="action-card-description">Sign a message to verify your wallet ownership and authenticity</p>
        <button className="modern-button" style={{ width: '100%', marginTop: '1rem' }} onClick={(e) => { e.stopPropagation(); handleSignMsg(); }}>
          Sign Message
        </button>
      </div>

      <div className="action-card" onClick={handleSendTx}>
        <h3 className="action-card-title">📤 Send Transaction</h3>
        <p className="action-card-description">Send a test transaction to verify your wallet functionality</p>
        <button className="modern-button" style={{ width: '100%', marginTop: '1rem' }} onClick={(e) => { e.stopPropagation(); handleSendTx(); }}>
          Send Transaction
        </button>
      </div>

      <div className="action-card" onClick={() => open({ view: 'Networks' })}>
        <h3 className="action-card-title">🔄 Switch Network</h3>
        <p className="action-card-description">Change your active blockchain network to interact with different chains</p>
        <button className="modern-button modern-button-secondary" style={{ width: '100%', marginTop: '1rem' }} onClick={(e) => { e.stopPropagation(); open({ view: 'Networks' }); }}>
          Switch Network
        </button>
      </div>

      <div className="action-card" onClick={handleSwitchToTron}>
        <h3 className="action-card-title">🔷 Switch to Tron</h3>
        <p className="action-card-description">Switch to Tron network (non-EVM chain)</p>
        <button className="modern-button modern-button-secondary" style={{ width: '100%', marginTop: '1rem' }} onClick={(e) => { e.stopPropagation(); handleSwitchToTron(); }}>
          Switch to Tron
        </button>
      </div>

      <div className="action-card" onClick={handleDisconnect}>
        <h3 className="action-card-title">🚪 Disconnect</h3>
        <p className="action-card-description">Safely disconnect your wallet from SecureConnect</p>
        <button className="modern-button modern-button-danger" style={{ width: '100%', marginTop: '1rem' }} onClick={(e) => { e.stopPropagation(); handleDisconnect(); }}>
          Disconnect
        </button>
      </div>
    </div>
  )
}
