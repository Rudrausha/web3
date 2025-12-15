/**
 * Relayer Backend API
 * Receives signed transactions and executes them via relayer contract
 * 
 * To run: node server/relayer-api.js
 * Requires: RELAYER_CONTRACT_ADDRESS, RELAYER_PRIVATE_KEY, RPC_URL environment variables
 */

const express = require('express');
const cors = require('cors');
const { ethers } = require('ethers');

const app = express();
app.use(cors());
app.use(express.json());

// Relayer contract ABI (simplified)
const RELAYER_ABI = [
  "function executeTransaction(address user, uint256 chainId, address to, uint256 value, bytes calldata data, uint256 nonce) external returns (bytes memory)",
  "function createSession(address user, uint256 chainId, uint256 expiresAt, bytes calldata signature) external",
  "function isSessionActive(address user, uint256 chainId) external view returns (bool)",
  "function nonces(address) external view returns (uint256)"
];

// Initialize provider and relayer wallet
const RPC_URL = process.env.RPC_URL || 'https://eth.llamarpc.com';
const RELAYER_PRIVATE_KEY = process.env.RELAYER_PRIVATE_KEY || '';
const RELAYER_CONTRACT_ADDRESS = process.env.RELAYER_CONTRACT_ADDRESS || '';

if (!RELAYER_PRIVATE_KEY || !RELAYER_CONTRACT_ADDRESS) {
  console.warn('⚠️  Relayer not configured. Set RELAYER_PRIVATE_KEY and RELAYER_CONTRACT_ADDRESS environment variables.');
}

const provider = new ethers.JsonRpcProvider(RPC_URL);
const relayerWallet = RELAYER_PRIVATE_KEY ? new ethers.Wallet(RELAYER_PRIVATE_KEY, provider) : null;
const relayerContract = RELAYER_CONTRACT_ADDRESS && relayerWallet 
  ? new ethers.Contract(RELAYER_CONTRACT_ADDRESS, RELAYER_ABI, relayerWallet)
  : null;

// Health check
app.get('/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    relayerConfigured: !!relayerContract,
    relayerAddress: relayerWallet?.address 
  });
});

// Execute transaction via relayer (using delegation signature)
app.post('/api/relay-transaction', async (req, res) => {
  try {
    if (!relayerContract) {
      return res.status(503).json({ 
        error: 'Relayer not configured',
        message: 'Set RELAYER_PRIVATE_KEY and RELAYER_CONTRACT_ADDRESS environment variables'
      });
    }

    const { 
      userAddress, 
      chainId, 
      to, 
      value, 
      data, 
      delegationSignature, // Optional - for logging/verification only
      nonce 
    } = req.body;

    // Validate inputs
    if (!userAddress || !chainId || !to) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    // Verify session exists on-chain (delegation was verified during createSession)
    const isActive = await relayerContract.isSessionActive(userAddress, chainId);
    if (!isActive) {
      return res.status(403).json({ 
        error: 'No active delegation session',
        message: 'Please enable silent transactions first by signing the delegation message'
      });
    }

    // Get current nonce from contract
    const contractNonce = await relayerContract.nonces(userAddress);
    const txNonce = nonce || contractNonce.toString();

    // Execute transaction via relayer contract
    // NO SIGNATURE NEEDED - session proves authorization
    // This is TRUE SILENT TRANSACTION - no wallet popup required
    const tx = await relayerContract.executeTransaction(
      userAddress,
      chainId,
      to,
      value || '0',
      data || '0x',
      txNonce,
      { gasLimit: 500000 } // Adjust as needed
    );

    // Wait for transaction
    const receipt = await tx.wait();

    res.json({
      success: true,
      txHash: receipt.hash,
      blockNumber: receipt.blockNumber,
      gasUsed: receipt.gasUsed.toString()
    });

  } catch (error) {
    console.error('Relayer error:', error);
    res.status(500).json({ 
      error: 'Transaction failed',
      message: error.message 
    });
  }
});

// Create session
app.post('/api/create-session', async (req, res) => {
  try {
    if (!relayerContract) {
      return res.status(503).json({ error: 'Relayer not configured' });
    }

    const { userAddress, chainId, expiresAt, signature } = req.body;

    if (!userAddress || !chainId || !expiresAt || !signature) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const tx = await relayerContract.createSession(
      userAddress,
      chainId,
      expiresAt,
      signature
    );

    const receipt = await tx.wait();

    res.json({
      success: true,
      txHash: receipt.hash
    });

  } catch (error) {
    console.error('Session creation error:', error);
    res.status(500).json({ 
      error: 'Session creation failed',
      message: error.message 
    });
  }
});

// Check session status
app.get('/api/session-status', async (req, res) => {
  try {
    if (!relayerContract) {
      return res.status(503).json({ error: 'Relayer not configured' });
    }

    const { userAddress, chainId } = req.query;

    if (!userAddress || !chainId) {
      return res.status(400).json({ error: 'Missing userAddress or chainId' });
    }

    const isActive = await relayerContract.isSessionActive(userAddress, chainId);
    const nonce = await relayerContract.nonces(userAddress);

    res.json({
      isActive,
      nonce: nonce.toString()
    });

  } catch (error) {
    console.error('Session check error:', error);
    res.status(500).json({ error: error.message });
  }
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`🚀 Relayer API running on port ${PORT}`);
  console.log(`📡 RPC: ${RPC_URL}`);
  if (relayerContract) {
    console.log(`✅ Relayer configured: ${relayerWallet.address}`);
  } else {
    console.log(`⚠️  Relayer not configured - set environment variables`);
  }
});
