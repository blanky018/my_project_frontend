import React from 'react';
import { BrowserRouter as Router, Route, Routes, Navigate } from 'react-router-dom';
import 'bootstrap/dist/css/bootstrap.min.css';
import HomePage from './components/HomePage';
import Login from './components/Login';
import LecturerLogin from './components/LecturerLogin';
import HODLogin from './components/HODLogin';
import Signup from './components/Signup';
import Profile from './components/Profile';
import Results from './components/Results';
import Payments from './components/Payments';
import Courses from './components/Courses';
import Hostel from './components/Hostel';
import Notifications from './components/Notifications';
import ForgotPassword from './components/ForgotPassword';
import Logout from './components/Logout';
import Navbar from './components/Navbar';
import Biodata from './components/Biodata';
import LecturerDashboard from './components/LecturerDashboard';
import HODDashboard from './components/HODDashboard';
import { RequireRole } from './components/AppGuards';

function App() {
  return (
    <Router>
      <Navbar />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/login" element={<Login />} />
        <Route path="/lecturer-login" element={<LecturerLogin />} />
        <Route path="/hod-login" element={<HODLogin />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/profile" element={<RequireRole role="student"><Profile /></RequireRole>} />
        <Route path="/biodata" element={<RequireRole role="student"><Biodata /></RequireRole>} />
        <Route path="/results" element={<RequireRole role="student"><Results /></RequireRole>} />
        <Route path="/payments" element={<RequireRole role="student"><Payments /></RequireRole>} />
        <Route path="/courses" element={<RequireRole role="student"><Courses /></RequireRole>} />
        <Route path="/hostel" element={<RequireRole role="student"><Hostel /></RequireRole>} />
        <Route path="/notifications" element={<RequireRole role="student"><Notifications /></RequireRole>} />
        <Route path="/lecturer-dashboard" element={<RequireRole role="lecturer"><LecturerDashboard /></RequireRole>} />
        <Route path="/hod-dashboard" element={<RequireRole role="hod"><HODDashboard /></RequireRole>} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/logout" element={<Logout />} />
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </Router>
  );
}

export default App;
