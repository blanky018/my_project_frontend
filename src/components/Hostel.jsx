import React, { useEffect, useState } from 'react';
import { getProfile } from '../api';

function Hostel() {
  const [hostel, setHostel] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      window.location.href = '/login';
      return;
    }
    getProfile(token)
      .then(res => {
        const profile = res.data.data;
        if (profile && profile.hostel) {
          setHostel(profile.hostel);
        }
        setLoading(false);
      })
      .catch((err) => {
        setError('Failed to load hostel info. Please try again.');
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

  if (!hostel) return (
    <div className="container mt-5">
      <div className="alert alert-info">No hostel assigned yet.</div>
    </div>
  );

  return (
    <div className="container mt-5">
      <h2>Hostel Information</h2>
      <div className="card">
        <div className="card-body">
          <ul className="list-group list-group-flush">
            <li className="list-group-item"><b>Name:</b> {hostel.name}</li>
            <li className="list-group-item"><b>Room Number:</b> {hostel.room_number}</li>
            <li className="list-group-item"><b>Contact:</b> {hostel.contact}</li>
          </ul>
        </div>
      </div>
    </div>
  );
}

export default Hostel;


