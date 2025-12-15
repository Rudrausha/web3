/**
 * Vercel Serverless Function - Execute transaction via relayer
 * Path: /api/relay-transaction
 * Method: POST
 */

const { ethers } = require('ethers');

// Relayer contract ABI
const RELAYER_ABI = [
  "function executeTransaction(address user, uint256 chainId, address to, uint256 value, bytes calldata data, uint256 nonce) external returns (bytes memory)",
  "function isSessionActive(address user, uint256 chainId) external view returns (bool)",
  "function nonces(address) external view returns (uint256)"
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
      return res.status(503).json({ 
        error: 'Relayer not configured',
        message: 'Set RELAYER_PRIVATE_KEY and RELAYER_CONTRACT_ADDRESS environment variables in Vercel'
      });
    }

    const provider = new ethers.JsonRpcProvider(RPC_URL);
    const relayerWallet = new ethers.Wallet(RELAYER_PRIVATE_KEY, provider);
    const relayerContract = new ethers.Contract(RELAYER_CONTRACT_ADDRESS, RELAYER_ABI, relayerWallet);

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
}
