import React from 'react';
import { Link } from 'react-router-dom';

function HomePage() {
  return (
    <div className="container-fluid p-0">
      {/* Hero Section */}
      <div className="hero-section text-white text-center py-5" style={{
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        minHeight: '60vh',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center'
      }}>
        <div className="container">
          <img 
            src="/logo.svg" 
            alt="Plateau State University Logo" 
            width="120" 
            height="120" 
            className="mb-4"
          />
          <h1 className="display-4 fw-bold mb-3">Plateau State University</h1>
          <p className="lead mb-4">Student Portal - Your Gateway to Academic Excellence</p>
          <div className="d-flex gap-3 justify-content-center flex-wrap">
            <Link to="/login" className="btn btn-light btn-lg px-4 py-2">
              Student Login
            </Link>
            <Link to="/lecturer-login" className="btn btn-outline-light btn-lg px-4 py-2">
              Lecturer Login
            </Link>
            <Link to="/hod-login" className="btn btn-outline-light btn-lg px-4 py-2">
              HOD Login
            </Link>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="container py-5">
        <div className="row text-center mb-5">
          <div className="col-12">
            <h2 className="display-5 fw-bold mb-3">Portal Features</h2>
            <p className="lead text-muted">Everything you need for your academic journey</p>
          </div>
        </div>
        
        <div className="row g-4">
          <div className="col-md-4">
            <div className="card h-100 border-0 shadow-sm">
              <div className="card-body text-center p-4">
                <div className="bg-primary bg-gradient text-white rounded-circle d-inline-flex align-items-center justify-content-center mb-3" style={{width: '60px', height: '60px'}}>
                  <i className="bi bi-person-circle fs-3"></i>
                </div>
                <h5 className="card-title">Student Profile</h5>
                <p className="card-text text-muted">Manage your personal information, view academic details, and track your progress.</p>
              </div>
            </div>
          </div>
          
          <div className="col-md-4">
            <div className="card h-100 border-0 shadow-sm">
              <div className="card-body text-center p-4">
                <div className="bg-success bg-gradient text-white rounded-circle d-inline-flex align-items-center justify-content-center mb-3" style={{width: '60px', height: '60px'}}>
                  <i className="bi bi-file-earmark-text fs-3"></i>
                </div>
                <h5 className="card-title">Results & Grades</h5>
                <p className="card-text text-muted">View your academic results, calculate CGPA, and download results for offline access.</p>
              </div>
            </div>
          </div>
          
          <div className="col-md-4">
            <div className="card h-100 border-0 shadow-sm">
              <div className="card-body text-center p-4">
                <div className="bg-info bg-gradient text-white rounded-circle d-inline-flex align-items-center justify-content-center mb-3" style={{width: '60px', height: '60px'}}>
                  <i className="bi bi-book fs-3"></i>
                </div>
                <h5 className="card-title">Course Management</h5>
                <p className="card-text text-muted">Access your allocated courses, view credit units, and track academic requirements.</p>
              </div>
            </div>
          </div>
          
          <div className="col-md-4">
            <div className="card h-100 border-0 shadow-sm">
              <div className="card-body text-center p-4">
                <div className="bg-warning bg-gradient text-white rounded-circle d-inline-flex align-items-center justify-content-center mb-3" style={{width: '60px', height: '60px'}}>
                  <i className="bi bi-credit-card fs-3"></i>
                </div>
                <h5 className="card-title">Payments & Finance</h5>
                <p className="card-text text-muted">Manage tuition fees, hostel payments, and view your financial records.</p>
              </div>
            </div>
          </div>
          
          <div className="col-md-4">
            <div className="card h-100 border-0 shadow-sm">
              <div className="card-body text-center p-4">
                <div className="bg-secondary bg-gradient text-white rounded-circle d-inline-flex align-items-center justify-content-center mb-3" style={{width: '60px', height: '60px'}}>
                  <i className="bi bi-house fs-3"></i>
                </div>
                <h5 className="card-title">Hostel Information</h5>
                <p className="card-text text-muted">View your hostel assignment, room details, and contact information.</p>
              </div>
            </div>
          </div>
          
          <div className="col-md-4">
            <div className="card h-100 border-0 shadow-sm">
              <div className="card-body text-center p-4">
                <div className="bg-danger bg-gradient text-white rounded-circle d-inline-flex align-items-center justify-content-center mb-3" style={{width: '60px', height: '60px'}}>
                  <i className="bi bi-bell fs-3"></i>
                </div>
                <h5 className="card-title">Notifications</h5>
                <p className="card-text text-muted">Stay updated with important announcements, deadlines, and academic updates.</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-dark text-white py-4 mt-5">
        <div className="container text-center">
          <p className="mb-0">&copy; 2024 Plateau State University, Bokkos. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}

export default HomePage;




