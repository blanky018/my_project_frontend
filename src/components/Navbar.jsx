import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { logout, getUnreadNotificationCount } from '../api';

function Navbar() {
  const token = localStorage.getItem('token');
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const userRole = localStorage.getItem('userRole') || 'student';
  const [notificationCount, setNotificationCount] = useState(0);

  useEffect(() => {
    let isMounted = true;
    const token = localStorage.getItem('token');
    if (!token) return;
    const load = async () => {
      try {
        const count = await getUnreadNotificationCount(token);
        if (isMounted) setNotificationCount(count);
      } catch (e) {
        // ignore
      }
    };
    load();
    const id = setInterval(load, 15000);
    return () => { isMounted = false; clearInterval(id); };
  }, [pathname]);

  const handleLogout = async () => {
    try {
      const refreshToken = localStorage.getItem('refreshToken');
      if (token && refreshToken) {
        await logout(token, refreshToken);
      }
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      // Clear all storage
      localStorage.clear();
      sessionStorage.clear();
      // Navigate to appropriate login page based on current role
      const loginPage = userRole === 'lecturer' ? '/lecturer-login' : userRole === 'hod' ? '/hod-login' : '/login';
      // Use window.location to force a complete page reload and clear history
      window.location.href = loginPage;
    }
  };

  const authHidden = new Set(['/','/login','/signup','/forgot-password','/lecturer-login','/hod-login']);
  if (authHidden.has(pathname)) return null;

  return (
    <nav className="navbar navbar-expand-lg navbar-light bg-light">
      <div className="container-fluid">
        <a className="navbar-brand d-flex align-items-center" href="/profile">
          <img src="/logo.svg" alt="Plateau State University Logo" width="40" height="40" className="me-2" />
          <span>Plateau State University</span>
        </a>
        <button className="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navbarNav" aria-controls="navbarNav" aria-expanded="false" aria-label="Toggle navigation">
          <span className="navbar-toggler-icon"></span>
        </button>
        <div className="collapse navbar-collapse" id="navbarNav">
          <ul className="navbar-nav me-auto mb-2 mb-lg-0">
            {token && userRole === 'student' && <>
              <li className="nav-item"><a className="nav-link" href="/profile">Profile</a></li>
              <li className="nav-item"><a className="nav-link" href="/biodata">Biodata</a></li>
              <li className="nav-item"><a className="nav-link" href="/results">Results</a></li>
              <li className="nav-item"><a className="nav-link" href="/payments">Payments</a></li>
              <li className="nav-item"><a className="nav-link" href="/courses">Courses</a></li>
              <li className="nav-item"><a className="nav-link" href="/hostel">Hostel</a></li>
              <li className="nav-item">
                <a className="nav-link position-relative" href="/notifications">
                  Notifications
                  {notificationCount > 0 && (
                    <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger">
                      {notificationCount}
                    </span>
                  )}
                </a>
              </li>
            </>}
            {token && userRole === 'lecturer' && <>
              <li className="nav-item"><a className="nav-link" href="/lecturer-dashboard">Dashboard</a></li>
            </>}
            {token && userRole === 'hod' && <>
              <li className="nav-item"><a className="nav-link" href="/hod-dashboard">Dashboard</a></li>
            </>}
            {!token && <>
              <li className="nav-item"><a className="nav-link" href="/">Home</a></li>
              <li className="nav-item"><a className="nav-link" href="/login">Student Login</a></li>
              <li className="nav-item"><a className="nav-link" href="/lecturer-login">Lecturer Login</a></li>
              <li className="nav-item"><a className="nav-link" href="/hod-login">HOD Login</a></li>
              <li className="nav-item"><a className="nav-link" href="/signup">Signup</a></li>
            </>}
          </ul>
          {token && (
            <ul className="navbar-nav">
              <li className="nav-item dropdown">
                <a className="nav-link dropdown-toggle" href="#" id="userDropdown" role="button" data-bs-toggle="dropdown" aria-expanded="false">
                  <i className="bi bi-person-circle me-1"></i>Portal
                </a>
                <ul className="dropdown-menu dropdown-menu-end" aria-labelledby="userDropdown">
                  {userRole === 'student' && <>
                    <li><a className="dropdown-item" href="/profile">Profile</a></li>
                    <li><a className="dropdown-item" href="/biodata">Biodata</a></li>
                    <li><a className="dropdown-item" href="/results">Results</a></li>
                  </>}
                  {userRole === 'lecturer' && <li><a className="dropdown-item" href="/lecturer-dashboard">Lecturer Dashboard</a></li>}
                  {userRole === 'hod' && <li><a className="dropdown-item" href="/hod-dashboard">HOD Dashboard</a></li>}
                  <li><hr className="dropdown-divider" /></li>
                  <li><a className="dropdown-item text-danger" href="#" onClick={(e) => { e.preventDefault(); handleLogout(); }}>Logout</a></li>
                </ul>
              </li>
            </ul>
          )}
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
