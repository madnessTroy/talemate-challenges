#!/usr/bin/env tsx

import { ethers } from "ethers";
import { deployContract } from "./utils/contract";
import { getNetworkConfig } from "./utils/network";
import { getDeploymentInfo } from "./utils/deployment";

async function main() {
  console.log("🚀 Deploying MultiSender contract...");

  try {
    // Get network configuration
    const networkConfig = getNetworkConfig();
    console.log(`📡 Network: ${networkConfig.name} (${networkConfig.chainId})`);

    // Get deployment info
    const deploymentInfo = getDeploymentInfo();
    console.log(`🏗️  Deployment info loaded`);

    // Deploy MultiSender contract
    console.log("📝 Deploying MultiSender...");

    const constructorArgs = [
      deploymentInfo.deployer.address, // initial_owner
    ];

    const multiSenderContract = await deployContract(
      "MultiSender",
      constructorArgs,
      deploymentInfo.deployer
    );

    console.log(`✅ MultiSender deployed successfully!`);
    console.log(`📍 Contract Address: ${multiSenderContract.address}`);
    console.log(`🔗 Transaction Hash: ${multiSenderContract.deploymentTransaction?.hash}`);

    // Save deployment info
    const deploymentData = {
      contractName: "MultiSender",
      address: multiSenderContract.address,
      constructorArgs,
      deploymentTx: multiSenderContract.deploymentTransaction?.hash,
      deployer: deploymentInfo.deployer.address,
      network: networkConfig.name,
      chainId: networkConfig.chainId,
      timestamp: Date.now(),
    };

    // Save to deployments directory
    const fs = require("fs");
    const path = require("path");
    const deploymentsDir = path.join(__dirname, "../deployments");

    if (!fs.existsSync(deploymentsDir)) {
      fs.mkdirSync(deploymentsDir, { recursive: true });
    }

    const deploymentFile = path.join(deploymentsDir, `multisender_${networkConfig.name}.json`);
    fs.writeFileSync(deploymentFile, JSON.stringify(deploymentData, null, 2));

    console.log(`💾 Deployment info saved to: ${deploymentFile}`);

    // Verify deployment
    console.log("🔍 Verifying deployment...");

    try {
      const owner = await multiSenderContract.owner();
      console.log(`👑 Contract owner: ${owner}`);

      const (maxRecipients, minAmount, maxAmount) = await multiSenderContract.get_batch_limits();
      console.log(`📊 Batch limits:`);
      console.log(`   Max recipients per batch: ${maxRecipients.toString()}`);
      console.log(`   Min amount per transfer: ${minAmount.toString()}`);
      console.log(`   Max amount per transfer: ${maxAmount.toString()}`);

      console.log("✅ Contract verification successful!");

    } catch (error) {
      console.error("❌ Contract verification failed:", error);
    }

    console.log("\n🎉 MultiSender deployment completed successfully!");
    console.log(`\n📋 Next steps:`);
    console.log(`   1. Add supported tokens using set_supported_token()`);
    console.log(`   2. Update batch limits if needed using update_batch_limits()`);
    console.log(`   3. Test batch transfers using batch_transfer()`);

  } catch (error) {
    console.error("❌ Deployment failed:", error);
    process.exit(1);
  }
}

// Run deployment
if (require.main === module) {
  main()
    .then(() => process.exit(0))
    .catch((error) => {
      console.error("❌ Unhandled error:", error);
      process.exit(1);
    });
}
