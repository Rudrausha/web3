import { createAppKit } from '@reown/appkit/react'
import { WagmiProvider } from 'wagmi'
import { useState } from 'react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { ActionButtonList } from './components/ActionButtonList'
import { SmartContractActionButtonList } from './components/SmartContractActionButtonList'
import { InfoList } from './components/InfoList'
import { LandingPage } from './components/LandingPage'
import { BalanceCard } from './components/BalanceCard'
import { USDTBalancesPage } from './pages/USDTBalancesPage'
import { ToastProvider } from './components/ToastProvider'
import { projectId, metadata, networks, wagmiAdapter } from './config'
import { useAppKitAccount } from '@reown/appkit/react'
import "./App.css"

const queryClient = new QueryClient()

const generalConfig = {
  projectId,
  networks,
  metadata,
  themeMode: 'dark' as const,
  themeVariables: {
    '--w3m-accent': '#8B5CF6',
    '--w3m-background': '#0F172A',
    '--w3m-container-border-radius': '12px',
  }
}

// Create modal - WalletConnect enabled for QR scanning
// Transactions will be sent directly after connection
createAppKit({
  adapters: [wagmiAdapter],
  ...generalConfig,
  features: {
    analytics: true
  },
  // Enable both WalletConnect (for mobile QR scanning) and browser extensions
  enableWalletConnect: true, // Enable WalletConnect for QR code scanning
  enableInjected: true, // Enable browser extension wallets (MetaMask, etc.)
  // Feature MetaMask first, but allow all wallet types
  featuredWalletIds: [
    'c57ca95b47569778a828d19178114f4db188b89b763c899ba0be274e97267d96', // MetaMask
  ],
})


function Dashboard() {
  const { isConnected } = useAppKitAccount()
  const [transactionHash, setTransactionHash] = useState<`0x${string}` | undefined>(undefined);
  const [signedMsg, setSignedMsg] = useState('');
  const [balance, setBalance] = useState('');

  const receiveHash = (hash: `0x${string}`) => {
    setTransactionHash(hash);
  };

  const receiveSignedMsg = (signedMsg: string) => {
    setSignedMsg(signedMsg);
  };

  const receivebalance = (balance: string) => {
    setBalance(balance)
  }

  if (!isConnected) {
    return <LandingPage />
  }

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <h1 className="dashboard-title">SecureConnect Dashboard</h1>
        <div className="dashboard-actions">
          <appkit-button />
        </div>
      </div>
      
      <ActionButtonList 
        sendHash={receiveHash} 
        sendSignMsg={receiveSignedMsg} 
        sendBalance={receivebalance}
      />
      
      <BalanceCard balance={balance} />
      
      <SmartContractActionButtonList />
      
      <InfoList 
        hash={transactionHash} 
        signedMsg={signedMsg}
      />
    </div>
  )
}

export function App() {
  return (
    <WagmiProvider config={wagmiAdapter.wagmiConfig}>
      <QueryClientProvider client={queryClient}>
        <BrowserRouter>
          <ToastProvider />
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/usdt" element={<USDTBalancesPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </QueryClientProvider>
    </WagmiProvider>
  )
}

export default App
