# Quick Start - Silent Transactions

## How It Works

1. **User Signs In** - Connects wallet via QR code or extension
2. **Enable Silent Mode** - User clicks "Enable Silent Transactions"
   - Signs delegation message ONCE (wallet popup appears)
   - Delegation signature stored locally
3. **Send Transactions** - All subsequent transactions:
   - Use stored delegation signature
   - Sent via relayer backend
   - **NO WALLET POPUP** - Completely silent!

## Setup (5 minutes)

### 1. Start Backend API

```bash
cd server
npm install
npm start
```

Backend runs on `http://localhost:3001`

### 2. Configure Frontend

Create `.env`:
```env
VITE_RELAYER_API_URL=http://localhost:3001
VITE_RELAYER_CONTRACT_ADDRESS=0x...your_deployed_contract
```

### 3. Deploy Relayer Contract (Optional for testing)

For production, deploy the contract. For testing, the backend will handle it.

### 4. Run Frontend

```bash
pnpm run dev
```

## Testing Flow

1. Connect wallet
2. Click "Enable Silent Transactions"
3. Approve delegation in wallet (ONE TIME)
4. Click "Send Transaction" multiple times
5. **No wallet popups** - transactions execute silently!

## Connection Error?

If you see connection errors:
- Ensure backend is running: `cd server && npm start`
- Check `VITE_RELAYER_API_URL` in `.env`
- Backend should show: `🚀 Relayer API running on port 3001`

## How Silent Transactions Work

1. **Delegation Signature** - User signs ONCE: "I authorize relayer to execute transactions"
2. **Stored Locally** - Signature saved in browser localStorage
3. **Reused for All Transactions** - Same signature used for every transaction
4. **Backend Executes** - Relayer backend uses signature to execute on-chain
5. **No Wallet Popup** - After first delegation, zero popups!

## Security Note

⚠️ Delegation expires after 24 hours. User must re-authorize.
