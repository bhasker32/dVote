const hre = require("hardhat");

async function main() {
  console.log("Deploying VotingPlatform...");

  const Voting = await hre.ethers.getContractFactory("VotingPlatform");
  const voting = await Voting.deploy();

  await voting.waitForDeployment();
  const address = await voting.getAddress();

  console.log("\n✅ VotingPlatform successfully deployed to:", address);
  console.log("------------------------------------------------------");
  console.log("⚠️  NEXT STEPS:");
  console.log(`1. Copy the address above: ${address}`);
  console.log(`2. Go to the 'frontend' directory.`);
  console.log(`3. Create a '.env' file based on '.env.example'.`);
  console.log(`4. Add the line: VITE_CONTRACT_ADDRESS=${address}`);
  console.log("------------------------------------------------------\n");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});