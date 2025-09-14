import React, { useEffect, useState } from 'react';
import { getPayments } from '../api';

function Payments() {
  const [payments, setPayments] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      window.location.href = '/login';
      return;
    }
    
    getPayments(token)
      .then(res => {
        setPayments(res.data);
        setLoading(false);
      })
      .catch((err) => {
        console.error('Payments error:', err);
        setError('Failed to load payments. Please try again.');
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
      <h2>Payments</h2>
      {payments.length > 0 ? (
        <div className="table-responsive">
          <table className="table table-bordered">
            <thead className="table-dark">
              <tr>
                <th>Type</th>
                <th>Amount</th>
                <th>Status</th>
                <th>Date</th>
                <th>Reference</th>
              </tr>
            </thead>
            <tbody>
              {payments.map(p => (
                <tr key={p.id}>
                  <td>{p.payment_type}</td>
                  <td>₦{p.amount}</td>
                  <td>
                    <span className={`badge ${p.status === 'paid' ? 'bg-success' : 'bg-warning'}`}>
                      {p.status}
                    </span>
                  </td>
                  <td>{new Date(p.date).toLocaleString()}</td>
                  <td>{p.reference}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="alert alert-info">No payment records found.</div>
      )}
    </div>
  );
}

export default Payments;


