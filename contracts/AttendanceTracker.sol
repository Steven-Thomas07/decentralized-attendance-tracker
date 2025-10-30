// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/access/Ownable.sol";

contract AttendanceTracker is Ownable {

    struct AttendanceRecord {
        string studentId;
        string courseCode;
        uint256 timestamp;
        bool isPresent;
        string ipfsHash; // Decentralized storage proof
    }

    // Events for frontend integration
    event AttendanceMarked(
        string indexed studentId,
        string courseCode,
        uint256 timestamp,
        bool isPresent,
        string ipfsHash
    );

    // Mapping: studentId => array of attendance records
    mapping(string => AttendanceRecord[]) private studentRecords;

    // Mapping: courseCode => studentId[] for course-specific queries
    mapping(string => string[]) private courseStudents;

    // Admin addresses (teachers/faculty)
    mapping(address => bool) public admins;

    modifier onlyAdmin() {
        require(admins[msg.sender] || msg.sender == owner(), "Not authorized");
        _;
    }

    constructor() Ownable(msg.sender) {
        admins[msg.sender] = true; // Deployer is admin
    }

    function addAdmin(address _admin) public onlyOwner {
        admins[_admin] = true;
    }

    function markAttendance(
        string memory _studentId,
        string memory _courseCode,
        bool _isPresent,
        string memory _ipfsHash
    ) public onlyAdmin {
        AttendanceRecord memory newRecord = AttendanceRecord({
            studentId: _studentId,
            courseCode: _courseCode,
            timestamp: block.timestamp,
            isPresent: _isPresent,
            ipfsHash: _ipfsHash
        });

        studentRecords[_studentId].push(newRecord);

        // Add to course students if first time
        if (studentRecords[_studentId].length == 1) {
            courseStudents[_courseCode].push(_studentId);
        }

        emit AttendanceMarked(_studentId, _courseCode, block.timestamp, _isPresent, _ipfsHash);
    }

    function batchMarkAttendance(
        string[] memory _studentIds,
        string memory _courseCode,
        bool[] memory _attendanceStatus,
        string memory _ipfsHash
    ) public onlyAdmin {
        require(_studentIds.length == _attendanceStatus.length, "Arrays length mismatch");

        for (uint i = 0; i < _studentIds.length; i++) {
            markAttendance(_studentIds[i], _courseCode, _attendanceStatus[i], _ipfsHash);
        }
    }

    function getStudentAttendance(string memory _studentId)
        public view returns (AttendanceRecord[] memory)
    {
        return studentRecords[_studentId];
    }

    function getCourseAttendance(string memory _courseCode)
        public view returns (AttendanceRecord[] memory)
    {
        string[] memory students = courseStudents[_courseCode];
        uint totalRecords = 0;

        // First count total records
        for (uint i = 0; i < students.length; i++) {
            AttendanceRecord[] memory studentRecord = studentRecords[students[i]];
            for (uint j = 0; j < studentRecord.length; j++) {
                if (keccak256(bytes(studentRecord[j].courseCode)) == keccak256(bytes(_courseCode))) {
                    totalRecords++;
                }
            }
        }

        AttendanceRecord[] memory allRecords = new AttendanceRecord[](totalRecords);
        uint count = 0;

        // Populate array
        for (uint i = 0; i < students.length; i++) {
            AttendanceRecord[] memory studentRecord = studentRecords[students[i]];
            for (uint j = 0; j < studentRecord.length; j++) {
                if (keccak256(bytes(studentRecord[j].courseCode)) == keccak256(bytes(_courseCode))) {
                    allRecords[count] = studentRecord[j];
                    count++;
                }
            }
        }

        return allRecords;
    }

    function getStudentAttendanceForCourse(string memory _studentId, string memory _courseCode)
        public view returns (AttendanceRecord[] memory)
    {
        AttendanceRecord[] memory allRecords = studentRecords[_studentId];
        uint count = 0;

        // Count matching records
        for (uint i = 0; i < allRecords.length; i++) {
            if (keccak256(bytes(allRecords[i].courseCode)) == keccak256(bytes(_courseCode))) {
                count++;
            }
        }

        AttendanceRecord[] memory filtered = new AttendanceRecord[](count);
        uint idx = 0;

        // Populate filtered array
        for (uint i = 0; i < allRecords.length; i++) {
            if (keccak256(bytes(allRecords[i].courseCode)) == keccak256(bytes(_courseCode))) {
                filtered[idx] = allRecords[i];
                idx++;
            }
        }

        return filtered;
    }
}
