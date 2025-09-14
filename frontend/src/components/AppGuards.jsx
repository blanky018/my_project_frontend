import React from 'react';
import { Navigate } from 'react-router-dom';

export function RequireRole({ role, children }) {
  const token = localStorage.getItem('token');
  const userRole = localStorage.getItem('userRole');
  if (!token) return <Navigate to={role === 'student' ? '/login' : role === 'lecturer' ? '/lecturer-login' : '/hod-login'} />;
  if (userRole !== role) return <Navigate to={userRole === 'lecturer' ? '/lecturer-dashboard' : userRole === 'hod' ? '/hod-dashboard' : '/profile'} />;
  return children;
}

export default RequireRole;








