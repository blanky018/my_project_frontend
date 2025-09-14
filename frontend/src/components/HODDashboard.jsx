import React, { useEffect, useState } from 'react';
import { getPendingApprovals, approveCourse, declineCourse, approveResult, declineResult } from '../api';

function HODDashboard() {
  const [courses, setCourses] = useState([]);
  const [results, setResults] = useState([]);
  const [msg, setMsg] = useState('');

  const token = localStorage.getItem('token');

  useEffect(() => {
    if (!token) return (window.location.href = '/hod-login');
    refresh();
  }, [token]);

  const refresh = async () => {
    try {
      const data = await getPendingApprovals(token);
      setCourses(data.data.pending_courses || []);
      setResults(data.data.pending_results || []);
    } catch (error) {
      console.error('Error fetching pending approvals:', error);
    }
  };

  const approveCourseAction = async (id) => {
    try {
      await approveCourse(token, id);
      setMsg('Course approved and published');
      await refresh();
    } catch (err) {
      setMsg('Failed to approve course');
      console.error(err);
    }
  };

  const declineCourseAction = async (id) => {
    const reason = prompt('Enter reason for declining this course:');
    try {
      await declineCourse(token, id, reason || 'No reason provided');
      setMsg('Course declined');
      await refresh();
    } catch (err) {
      setMsg('Failed to decline course');
      console.error(err);
    }
  };

  const approveResultAction = async (id) => {
    try {
      await approveResult(token, id);
      setMsg('Result approved and published');
      await refresh();
    } catch (err) {
      setMsg('Failed to approve result');
      console.error(err);
    }
  };

  const declineResultAction = async (id) => {
    const reason = prompt('Enter reason for declining this result:');
    try {
      await declineResult(token, id, reason || 'No reason provided');
      setMsg('Result declined');
      await refresh();
    } catch (err) {
      setMsg('Failed to decline result');
      console.error(err);
    }
  };

  return (
    <div className="container mt-4">
      <h2>HOD Dashboard</h2>
      {msg && <div className="alert alert-info">{msg}</div>}
      <div className="alert alert-info mt-3">
        <strong>Note:</strong> Registration as a HOD is only possible with a secret Registration ID provided by the admin. If you are seeing this dashboard, you have already registered and logged in successfully.
      </div>

      <div className="row g-4">
        <div className="col-md-6">
          <div className="card">
            <div className="card-header">Courses Pending Approval</div>
            <ul className="list-group list-group-flush">
              {courses.map(c => (
                <li className="list-group-item" key={c.id}>
                  <div className="d-flex justify-content-between align-items-start">
                    <div className="flex-grow-1">
                      <h6 className="mb-1">{c.code} - {c.title}</h6>
                      <small className="text-muted">
                        Department: {c.department} | Level: {c.level} | Semester: {c.semester} | Units: {c.credit_units}
                      </small>
                    </div>
                    <div className="btn-group ms-2">
                      <button className="btn btn-sm btn-success" onClick={() => approveCourseAction(c.id)}>Approve</button>
                      <button className="btn btn-sm btn-outline-danger" onClick={() => declineCourseAction(c.id)}>Decline</button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className="col-md-6">
          <div className="card">
            <div className="card-header">Results Pending Approval</div>
            <ul className="list-group list-group-flush">
              {results.map(r => (
                <li className="list-group-item" key={r.id}>
                  <div className="d-flex justify-content-between align-items-start">
                    <div className="flex-grow-1">
                      <h6 className="mb-1">{r.course_code} - {r.course_title}</h6>
                      <small className="text-muted">
                        Student: {r.student} | Score: {r.score} | Grade: {r.grade} | Units: {r.credit_units}
                      </small>
                      <br />
                      <small className="text-muted">
                        Session: {r.session} | Semester: {r.semester}
                      </small>
                    </div>
                    <div className="btn-group ms-2">
                      <button className="btn btn-sm btn-success" onClick={() => approveResultAction(r.id)}>Approve</button>
                      <button className="btn btn-sm btn-outline-danger" onClick={() => declineResultAction(r.id)}>Decline</button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      <div className="mt-4">
        <h4>Published Items</h4>
        <div className="row g-4">
          <div className="col-md-6">
            <div className="card">
              <div className="card-header">Courses</div>
              <ul className="list-group list-group-flush">
                {courses.filter(c => c.is_published).map(c => (
                  <li className="list-group-item" key={c.id}>{c.code} - {c.title} <span className="badge bg-success ms-2">Published</span></li>
                ))}
              </ul>
            </div>
          </div>
          <div className="col-md-6">
            <div className="card">
              <div className="card-header">Results</div>
              <ul className="list-group list-group-flush">
                {results.filter(r => r.is_approved).map(r => (
                  <li className="list-group-item" key={r.id}>Result #{r.id} <span className="badge bg-success ms-2">Approved</span></li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default HODDashboard;






