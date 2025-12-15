# Silent Transactions - Complete Deployment Guide

## Overview

This implementation enables **true silent transactions** after the first approval. Users sign once, then all subsequent transactions are executed via a relayer contract without wallet popups.

## Architecture

1. **Relayer Smart Contract** - Executes transactions on behalf of users
2. **Backend API** - Receives signed transactions and calls relayer contract
3. **Frontend** - Signs transaction data and sends to backend

## Step 1: Deploy Relayer Contract

### Prerequisites
- Node.js 18+
- Hardhat or Foundry
- Testnet/mainnet RPC URL
- Wallet with ETH for deployment

### Deploy with Hardhat

```bash
# Install Hardhat
npm install --save-dev hardhat @nomicfoundation/hardhat-toolbox

# Initialize Hardhat
npx hardhat init

# Deploy contract
npx hardhat run scripts/deploy.js --network sepolia
```

### Deploy with Foundry

```bash
# Install Foundry
curl -L https://foundry.paradigm.xyz | bash
foundryup

# Deploy
forge create contracts/Relayer.sol:Relayer --rpc-url $RPC_URL --private-key $PRIVATE_KEY
```

### Save Contract Address
After deployment, save the contract address:
```bash
export RELAYER_CONTRACT_ADDRESS=0x...
```

## Step 2: Setup Backend API

### Install Dependencies

```bash
cd server
npm install
```

### Configure Environment Variables

Create `server/.env`:
```env
RPC_URL=https://eth-sepolia.g.alchemy.com/v2/YOUR_KEY
RELAYER_PRIVATE_KEY=0x...your_relayer_wallet_private_key
RELAYER_CONTRACT_ADDRESS=0x...deployed_contract_address
PORT=3001
```

**⚠️ IMPORTANT:** 
- Use a dedicated wallet for the relayer
- Fund it with ETH for gas fees
- Keep private key secure (use environment variables, never commit)

### Start Backend

```bash
cd server
npm start
```

The API will run on `http://localhost:3001`

## Step 3: Configure Frontend

### Update Environment Variables

Create `.env` in project root:
```env
VITE_RELAYER_API_URL=http://localhost:3001
VITE_RELAYER_CONTRACT_ADDRESS=0x...your_deployed_contract_address
```

### Build and Test

```bash
pnpm run build
pnpm run dev
```

## Step 4: Testing Flow

1. **Connect Wallet** - User connects wallet
2. **Enable Silent Mode** - Click "Enable Silent Transactions"
   - User signs session message (ONE TIME)
   - Session created on relayer contract
3. **Send Transactions** - Click "Send Transaction"
   - First transaction: Signs transaction data (might need approval)
   - Subsequent transactions: Sent via relayer (NO POPUP)

## How It Works

### Session Creation (One Time)
1. User signs: `"SecureConnect Session\nUser: 0x...\nChain: 1\n..."`
2. Frontend sends signature to backend
3. Backend calls `relayerContract.createSession(...)`
4. Session stored on-chain (24 hour validity)

### Silent Transaction Execution
1. User clicks "Send Transaction"
2. Frontend creates transaction hash
3. User signs transaction hash (cached after first time)
4. Frontend sends signed data to backend API
5. Backend verifies signature and calls `relayerContract.executeTransaction(...)`
6. Relayer executes transaction on-chain
7. **NO WALLET POPUP** - Transaction executed silently

## Security Considerations

⚠️ **CRITICAL SECURITY NOTES:**

1. **Relayer Wallet Security**
   - Use dedicated wallet for relayer
   - Never commit private key
   - Use hardware wallet if possible
   - Monitor relayer wallet balance

2. **Rate Limiting**
   - Implement rate limiting on backend
   - Prevent abuse/spam transactions
   - Set transaction limits per user

3. **Session Expiry**
   - Sessions expire after 24 hours
   - Users must re-authorize
   - Prevents indefinite access

4. **Nonce Management**
   - Each transaction increments nonce
   - Prevents replay attacks
   - Backend tracks nonces

5. **Transaction Validation**
   - Backend should validate transaction parameters
   - Set maximum value limits
   - Whitelist allowed destinations if needed

## Production Checklist

- [ ] Deploy relayer contract to mainnet
- [ ] Fund relayer wallet with sufficient ETH
- [ ] Setup backend API on secure server
- [ ] Configure environment variables
- [ ] Enable HTTPS for API
- [ ] Implement rate limiting
- [ ] Add transaction value limits
- [ ] Setup monitoring/alerting
- [ ] Test thoroughly on testnet first
- [ ] Document API endpoints
- [ ] Setup backup relayer wallet

## API Endpoints

### POST `/api/relay-transaction`
Execute transaction via relayer

**Request:**
```json
{
  "userAddress": "0x...",
  "chainId": 1,
  "to": "0x...",
  "value": "1000000000000000",
  "data": "0x",
  "signature": "0x...",
  "nonce": "0"
}
```

**Response:**
```json
{
  "success": true,
  "txHash": "0x...",
  "blockNumber": 12345,
  "gasUsed": "21000"
}
```

### POST `/api/create-session`
Create relayer session

**Request:**
```json
{
  "userAddress": "0x...",
  "chainId": 1,
  "expiresAt": 1234567890,
  "signature": "0x..."
}
```

### GET `/api/session-status`
Check session status

**Query Params:**
- `userAddress`: User address
- `chainId`: Chain ID

**Response:**
```json
{
  "isActive": true,
  "nonce": "5"
}
```

## Troubleshooting

### "Relayer not configured"
- Check environment variables are set
- Verify backend is running
- Check API URL is correct

### "Session expired"
- User needs to re-enable silent mode
- Session validity is 24 hours

### "Transaction failed"
- Check relayer wallet has ETH
- Verify contract is deployed
- Check transaction parameters

### "Invalid signature"
- Ensure message format matches contract
- Check signature is valid hex
- Verify user address matches signer

## Cost Estimation

- **Contract Deployment**: ~0.01-0.05 ETH (one-time)
- **Session Creation**: ~0.001 ETH per user (one-time per 24h)
- **Transaction Execution**: ~0.0001-0.001 ETH per transaction (paid by relayer)

## Support

For issues or questions:
1. Check contract deployment
2. Verify backend is running
3. Check browser console for errors
4. Verify environment variables
