import React, { useState } from 'react';
import { signup } from '../api';

function Signup() {
  const [form, setForm] = useState({
    username: '', email: '', password: '', matric_no: '', department: '', level: '', admission_year: '', faculty_abbr: ''
  });
  const [error, setError] = useState('');

  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async e => {
    e.preventDefault();
    try {
      const res = await signup({
        user: {
          username: form.username,
          email: form.email,
          password: form.password
        },
        student: {
          matric_no: form.matric_no,
          department: form.department,
          level: form.level,
          admission_year: form.admission_year,
          faculty_abbr: form.faculty_abbr
        }
      });
      localStorage.setItem('token', res.data.access);
      window.location.href = '/login';
    } catch (err) {
      setError(err.response?.data?.error || 'Signup failed.');
    }
  };

  return (
    <div className="container mt-5">
      <h2>Student Registration</h2>
      <form onSubmit={handleSubmit}>
        <div className="mb-3"><label>Username</label><input name="username" className="form-control" onChange={handleChange} required /></div>
        <div className="mb-3"><label>Email</label><input name="email" type="email" className="form-control" onChange={handleChange} required /></div>
        <div className="mb-3"><label>Password</label><input name="password" type="password" className="form-control" onChange={handleChange} required /></div>
        <div className="mb-3"><label>Matric Number</label><input name="matric_no" className="form-control" onChange={handleChange} required placeholder="e.g., PLASU/2023/CSC/0001" /></div>
        <div className="mb-3"><label>Department</label><input name="department" className="form-control" onChange={handleChange} required /></div>
        <div className="mb-3"><label>Level</label><input name="level" className="form-control" onChange={handleChange} required placeholder="e.g., 200" /></div>
        <div className="mb-3"><label>Admission Year</label><input name="admission_year" type="number" className="form-control" onChange={handleChange} required /></div>
        <div className="mb-3"><label>Faculty Abbreviation</label><input name="faculty_abbr" className="form-control" onChange={handleChange} required placeholder="e.g., CSC" /></div>
        {error && <div className="alert alert-danger">{error}</div>}
        <button type="submit" className="btn btn-primary">Register</button>
      </form>
    </div>
  );
}

export default Signup;


