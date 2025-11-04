import React, { useState } from 'react';
import { getContract } from '../utils/web3';

const AdminPanel = ({ account }) => {
  const [studentId, setStudentId] = useState('');
  const [courseCode, setCourseCode] = useState('');
  const [isPresent, setIsPresent] = useState(true);
  const [ipfsHash, setIpfsHash] = useState('');
  const [message, setMessage] = useState('');

  const [batchStudentIds, setBatchStudentIds] = useState('');
  const [batchStatus, setBatchStatus] = useState('');
  const [batchCourseCode, setBatchCourseCode] = useState('');
  const [batchIpfsHash, setBatchIpfsHash] = useState('');

  const [courseRecords, setCourseRecords] = useState([]);

  const markAttendance = async () => {
    try {
      const contract = getContract() || window.contract;
      if (!contract) return setMessage('Wallet not connected');

      const tx = await contract.markAttendance(studentId, courseCode, isPresent, ipfsHash);
      await tx.wait();
      setMessage(`Attendance marked for ${studentId}`);
    } catch (error) {
      console.error('Error marking attendance:', error);
      setMessage('Error marking attendance. Make sure all fields are correct.');
    }
  };

  const batchMarkAttendance = async () => {
    try {
      const contract = getContract() || window.contract;
      if (!contract) return setMessage('Wallet not connected');

      const studentIdsArray = batchStudentIds.split(',').map(s => s.trim()).filter(Boolean);
      const statusArray = batchStatus.split(',').map(s => s.trim().toLowerCase() === 'true');

      if (studentIdsArray.length !== statusArray.length) {
        return setMessage('Student IDs and status count mismatch');
      }

      const tx = await contract.batchMarkAttendance(studentIdsArray, batchCourseCode, statusArray, batchIpfsHash);
      await tx.wait();
      setMessage('Batch attendance marked successfully');
    } catch (error) {
      console.error('Error in batch marking:', error);
      setMessage('Error in batch marking. Check input formatting.');
    }
  };

  const getCourseAttendance = async () => {
    try {
      const contract = getContract() || window.contract;
      if (!contract) return setMessage('Wallet not connected');

      if (!courseCode) return setMessage('Enter course code');
      const records = await contract.getCourseAttendance(courseCode);
      setCourseRecords(records);
      setMessage(`Found ${records.length} records for ${courseCode}`);
    } catch (error) {
      console.error('Error fetching course attendance:', error);
      setMessage('Error fetching course attendance');
    }
  };

  return (
    <div>
      <h2>Admin Panel</h2>
      <p>Connected as: {account}</p>

      <section>
        <h3>Mark Attendance</h3>
        <input placeholder="Student ID" value={studentId} onChange={e => setStudentId(e.target.value)} />
        <input placeholder="Course Code" value={courseCode} onChange={e => setCourseCode(e.target.value)} />
        <select value={isPresent.toString()} onChange={e => setIsPresent(e.target.value === 'true')}>
          <option value="true">Present</option>
          <option value="false">Absent</option>
        </select>
        <input placeholder="IPFS Hash" value={ipfsHash} onChange={e => setIpfsHash(e.target.value)} />
        <button onClick={markAttendance}>Mark Attendance</button>
      </section>

      <section>
        <h3>Batch Attendance</h3>
        <input placeholder="Student IDs (comma separated)" value={batchStudentIds} onChange={e => setBatchStudentIds(e.target.value)} />
        <input placeholder="Attendance Status (true/false comma separated)" value={batchStatus} onChange={e => setBatchStatus(e.target.value)} />
        <input placeholder="Course Code" value={batchCourseCode} onChange={e => setBatchCourseCode(e.target.value)} />
        <input placeholder="IPFS Hash" value={batchIpfsHash} onChange={e => setBatchIpfsHash(e.target.value)} />
        <button onClick={batchMarkAttendance}>Batch Mark</button>
      </section>

      <section>
        <h3>View Course Attendance</h3>
        <input placeholder="Course Code" value={courseCode} onChange={e => setCourseCode(e.target.value)} />
        <button onClick={getCourseAttendance}>Fetch Records</button>
        <ul>
          {courseRecords.map((r, idx) => (
            <li key={idx}>
              {r.studentId} - {r.courseCode} - {r.isPresent ? 'Present' : 'Absent'} - {new Date(r.timestamp * 1000).toLocaleString()} - IPFS: {r.ipfsHash}
            </li>
          ))}
        </ul>
      </section>

      {message && <p>{message}</p>}
    </div>
  );
};

export default AdminPanel;
