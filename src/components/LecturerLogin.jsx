import React, { useState, useEffect } from 'react';
import { login } from '../api';

function LecturerLogin() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  // Array of background images and fallback gradients
  const backgrounds = [
    {
      image: '/login_background1.jpg',
      gradient: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
    },
    {
      image: '/login_baclground2.jpg', 
      gradient: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)'
    },
    {
      image: '/login_ackground3.jpg',
      gradient: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)'
    },
    {
      image: '/login_background4.jpg',
      gradient: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)'
    }
  ];

  // Rotate background every 10 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentImageIndex((prevIndex) => 
        (prevIndex + 1) % backgrounds.length
      );
    }, 10000);

    return () => clearInterval(interval);
  }, [backgrounds.length]);

  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async e => {
    e.preventDefault();
    try {
      const res = await login(form);
      const roles = res.data.user || {};
      if (!roles.is_lecturer) {
        setError('Access denied: This portal is for lecturers only.');
        return;
      }
      localStorage.setItem('token', res.data.access);
      if (res.data.refresh) localStorage.setItem('refreshToken', res.data.refresh);
      localStorage.setItem('userRole', 'lecturer');
      localStorage.setItem('profile', JSON.stringify(res.data));
      // Replace current history entry to prevent back button from returning to login
      window.history.replaceState(null, '', '/lecturer-dashboard');
      window.location.href = '/lecturer-dashboard';
    } catch (err) {
      setError('Login failed. Please check your credentials.');
      console.error('Login error:', err);
    }
  };

  const currentBackground = backgrounds[currentImageIndex];

  return (
    <div 
      className="d-flex justify-content-center align-items-center" 
      style={{
        minHeight: '100vh',
        backgroundImage: `url(${currentBackground.image}), ${currentBackground.gradient}`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat',
        backgroundAttachment: 'fixed',
        transition: 'background-image 1s ease-in-out'
      }}
    >
      <div className="card p-4 shadow-lg" style={{ 
        maxWidth: '400px', 
        width: '100%', 
        backgroundColor: 'rgba(255, 255, 255, 0.95)',
        backdropFilter: 'blur(10px)'
      }}>
        <div className="text-center mb-4">
          <img 
            src="/logo.svg" 
            alt="Plateau State University Logo" 
            width="80" 
            height="80" 
            className="mb-3"
          />
          <h2 className="card-title">Lecturer Portal</h2>
          <p className="text-muted">Plateau State University, Bokkos</p>
          <a href="/" className="btn btn-outline-secondary btn-sm mt-2">
            <i className="bi bi-arrow-left"></i> Back to Home
          </a>
        </div>
        
        {error && <div className="alert alert-danger">{error}</div>}
        
        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label className="form-label">Email</label>
            <input 
              name="email" 
              type="email" 
              className="form-control" 
              onChange={handleChange} 
              value={form.email} 
              required 
            />
          </div>
          <div className="mb-3">
            <label className="form-label">Password</label>
            <input 
              name="password" 
              type="password" 
              className="form-control" 
              onChange={handleChange} 
              value={form.password} 
              required 
            />
          </div>
          <button type="submit" className="btn btn-primary w-100 mb-3">
            Login as Lecturer
          </button>
        </form>
        
        <div className="text-center">
          <a href="/forgot-password" className="text-decoration-none">Forgot Password?</a>
          <p className="mt-3">
            Don't have an account? <a href="/staff-register">Register as Lecturer or HOD</a>
          </p>
          <div className="mt-2">
            <a href="/login" className="text-decoration-none">Student Login</a> | 
            <a href="/hod-login" className="text-decoration-none"> HOD Login</a>
          </div>
        </div>
      </div>
    </div>
  );
}

export default LecturerLogin;






