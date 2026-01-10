// Hardhat deployment script for BookingAnchor contract
// Usage: npx hardhat run scripts/deploy-booking-anchor.js --network polygon_amoy

const { ethers } = require("hardhat");

async function main() {
  console.log("🚀 Deploying BookingAnchor contract...");

  const [deployer] = await ethers.getSigners();
  console.log("📍 Deploying with account:", deployer.address);
  
  const balance = await ethers.provider.getBalance(deployer.address);
  console.log("💰 Account balance:", ethers.formatEther(balance), "MATIC");

  // Deploy contract
  const BookingAnchor = await ethers.getContractFactory("BookingAnchor");
  const bookingAnchor = await BookingAnchor.deploy();
  
  await bookingAnchor.waitForDeployment();
  const contractAddress = await bookingAnchor.getAddress();
  
  console.log("\n✅ BookingAnchor deployed to:", contractAddress);
  console.log("\n📝 Next steps:");
  console.log(`   1. Add to .env: BLOCKCHAIN_CONTRACT_ADDRESS="${contractAddress}"`);
  console.log("   2. Verify contract on PolygonScan (optional)");
  console.log("\n🔗 View on PolygonScan:");
  console.log(`   https://amoy.polygonscan.com/address/${contractAddress}`);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
