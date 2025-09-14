import React, { useEffect, useState } from 'react';
import { getProfile } from '../api';

function Profile() {
  const [profile, setProfile] = useState(null);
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
        setProfile(res.data.data);
        setLoading(false);
      })
      .catch((err) => {
        console.error('Profile error:', err);
        setError('Failed to load profile. Please try again.');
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

  if (!profile) return (
    <div className="container mt-5">
      <div className="alert alert-info">No profile data found.</div>
    </div>
  );

  return (
    <div className="container mt-5">
      <h2>Profile</h2>
      <div className="card">
        <div className="card-body">
          {profile.biodata?.passport && (
            <div className="text-center mb-3">
              <img 
                src={`http://127.0.0.1:8001${profile.biodata.passport}`} 
                alt="Passport" 
                style={{maxWidth:'140px', borderRadius:'6px'}} 
              
                onError={(e)=>{
                  console.error('Image failed to load:', e.currentTarget.src);
                  e.currentTarget.style.display='none';
                }}
                onLoad={() => console.log('Image loaded successfully:', profile.biodata.passport)}
              />
              <p className="text-muted small mt-1">Passport Photo</p>
            </div>
          )}
          <ul className="list-group list-group-flush">
            <li className="list-group-item"><b>Matric No:</b> {profile.matric_no}</li>
            <li className="list-group-item"><b>Full Name:</b> {profile.user?.username || 'N/A'}</li>
            <li className="list-group-item"><b>Department:</b> {profile.department}</li>
            <li className="list-group-item"><b>Level:</b> {profile.level}</li>
            <li className="list-group-item"><b>Email:</b> {profile.user?.email || 'N/A'}</li>
            {profile.biodata && (
              <>
                <li className="list-group-item"><b>Nationality:</b> {profile.biodata.nationality}</li>
                <li className="list-group-item"><b>State:</b> {profile.biodata.state}</li>
                <li className="list-group-item"><b>LGA:</b> {profile.biodata.lga}</li>
                <li className="list-group-item"><b>Date of Birth:</b> {profile.biodata.date_of_birth}</li>
              </>
            )}
          </ul>
        </div>
      </div>
    </div>
  );
}

export default Profile;


