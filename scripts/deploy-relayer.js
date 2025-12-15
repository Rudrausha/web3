/**
 * Deploy Relayer Contract Script
 * 
 * Usage:
 *   node scripts/deploy-relayer.js --network sepolia
 * 
 * Requires:
 *   - Hardhat configured
 *   - Network RPC URL in hardhat.config.js
 *   - Private key in .env or hardhat.config.js
 */

const hre = require("hardhat");

async function main() {
  console.log("🚀 Deploying Relayer Contract...");

  const Relayer = await hre.ethers.getContractFactory("Relayer");
  const relayer = await Relayer.deploy();

  await relayer.waitForDeployment();

  const address = await relayer.getAddress();
  console.log("✅ Relayer deployed to:", address);
  console.log("\n📝 Save this address:");
  console.log(`RELAYER_CONTRACT_ADDRESS=${address}`);
  console.log("\n🔍 Verify deployment:");
  console.log(`npx hardhat verify --network ${hre.network.name} ${address}`);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
