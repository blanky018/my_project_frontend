import React, { useEffect, useState } from 'react';
import { uploadCourse, uploadResult, uploadResultBulk, getCourses, getResults } from '../api';
import axios from 'axios';

function LecturerDashboard() {
  const [courseForm, setCourseForm] = useState({ code: '', title: '', semester: '', level: '', department: '', credit_units: 3 });
  const [resultForm, setResultForm] = useState({ student: '', course: '', score: '', grade: '', session: '', semester: '' });
  const [courses, setCourses] = useState([]);
  const [results, setResults] = useState([]);
  const [students, setStudents] = useState([]);
  const [allCourses, setAllCourses] = useState([]);
  const [msg, setMsg] = useState('');
  const [bulkRows, setBulkRows] = useState([
    { student: '', course: '', score: '', grade: '', session: '', semester: '' }
  ]);

  const token = localStorage.getItem('token');

  useEffect(() => {
    if (!token) return (window.location.href = '/lecturer-login');
    getCourses(token).then(r => setCourses(r.data));
    getResults(token).then(r => setResults(r.data));
    // Fetch all students
    axios.get('http://localhost:8001/api/students/', { headers: { Authorization: `Bearer ${token}` } })
      .then(res => setStudents(res.data))
      .catch(() => setStudents([]));
    // Fetch all courses
    axios.get('http://localhost:8001/api/courses/', { headers: { Authorization: `Bearer ${token}` } })
      .then(res => setAllCourses(res.data))
      .catch(() => setAllCourses([]));
  }, [token]);

  const handleCourseChange = e => setCourseForm({ ...courseForm, [e.target.name]: e.target.value });
  const handleResultChange = e => setResultForm({ ...resultForm, [e.target.name]: e.target.value });

  const submitCourse = async e => {
    e.preventDefault();
    try {
      await uploadCourse(token, courseForm);
      setMsg('Course uploaded for HOD approval');
      const r = await getCourses(token);
      setCourses(r.data);
    } catch (err) {
      setMsg('Failed to upload course');
      console.error(err);
    }
  };

  const submitResult = async e => {
    e.preventDefault();
    try {
      await uploadResult(token, resultForm);
      setMsg('Result uploaded for HOD approval');
      const r = await getResults(token);
      setResults(r.data);
    } catch (err) {
      setMsg('Failed to upload result');
      console.error(err);
    }
  };

  const addBulkRow = () => setBulkRows([...bulkRows, { student: '', course: '', score: '', grade: '', session: '', semester: '' }]);
  const removeBulkRow = (idx) => setBulkRows(bulkRows.filter((_, i) => i !== idx));
  const updateBulkRow = (idx, field, value) => {
    const copy = [...bulkRows];
    copy[idx] = { ...copy[idx], [field]: value };
    setBulkRows(copy);
  };

  const submitBulk = async (e) => {
    e.preventDefault();
    try {
      const payload = bulkRows.map(r => ({
        student: r.student,
        course: r.course,
        score: Number(r.score),
        grade: r.grade,
        session: r.session,
        semester: r.semester
      }));
      await uploadResultBulk(token, payload);
      setMsg('Bulk results uploaded for HOD approval');
      const r = await getResults(token);
      setResults(r.data);
      setBulkRows([{ student: '', course: '', score: '', grade: '', session: '', semester: '' }]);
    } catch (err) {
      setMsg('Failed to upload bulk results');
      console.error(err);
    }
  };

  return (
    <div className="container mt-4">
      <h2>Lecturer Dashboard</h2>
      {msg && <div className="alert alert-info">{msg}</div>}
      <div className="alert alert-info mt-3">
        <strong>Note:</strong> Registration as a Lecturer is only possible with a secret Registration ID provided by the admin. If you are seeing this dashboard, you have already registered and logged in successfully.
      </div>

      <div className="row g-4">
        <div className="col-md-6">
          <div className="card">
            <div className="card-header">Upload Course</div>
            <div className="card-body">
              <form onSubmit={submitCourse}>
                <input name="code" className="form-control mb-2" placeholder="Course Code" onChange={handleCourseChange} required />
                <input name="title" className="form-control mb-2" placeholder="Course Title" onChange={handleCourseChange} required />
                <input name="semester" className="form-control mb-2" placeholder="Semester" onChange={handleCourseChange} required />
                <input name="level" className="form-control mb-2" placeholder="Level" onChange={handleCourseChange} required />
                <input name="department" className="form-control mb-2" placeholder="Department" onChange={handleCourseChange} required />
                <input name="credit_units" type="number" className="form-control mb-2" placeholder="Credit Units" onChange={handleCourseChange} required />
                <button className="btn btn-primary">Submit for Approval</button>
              </form>
            </div>
          </div>
        </div>

        <div className="col-md-6">
          <div className="card">
            <div className="card-header">Upload Result</div>
            <div className="card-body">
              <form onSubmit={submitResult}>
                <select name="student" className="form-control mb-2" value={resultForm.student} onChange={handleResultChange} required>
                  <option value="">Select Student</option>
                  {students.map(s => (
                    <option key={s.id} value={s.id}>{s.user?.username} ({s.matric_no})</option>
                  ))}
                </select>
                <select name="course" className="form-control mb-2" value={resultForm.course} onChange={handleResultChange} required>
                  <option value="">Select Course</option>
                  {allCourses.map(c => (
                    <option key={c.id} value={c.id}>{c.code} - {c.title}</option>
                  ))}
                </select>
                <input name="score" type="number" className="form-control mb-2" placeholder="Score" onChange={handleResultChange} required />
                <input name="grade" className="form-control mb-2" placeholder="Grade" onChange={handleResultChange} required />
                <input name="session" className="form-control mb-2" placeholder="Session (e.g., 2023/2024)" onChange={handleResultChange} required />
                <input name="semester" className="form-control mb-2" placeholder="Semester" onChange={handleResultChange} required />
                <button className="btn btn-primary">Submit for Approval</button>
              </form>
            </div>
          </div>
        </div>
        <div className="col-md-6">
          <div className="card">
            <div className="card-header">Bulk Upload Results</div>
            <div className="card-body">
              <form onSubmit={submitBulk}>
                {bulkRows.map((row, idx) => (
                  <div className="border p-2 mb-2" key={idx}>
                    <div className="row g-2">
                      <div className="col-6">
                        <select className="form-control" value={row.student} onChange={e=>updateBulkRow(idx,'student',e.target.value)} required>
                          <option value="">Select Student</option>
                          {students.map(s => (
                            <option key={s.id} value={s.id}>{s.user?.username} ({s.matric_no})</option>
                          ))}
                        </select>
                      </div>
                      <div className="col-6">
                        <select className="form-control" value={row.course} onChange={e=>updateBulkRow(idx,'course',e.target.value)} required>
                          <option value="">Select Course</option>
                          {allCourses.map(c => (
                            <option key={c.id} value={c.id}>{c.code} - {c.title}</option>
                          ))}
                        </select>
                      </div>
                      <div className="col-3"><input className="form-control" placeholder="Score" type="number" value={row.score} onChange={e=>updateBulkRow(idx,'score',e.target.value)} required/></div>
                      <div className="col-3"><input className="form-control" placeholder="Grade" value={row.grade} onChange={e=>updateBulkRow(idx,'grade',e.target.value)} required/></div>
                      <div className="col-3"><input className="form-control" placeholder="Session" value={row.session} onChange={e=>updateBulkRow(idx,'session',e.target.value)} required/></div>
                      <div className="col-3"><input className="form-control" placeholder="Semester" value={row.semester} onChange={e=>updateBulkRow(idx,'semester',e.target.value)} required/></div>
                    </div>
                    <div className="text-end mt-2">
                      {bulkRows.length > 1 && <button type="button" className="btn btn-sm btn-outline-danger" onClick={()=>removeBulkRow(idx)}>Remove</button>}
                    </div>
                  </div>
                ))}
                <div className="d-flex gap-2">
                  <button type="button" className="btn btn-secondary" onClick={addBulkRow}>Add Row</button>
                  <button className="btn btn-primary" type="submit">Submit Bulk</button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-4">
        <h4>Your Uploaded Items (Pending/Approved)</h4>
        <div className="row g-4">
          <div className="col-md-6">
            <div className="card">
              <div className="card-header">Courses</div>
              <ul className="list-group list-group-flush">
                {courses.map(c => (
                  <li className="list-group-item" key={c.id}>{c.code} - {c.title} {c.is_published ? <span className="badge bg-success ms-2">Published</span> : <span className="badge bg-warning ms-2">Pending</span>}</li>
                ))}
              </ul>
            </div>
          </div>
          <div className="col-md-6">
            <div className="card">
              <div className="card-header">Results</div>
              <ul className="list-group list-group-flush">
                {results.map(r => (
                  <li className="list-group-item" key={r.id}>Course #{r.course} - {r.grade} {r.is_approved ? <span className="badge bg-success ms-2">Approved</span> : <span className="badge bg-warning ms-2">Pending</span>}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default LecturerDashboard;






