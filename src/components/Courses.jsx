import React, { useEffect, useState } from 'react';
import { getCourses } from '../api';

function Courses() {
  const [courses, setCourses] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      window.location.href = '/login';
      return;
    }
    
    getCourses(token)
      .then(res => {
        setCourses(res.data);
        setLoading(false);
      })
      .catch((err) => {
        console.error('Courses error:', err);
        setError('Failed to load courses. Please try again.');
        setLoading(false);
      });
  }, []);

  if (loading) return (
    <div className="container mt-5">
      <div className="d-flex justify-content-center">
        <div className="spinner-border" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    </div>
  );

  if (error) return (
    <div className="container mt-5">
      <div className="alert alert-danger">{error}</div>
    </div>
  );

  return (
    <div className="container mt-5">
      <h2>Courses</h2>
      {courses.length > 0 ? (
        <div className="table-responsive">
          <table className="table table-bordered">
            <thead className="table-dark">
              <tr>
                <th>Code</th>
                <th>Title</th>
                <th>Credit Units</th>
                <th>Semester</th>
                <th>Level</th>
                <th>Department</th>
              </tr>
            </thead>
            <tbody>
              {courses.map(c => (
                <tr key={c.id}>
                  <td><strong>{c.code}</strong></td>
                  <td>{c.title}</td>
                  <td><span className="badge bg-primary">{c.credit_units}</span></td>
                  <td>{c.semester}</td>
                  <td>{c.level}</td>
                  <td>{c.department}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="alert alert-info">No courses found.</div>
      )}
    </div>
  );
}

export default Courses;


