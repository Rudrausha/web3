# SecureConnect

**SecureConnect** - A modern, production-ready Web3 wallet connection platform built with React, Vite, and Wagmi.

Developed in December 2025

## Features

- 🎨 **Beautiful Modern UI** - Violet gradient theme with smooth animations
- 🔐 **Secure Wallet Connections** - Connect to multiple blockchain networks
- 💰 **Balance Management** - View and manage your wallet balance
- ✍️ **Message Signing** - Sign messages to verify wallet ownership
- 📤 **Transaction Management** - Send and track transactions
- 🔄 **Multi-Network Support** - Switch between different blockchain networks
- 📖 **Smart Contract Interactions** - Read and write to smart contracts
- 📱 **Responsive Design** - Works seamlessly on all devices

## Getting Started

### Prerequisites

- Node.js 18+ 
- pnpm (or npm/yarn)

### Installation

1. Clone the repository
2. Install dependencies:
   ```bash
   pnpm install
   ```

3. Set up your Project ID:
   - Go to [Reown Dashboard](https://dashboard.reown.com) and create a new project
   - Copy your `Project ID`
   - Create a `.env` file in the root directory:
     ```
     VITE_PROJECT_ID=your_project_id_here
     ```

4. Start the development server:
   ```bash
   pnpm run dev
   ```

5. Build for production:
   ```bash
   pnpm run build
   ```

## Tech Stack

- **React 19** - UI framework
- **Vite** - Build tool and dev server
- **TypeScript** - Type safety
- **Wagmi** - React Hooks for Ethereum
- **Viem** - TypeScript Ethereum library
- **Reown AppKit** - Wallet connection UI
- **TanStack Query** - Data fetching and caching

## Project Structure

```
src/
├── components/          # React components
│   ├── ActionButtonList.tsx
│   ├── InfoList.tsx
│   └── SmartContractActionButtonList.tsx
├── config/              # Configuration files
│   └── index.tsx
├── App.tsx             # Main app component
├── App.css             # Global styles
└── main.tsx            # Entry point
```

## Usage

1. **Landing Page**: When you first visit SecureConnect, you'll see a beautiful landing page with gradient animations
2. **Connect Wallet**: Click the connect button to connect your Web3 wallet
3. **Dashboard**: After connecting, access the full dashboard with all features
4. **Account Info**: View your account details in beautiful form-like cards
5. **Actions**: Use the action cards to interact with your wallet and smart contracts

## Production Deployment

Before deploying to production:

1. Replace the development Project ID with your own production Project ID
2. Update the metadata in `src/config/index.tsx` with your domain
3. Build the project: `pnpm run build`
4. Deploy the `dist` folder to your hosting provider

## License

This project is proprietary software developed in December 2025.
