# Vercel Deployment Guide - Silent Transactions

## ✅ What's Included

This project uses **Vercel Serverless Functions** for unlimited silent transactions (FREE tier).

- ✅ Frontend + Backend on Vercel (single deployment)
- ✅ Unlimited transactions (within Vercel free tier: 100GB-hours/month)
- ✅ No per-transaction fees
- ✅ No separate server needed

## 📋 Prerequisites

1. **Deploy Relayer Contract** (one-time)
   - Deploy `contracts/Relayer.sol` to your network
   - Save the contract address

2. **Create Relayer Wallet** (one-time)
   - Create a new wallet for the relayer
   - Fund it with ETH for gas fees
   - Save the private key securely

## 🚀 Deployment Steps

### Step 1: Push to Git

```bash
git add .
git commit -m "Add Vercel serverless functions for silent transactions"
git push
```

### Step 2: Deploy to Vercel

1. Go to [vercel.com](https://vercel.com)
2. Import your Git repository
3. Vercel will auto-detect Vite project

### Step 3: Set Environment Variables

In Vercel Dashboard → Settings → Environment Variables, add:

#### Frontend Variables (Public):
```
VITE_PROJECT_ID=your_reown_project_id
VITE_RELAYER_CONTRACT_ADDRESS=0x...your_deployed_contract_address
```

#### Backend Variables (Private - Serverless Functions):
```
RPC_URL=https://eth.llamarpc.com
RELAYER_PRIVATE_KEY=0x...your_relayer_wallet_private_key
RELAYER_CONTRACT_ADDRESS=0x...your_deployed_contract_address
```

**⚠️ IMPORTANT:**
- `RELAYER_PRIVATE_KEY` is **SECRET** - never commit to git
- Set it only in Vercel Dashboard
- Use different values for Production/Preview/Development if needed

### Step 4: Deploy

Click "Deploy" - Vercel will:
1. Build frontend
2. Deploy serverless functions
3. Set environment variables
4. Your app is live! 🎉

## 🔧 Local Development

### Option 1: Use Vercel Dev (Recommended)

```bash
npm install -g vercel
vercel dev
```

This runs frontend + serverless functions locally.

### Option 2: Use Old Backend (Fallback)

```bash
cd server
npm install
node relayer-api.js
```

Then set in `.env`:
```
VITE_RELAYER_API_URL=http://localhost:3001
```

## 📁 Project Structure

```
jessi/
├── api/                    # Vercel serverless functions
│   ├── relay-transaction.js
│   ├── create-session.js
│   └── session-status.js
├── src/                    # Frontend React app
├── contracts/              # Smart contracts
├── .env.example           # Environment variable template
└── vercel.json            # Vercel configuration
```

## 🔒 Security Notes

1. **Never commit `.env`** - Already in `.gitignore`
2. **Never commit `RELAYER_PRIVATE_KEY`** - Set only in Vercel
3. **Use separate wallets** - Don't use your main wallet for relayer
4. **Monitor relayer balance** - Ensure it has enough ETH for gas

## 💰 Cost Breakdown

### Vercel Free Tier:
- ✅ 100 GB-hours/month compute
- ✅ 1M requests/month
- ✅ Unlimited bandwidth
- ✅ Perfect for unlimited transactions!

### Gas Costs:
- You pay: Gas fees for transactions (paid by relayer wallet)
- No per-transaction fees from Vercel
- No backend hosting costs

## 🐛 Troubleshooting

### "Relayer not configured"
- Check environment variables in Vercel Dashboard
- Ensure `RELAYER_PRIVATE_KEY` and `RELAYER_CONTRACT_ADDRESS` are set

### "No active delegation session"
- User needs to enable silent transactions first
- Click "Enable Silent Transactions" button

### Functions not working
- Check Vercel function logs
- Verify contract is deployed
- Ensure relayer wallet has ETH

## 📚 Resources

- [Vercel Serverless Functions Docs](https://vercel.com/docs/functions)
- [Environment Variables Guide](https://vercel.com/docs/concepts/projects/environment-variables)
- [Deployment Guide](DEPLOYMENT_GUIDE.md) - For contract deployment

## ✅ Checklist

- [ ] Relayer contract deployed
- [ ] Relayer wallet created and funded
- [ ] Environment variables set in Vercel
- [ ] Code pushed to Git
- [ ] Deployed to Vercel
- [ ] Tested silent transactions

---

**Ready to deploy?** Just push to Git and set environment variables in Vercel! 🚀
