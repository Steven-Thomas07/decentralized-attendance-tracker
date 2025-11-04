import React, { useState } from 'react';
import { getContract } from '../utils/web3';

const StudentView = ({ account }) => {
  const [studentId, setStudentId] = useState('');
  const [courseCode, setCourseCode] = useState('');
  const [records, setRecords] = useState([]);
  const [message, setMessage] = useState('');

  const getAttendance = async () => {
    try {
      const contract = getContract() || window.contract;
      if (!contract) return setMessage('Wallet not connected');

      if (!studentId.trim()) return setMessage('Enter a valid Student ID');

      let fetchedRecords = [];

      if (courseCode.trim()) {
        fetchedRecords = await contract.getStudentAttendanceForCourse(studentId.trim(), courseCode.trim());
      } else {
        fetchedRecords = await contract.getStudentAttendance(studentId.trim());
      }

      if (fetchedRecords.length === 0) {
        setMessage('No attendance records found');
      } else {
        setMessage(`Found ${fetchedRecords.length} record(s)`);
      }

      setRecords(fetchedRecords);
    } catch (error) {
      console.error('Error fetching attendance:', error);
      setMessage('Error fetching attendance. Check student ID or course code.');
      setRecords([]);
    }
  };

  return (
    <div>
      <h2>Student View</h2>
      <p>Connected as: {account}</p>

      <input
        placeholder="Your Student ID"
        value={studentId}
        onChange={e => setStudentId(e.target.value)}
      />
      <input
        placeholder="Course Code (optional)"
        value={courseCode}
        onChange={e => setCourseCode(e.target.value)}
      />
      <button onClick={getAttendance}>Fetch Attendance</button>

      {message && <p>{message}</p>}

      <ul>
        {records.map((r, idx) => (
          <li key={idx}>
            {r.courseCode} - {r.isPresent ? 'Present' : 'Absent'} -{' '}
            {new Date(r.timestamp * 1000).toLocaleString()} - IPFS: {r.ipfsHash}
          </li>
        ))}
      </ul>
    </div>
  );
};

export default StudentView;
