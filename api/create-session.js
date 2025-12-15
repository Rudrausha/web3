/**
 * Vercel Serverless Function - Create relayer session
 * Path: /api/create-session
 * Method: POST
 */

const { ethers } = require('ethers');

// Relayer contract ABI
const RELAYER_ABI = [
  "function createSession(address user, uint256 chainId, uint256 expiresAt, bytes calldata signature) external"
];

module.exports = async function handler(req, res) {
  // Enable CORS
  res.setHeader('Access-Control-Allow-Credentials', true);
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS,PATCH,DELETE,POST,PUT');
  res.setHeader('Access-Control-Allow-Headers', 'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version');

  if (req.method === 'OPTIONS') {
    res.status(200).end();
    return;
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const RPC_URL = process.env.RPC_URL || 'https://eth.llamarpc.com';
    const RELAYER_PRIVATE_KEY = process.env.RELAYER_PRIVATE_KEY;
    const RELAYER_CONTRACT_ADDRESS = process.env.RELAYER_CONTRACT_ADDRESS;

    if (!RELAYER_PRIVATE_KEY || !RELAYER_CONTRACT_ADDRESS) {
      return res.status(503).json({ error: 'Relayer not configured' });
    }

    const provider = new ethers.JsonRpcProvider(RPC_URL);
    const relayerWallet = new ethers.Wallet(RELAYER_PRIVATE_KEY, provider);
    const relayerContract = new ethers.Contract(RELAYER_CONTRACT_ADDRESS, RELAYER_ABI, relayerWallet);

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
}
