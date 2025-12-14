import { useAppKitNetwork, useAppKitAccount  } from '@reown/appkit/react'
import { useReadContract, useWriteContract } from 'wagmi'
import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'

const storageABI = [
	{
		"inputs": [],
		"name": "retrieve",
		"outputs": [
			{
				"internalType": "uint256",
				"name": "",
				"type": "uint256"
			}
		],
		"stateMutability": "view",
		"type": "function"
	},
	{
		"inputs": [
			{
				"internalType": "uint256",
				"name": "num",
				"type": "uint256"
			}
		],
		"name": "store",
		"outputs": [],
		"stateMutability": "nonpayable",
		"type": "function"
	}
]

const storageSC = "0xEe6D291CC60d7CeD6627fA4cd8506912245c8cA4" 

export const SmartContractActionButtonList = () => {
    const { isConnected } = useAppKitAccount()
    const { chainId } = useAppKitNetwork()
    const { writeContract, isSuccess, isPending } = useWriteContract()
    const [readValue, setReadValue] = useState<string | null>(null)
    const [isReading, setIsReading] = useState(false)
    
    const readContract = useReadContract({
      address: storageSC,
      abi: storageABI,
      functionName: 'retrieve',
      query: {
        enabled: false,
      }
    })

    useEffect(() => {
      if (isSuccess) {
        console.log("contract write success");
        toast.success('Smart contract write successful!')
      }
    }, [isSuccess])

    const handleReadSmartContract = async () => {
      setIsReading(true);
      try {
        toast.loading('Reading smart contract...', { id: 'read-contract' })
        console.log("Read Sepolia Smart Contract");
        const { data } = await readContract.refetch();
        const value = data?.toString() || 'No data'
        setReadValue(value);
        console.log("data: ", data)
        toast.success(`Contract value: ${value}`, { id: 'read-contract' })
      } catch (error) {
        console.error("Error reading contract:", error);
        const errorMsg = error instanceof Error ? error.message : 'Failed to read contract'
        setReadValue("Error reading contract");
        toast.error(errorMsg, { id: 'read-contract' })
      } finally {
        setIsReading(false);
      }
    }

    const handleWriteSmartContract = () => {
        try {
          console.log("Write Sepolia Smart Contract")
          toast.loading('Writing to smart contract...', { id: 'write-contract' })
          writeContract({
            address: storageSC,
            abi: storageABI,
            functionName: 'store',
            args: [123n],
          })
        } catch (error) {
          const errorMsg = error instanceof Error ? error.message : 'Failed to write to contract'
          toast.error(errorMsg, { id: 'write-contract' })
        }
    }

    if (!isConnected || chainId !== 11155111) {
      return null;
    }

  return (
    <div className="info-card">
      <h2 className="card-title">Smart Contract Interactions</h2>
      <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem', fontSize: '0.9rem' }}>
        Interact with deployed smart contracts on Sepolia testnet
      </p>
      
      <div className="action-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))' }}>
        <div className="action-card">
          <h3 className="action-card-title">📖 Read Contract</h3>
          <p className="action-card-description">Read data from the storage smart contract</p>
          {readValue && (
            <div style={{ 
              marginTop: '1rem', 
              padding: '1rem', 
              background: 'rgba(139, 92, 246, 0.1)', 
              borderRadius: '8px',
              border: '1px solid rgba(139, 92, 246, 0.2)'
            }}>
              <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>Stored Value:</div>
              <div style={{ fontSize: '1.25rem', fontWeight: '700', color: 'var(--primary-violet-light)' }}>{readValue}</div>
            </div>
          )}
          <button 
            className="modern-button" 
            style={{ width: '100%', marginTop: '1rem' }} 
            onClick={handleReadSmartContract}
            disabled={isReading}
          >
            {isReading ? 'Reading...' : 'Read Contract'}
          </button>
        </div>

        <div className="action-card">
          <h3 className="action-card-title">✍️ Write Contract</h3>
          <p className="action-card-description">Store a value (123) in the smart contract</p>
          {isSuccess && (
            <div style={{ 
              marginTop: '1rem', 
              padding: '1rem', 
              background: 'rgba(34, 197, 94, 0.1)', 
              borderRadius: '8px',
              border: '1px solid rgba(34, 197, 94, 0.2)'
            }}>
              <span className="status-badge status-connected">Transaction Successful!</span>
            </div>
          )}
          <button 
            className="modern-button" 
            style={{ width: '100%', marginTop: '1rem' }} 
            onClick={handleWriteSmartContract}
            disabled={isPending}
          >
            {isPending ? 'Processing...' : 'Write Contract'}
          </button>
        </div>
      </div>
    </div>
  )
}
