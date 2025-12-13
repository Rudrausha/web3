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

    const handleSendTx = () => {
      try {
        sendTransaction({
          ...TEST_TX,
          gas
        });
      } catch (err) {
        console.log('Error sending transaction:', err);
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

      <div className="action-card" onClick={() => switchNetwork(networks[1])}>
        <h3 className="action-card-title">🔄 Switch Network</h3>
        <p className="action-card-description">Change your active blockchain network to interact with different chains</p>
        <button className="modern-button modern-button-secondary" style={{ width: '100%', marginTop: '1rem' }} onClick={(e) => { e.stopPropagation(); switchNetwork(networks[1]); }}>
          Switch Network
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
