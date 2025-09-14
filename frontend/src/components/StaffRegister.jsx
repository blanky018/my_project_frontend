import React, { useState } from 'react';
import { staffRegister } from '../api';
import { useNavigate } from 'react-router-dom';

const StaffRegister = () => {
  const [form, setForm] = useState({
    email: '',
    username: '',
    password: '',
    department: '',
    role: 'lecturer',
    reg_id: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const navigate = useNavigate();

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');
    try {
      await staffRegister(form);
      setSuccess('Registration successful! You can now log in.');
      setTimeout(() => navigate('/lecturer-login'), 1500);
    } catch (err) {
      setError(
        err.response?.data?.error || 'Registration failed. Please check your details.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mt-5">
      <div className="row justify-content-center">
        <div className="col-md-6">
          <div className="card p-4 shadow">
            <h3 className="mb-3 text-center">Lecturer/HOD Registration</h3>
            <form onSubmit={handleSubmit}>
              <div className="mb-3">
                <label>Email</label>
                <input type="email" className="form-control" name="email" value={form.email} onChange={handleChange} required />
              </div>
              <div className="mb-3">
                <label>Username</label>
                <input type="text" className="form-control" name="username" value={form.username} onChange={handleChange} required />
              </div>
              <div className="mb-3">
                <label>Password</label>
                <input type="password" className="form-control" name="password" value={form.password} onChange={handleChange} required />
              </div>
              <div className="mb-3">
                <label>Department</label>
                <input type="text" className="form-control" name="department" value={form.department} onChange={handleChange} required />
              </div>
              <div className="mb-3">
                <label>Role</label>
                <select className="form-control" name="role" value={form.role} onChange={handleChange} required>
                  <option value="lecturer">Lecturer</option>
                  <option value="hod">HOD</option>
                </select>
              </div>
              <div className="mb-3">
                <label>Registration ID (provided by admin)</label>
                <input type="text" className="form-control" name="reg_id" value={form.reg_id} onChange={handleChange} required />
              </div>
              {error && <div className="alert alert-danger">{error}</div>}
              {success && <div className="alert alert-success">{success}</div>}
              <button type="submit" className="btn btn-primary w-100" disabled={loading}>
                {loading ? 'Registering...' : 'Register'}
              </button>
            </form>
            <div className="mt-3 text-center">
              <a href="/lecturer-login">Back to Lecturer Login</a> | <a href="/hod-login">Back to HOD Login</a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StaffRegister;









