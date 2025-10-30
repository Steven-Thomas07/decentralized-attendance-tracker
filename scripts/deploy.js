async function main() {
  const [deployer] = await ethers.getSigners();

  console.log("Deploying contracts with the account:", deployer.address);
  console.log("Account balance:", (await deployer.getBalance()).toString());

  const AttendanceTracker = await ethers.getContractFactory("AttendanceTracker");
  const attendanceTracker = await AttendanceTracker.deploy();

  await attendanceTracker.deployed();

  console.log("AttendanceTracker deployed to:", attendanceTracker.address);

  // Save deployment info to a file for frontend use
  const fs = require("fs");
  const deploymentInfo = {
    address: attendanceTracker.address,
    deployer: deployer.address,
    network: "localhost",
    timestamp: new Date().toISOString()
  };

  fs.writeFileSync(
    "./deployment-info.json",
    JSON.stringify(deploymentInfo, null, 2)
  );
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
