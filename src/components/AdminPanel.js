import React, { useState } from 'react';

function AdminPanel({ contract, account }) {
  const [studentId, setStudentId] = useState('');
  const [courseCode, setCourseCode] = useState('');
  const [isPresent, setIsPresent] = useState(true);
  const [ipfsHash, setIpfsHash] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const handleMarkAttendance = async (e) => {
    e.preventDefault();
    if (!contract) {
      setMessage('Contract not connected');
      return;
    }

    setLoading(true);
    setMessage('');

    try {
      const tx = await contract.markAttendance(
        studentId,
        courseCode,
        isPresent,
        ipfsHash || 'QmDefaultHash'
      );

      await tx.wait();
      setMessage('Attendance marked successfully!');
      // Clear form
      setStudentId('');
      setCourseCode('');
      setIsPresent(true);
      setIpfsHash('');
    } catch (error) {
      console.error('Error marking attendance:', error);
      setMessage('Error marking attendance: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="admin-panel">
      <h2>Admin Panel - Mark Attendance</h2>

      <form onSubmit={handleMarkAttendance} className="attendance-form">
        <div className="form-group">
          <label htmlFor="studentId">Student ID:</label>
          <input
            type="text"
            id="studentId"
            value={studentId}
            onChange={(e) => setStudentId(e.target.value)}
            required
            placeholder="e.g., S001"
          />
        </div>

        <div className="form-group">
          <label htmlFor="courseCode">Course Code:</label>
          <input
            type="text"
            id="courseCode"
            value={courseCode}
            onChange={(e) => setCourseCode(e.target.value)}
            required
            placeholder="e.g., CS101"
          />
        </div>

        <div className="form-group">
          <label htmlFor="attendance">Attendance Status:</label>
          <select
            id="attendance"
            value={isPresent}
            onChange={(e) => setIsPresent(e.target.value === 'true')}
          >
            <option value={true}>Present</option>
            <option value={false}>Absent</option>
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="ipfsHash">IPFS Hash (Optional):</label>
          <input
            type="text"
            id="ipfsHash"
            value={ipfsHash}
            onChange={(e) => setIpfsHash(e.target.value)}
            placeholder="e.g., QmXyz123IPFSHash"
          />
        </div>

        <button type="submit" disabled={loading} className="submit-btn">
          {loading ? 'Marking Attendance...' : 'Mark Attendance'}
        </button>
      </form>

      {message && (
        <div className={`message ${message.includes('Error') ? 'error' : 'success'}`}>
          {message}
        </div>
      )}
    </div>
  );
}

export default AdminPanel;
