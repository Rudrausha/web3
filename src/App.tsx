import { createAppKit } from '@reown/appkit/react'
import { WagmiProvider } from 'wagmi'
import { useState } from 'react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { ActionButtonList } from './components/ActionButtonList'
import { SmartContractActionButtonList } from './components/SmartContractActionButtonList'
import { InfoList } from './components/InfoList'
import { LandingPage } from './components/LandingPage'
import { BalanceCard } from './components/BalanceCard'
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

// Create modal
createAppKit({
  adapters: [wagmiAdapter],
  ...generalConfig,
  features: {
    analytics: true
  }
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
        <Dashboard />
      </QueryClientProvider>
    </WagmiProvider>
  )
}

export default App
