const { ethers } = require("hardhat");

async function main() {
  const [deployer, otherAccount] = await ethers.getSigners();

  const AttendanceTracker = await ethers.getContractFactory("AttendanceTracker");
  const contractAddress = "0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512"; // Update with your deployed contract address
  const contract = AttendanceTracker.attach(contractAddress);

  // Add the other account as admin
  const adminAddress = "0x8626f6940e2eb28930efb4cef49b2d1f2c9c1199"; // Replace with the account you want to make admin
  const tx = await contract.addAdmin(adminAddress);
  await tx.wait();

  console.log(`Added ${adminAddress} as admin`);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
