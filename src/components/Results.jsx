import React, { useEffect, useState } from 'react';
import { getResults } from '../api';

function Results() {
  const [results, setResults] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      window.location.href = '/login';
      return;
    }
    
    getResults(token)
      .then(res => {
        setResults(res.data);
        setLoading(false);
      })
      .catch((err) => {
        console.error('Results error:', err);
        setError('Failed to load results. Please try again.');
        setLoading(false);
      });
  }, []);

  const handleDownload = async () => {
    const token = localStorage.getItem('token');
    try {
      const res = await fetch('http://localhost:8001/api/results-pdf/', {
        headers: { 
          'Authorization': `Bearer ${token}`,
          'Accept': 'application/pdf'
        }
      });
      if (!res.ok) {
        console.error('PDF download failed:', res.status, res.statusText);
        throw new Error('Failed to download PDF');
      }
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'results.pdf';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
    } catch (e) {
      console.error('PDF download error:', e);
      // fallback: save JSON for offline
      const blob = new Blob([JSON.stringify(results, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'results.json';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      localStorage.setItem('offline_results', JSON.stringify(results));
      alert('PDF download failed. Saved as JSON instead.');
    }
  };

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

  const calculateCGPA = () => {
    if (results.length === 0) return 0.0;
    
    const gradePoints = { 'A': 5.0, 'B': 4.0, 'C': 3.0, 'D': 2.0, 'E': 1.0, 'F': 0.0 };
    let totalPoints = 0;
    let totalUnits = 0;
    
    results.forEach(r => {
      const gradePoint = gradePoints[r.grade] || 0.0;
      const units = r.credit_units || 3;
      totalPoints += gradePoint * units;
      totalUnits += units;
    });
    
    return totalUnits > 0 ? (totalPoints / totalUnits).toFixed(2) : '0.00';
  };

  return (
    <div className="container mt-5">
      <h2>Results</h2>
      {results.length > 0 ? (
        <>
          <div className="row mb-3">
            <div className="col-md-6">
              <button className="btn btn-success" onClick={handleDownload}>Download Results (PDF)</button>
            </div>
            <div className="col-md-6 text-end">
              <h5>CGPA: <span className="badge bg-primary">{calculateCGPA()}</span></h5>
            </div>
          </div>
          <div className="table-responsive">
            <table className="table table-bordered">
              <thead className="table-dark">
                <tr>
                  <th>Course Code</th>
                  <th>Course Title</th>
                  <th>Credit Units</th>
                  <th>Score</th>
                  <th>Grade</th>
                  <th>Session</th>
                  <th>Semester</th>
                </tr>
              </thead>
              <tbody>
                {results.map(r => (
                  <tr key={r.id}>
                    <td>{r.course_code}</td>
                    <td>{r.course_title}</td>
                    <td>{r.credit_units}</td>
                    <td>{r.score}</td>
                    <td>{r.grade}</td>
                    <td>{r.session}</td>
                    <td>{r.semester}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      ) : (
        <div className="alert alert-info">No results found.</div>
      )}
    </div>
  );
}

export default Results;


