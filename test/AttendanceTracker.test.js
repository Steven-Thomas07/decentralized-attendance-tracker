const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("AttendanceTracker", function () {
  let attendanceTracker;
  let owner, admin, student;

  beforeEach(async function () {
    [owner, admin, student] = await ethers.getSigners();

    const AttendanceTracker = await ethers.getContractFactory("AttendanceTracker");
    attendanceTracker = await AttendanceTracker.deploy();
    await attendanceTracker.deployed();

    // Add admin
    await attendanceTracker.addAdmin(admin.address);
  });

  it("Should mark attendance successfully", async function () {
    await attendanceTracker.connect(admin).markAttendance(
      "S001",
      "CS101",
      true,
      "QmXyz123IPFSHash"
    );

    const records = await attendanceTracker.getStudentAttendance("S001");
    expect(records.length).to.equal(1);
    expect(records[0].studentId).to.equal("S001");
    expect(records[0].isPresent).to.equal(true);
  });

  it("Should prevent non-admin from marking attendance", async function () {
    await expect(
      attendanceTracker.connect(student).markAttendance(
        "S001", "CS101", true, "QmXyz123"
      )
    ).to.be.revertedWith("Not authorized");
  });
});
