import React, { useState, useEffect } from 'react';

function StudentView({ contract, account }) {
  const [studentId, setStudentId] = useState('');
  const [courseCode, setCourseCode] = useState('');
  const [attendanceRecords, setAttendanceRecords] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const fetchAttendance = async () => {
    if (!contract) {
      setMessage('Contract not connected');
      return;
    }

    if (!studentId.trim()) {
      setMessage('Please enter a Student ID');
      return;
    }

    setLoading(true);
    setMessage('');

    try {
      let records = [];

      if (courseCode.trim()) {
        // Fetch attendance for specific course
        records = await contract.getStudentAttendanceForCourse(studentId, courseCode);
      } else {
        // Fetch all attendance records for student
        records = await contract.getStudentAttendance(studentId);
      }

      setAttendanceRecords(records);
      setMessage(`Found ${records.length} attendance record(s)`);
    } catch (error) {
      console.error('Error fetching attendance:', error);
      setMessage('Error fetching attendance: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const formatTimestamp = (timestamp) => {
    const date = new Date(timestamp * 1000);
    return date.toLocaleString();
  };

  return (
    <div className="student-view">
      <h2>Student Attendance View</h2>

      <div className="fetch-form">
        <div className="form-group">
          <label htmlFor="studentId">Student ID:</label>
          <input
            type="text"
            id="studentId"
            value={studentId}
            onChange={(e) => setStudentId(e.target.value)}
            placeholder="e.g., S001"
          />
        </div>

        <div className="form-group">
          <label htmlFor="courseCode">Course Code (Optional):</label>
          <input
            type="text"
            id="courseCode"
            value={courseCode}
            onChange={(e) => setCourseCode(e.target.value)}
            placeholder="e.g., CS101 (leave empty for all courses)"
          />
        </div>

        <button onClick={fetchAttendance} disabled={loading} className="fetch-btn">
          {loading ? 'Fetching...' : 'Fetch Attendance'}
        </button>
      </div>

      {message && (
        <div className={`message ${message.includes('Error') ? 'error' : 'info'}`}>
          {message}
        </div>
      )}

      {attendanceRecords.length > 0 && (
        <div className="attendance-records">
          <h3>Attendance Records</h3>
          <div className="records-list">
            {attendanceRecords.map((record, index) => (
              <div key={index} className="record-card">
                <div className="record-header">
                  <span className="course-code">{record.courseCode}</span>
                  <span className={`status ${record.isPresent ? 'present' : 'absent'}`}>
                    {record.isPresent ? 'Present' : 'Absent'}
                  </span>
                </div>
                <div className="record-details">
                  <p><strong>Student ID:</strong> {record.studentId}</p>
                  <p><strong>Timestamp:</strong> {formatTimestamp(record.timestamp)}</p>
                  {record.ipfsHash && (
                    <p><strong>IPFS Hash:</strong> {record.ipfsHash}</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default StudentView;
