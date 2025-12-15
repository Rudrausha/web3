import { http, encodeFunctionData, type Address, type Hex } from 'viem'
import { sepolia } from 'viem/chains'
import type { WalletClient } from 'wagmi'
import {
  createMeeClient,
  toNexusAccount,
  getMEEVersion,
  MEEVersion,
} from '@biconomy/abstractjs'

// Biconomy Supertransactions configuration from environment
// Use the API key and (optionally) project ID you see in the dashboard
const BICONOMY_API_KEY = import.meta.env.VITE_BICONOMY_API_KEY
// Not strictly required by the SDK right now, but we keep it here for clarity / future use
const BICONOMY_PROJECT_ID = import.meta.env.VITE_BICONOMY_PROJECT_ID

// Custom error code so callers can detect missing config and fallback
export class BiconomyNotConfiguredError extends Error {
  constructor(message = 'Biconomy is not configured') {
    super(message)
    this.name = 'BiconomyNotConfiguredError'
  }
}

// Narrowed type for the MEE client (keep it loose to avoid SDK version issues)
export type BiconomySmartAccountClient = Awaited<ReturnType<typeof createMeeClient>>

let cachedClient: BiconomySmartAccountClient | null = null
let cachedAddress: Address | null = null

/**
 * Create (or reuse) a Biconomy Supertransactions (MEE) client
 * for the current wallet using the dashboard API key.
 */
export const getBiconomySmartAccountClient = async (
  walletClient: WalletClient
): Promise<BiconomySmartAccountClient> => {
  if (!BICONOMY_API_KEY) {
    throw new BiconomyNotConfiguredError('Missing VITE_BICONOMY_API_KEY')
  }

  const accountAddress = walletClient.account?.address as Address | undefined
  if (!accountAddress) {
    throw new Error('Wallet client has no active account')
  }

  // Reuse client as long as the connected EOA address stays the same
  if (cachedClient && cachedAddress?.toLowerCase() === accountAddress.toLowerCase()) {
    return cachedClient
  }

  // Create a Nexus smart account backed by the connected wallet
  const nexusAccount = await toNexusAccount({
    // The SDK expects a viem-compatible signer; wagmi's WalletClient works here
    signer: walletClient as any,
    chain: sepolia,
    transport: http(),
    version: getMEEVersion(MEEVersion.V2_1_0),
  })

  const meeClient = await createMeeClient({
    account: nexusAccount,
    apiKey: BICONOMY_API_KEY,
    // projectId is optional right now, but we pass it if present
    projectId: BICONOMY_PROJECT_ID,
  } as any)

  cachedClient = meeClient
  cachedAddress = accountAddress
  return meeClient
}

/**
 * Send a single smart transaction via Biconomy Supertransactions.
 * This is generic: caller provides target address, encoded data and optional value.
 */
export const sendBiconomyTransaction = async (
  client: BiconomySmartAccountClient,
  params: {
    to: Address
    data: Hex
    value?: bigint
  }
) => {
  // Ask Biconomy for a quote for this call, then execute it.
  const quote = await (client as any).getQuote({
    instructions: [
      {
        calls: [
          {
            to: params.to,
            data: params.data,
            value: params.value ?? 0n,
          },
        ],
        chainId: sepolia.id,
      },
    ],
  })

  const { hash } = await (client as any).executeQuote({ quote })
  return hash as Hex
}

/**
 * Helper to encode contract call data for Biconomy.
 * This keeps encoding consistent between wagmi and Biconomy paths.
 */
export const encodeContractCallData = <TAbi extends readonly unknown[]>(
  abi: TAbi,
  functionName: string,
  args: readonly unknown[]
): Hex => {
  return encodeFunctionData({
    abi: abi as any,
    functionName,
    args,
  })
}

