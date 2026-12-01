const hre = require("hardhat");

async function main() {
  const INITIAL_SUPPLY = 1_000_000; // 1.000.000 ARENA

  const [deployer] = await hre.ethers.getSigners();
  console.log("Realizando deploy com a conta:", deployer.address);

  const balance = await hre.ethers.provider.getBalance(deployer.address);
  console.log("Saldo da conta (ETH):", hre.ethers.formatEther(balance));

  const ArenaCoin = await hre.ethers.getContractFactory("ArenaCoin");
  const arenaCoin = await ArenaCoin.deploy(INITIAL_SUPPLY);

  await arenaCoin.waitForDeployment();
  const contractAddress = await arenaCoin.getAddress();
  const deployTx = arenaCoin.deploymentTransaction();

  console.log("--------------------------------------------------");
  console.log("ArenaCoin (ARENA) implantado com sucesso!");
  console.log("Endereço do contrato:", contractAddress);
  console.log("Hash da transação de deploy:", deployTx.hash);
  console.log(
    "Link Etherscan (Sepolia): https://sepolia.etherscan.io/address/" +
      contractAddress
  );
  console.log("--------------------------------------------------");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
