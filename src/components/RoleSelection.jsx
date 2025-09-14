import React, { useState, useEffect } from 'react';

function RoleSelection() {
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  // Array of background images and fallback gradients
  const backgrounds = [
    {
      image: '/login_background1.jpg',
      gradient: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
    },
        {
      image: '/login_background2.jpg', 
      gradient: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)'
    },
    {
      image: '/login_background3.jpg', 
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
        maxWidth: '500px', 
        width: '100%', 
        backgroundColor: 'rgba(255, 255, 255, 0.95)',
        backdropFilter: 'blur(10px)'
      }}>
        <div className="text-center mb-4">
          <img 
            src="/logo.svg" 
            alt="Plateau State University Logo" 
            width="100" 
            height="100" 
            className="mb-3"
          />
          <h2 className="card-title">Welcome to PLASU Portal</h2>
          <p className="text-muted">Plateau State University, Bokkos</p>
          <p className="text-muted">Please select your role to continue</p>
        </div>
        
        <div className="row g-3">
          <div className="col-md-6">
            <div className="card h-100 border-primary">
              <div className="card-body text-center">
                <i className="bi bi-person-badge fs-1 text-primary mb-3"></i>
                <h5 className="card-title">Student Portal</h5>
                <p className="card-text">Access your results, payments, courses, and hostel information.</p>
                <a href="/login" className="btn btn-primary w-100">Student Login</a>
              </div>
            </div>
          </div>
          
          <div className="col-md-6">
            <div className="card h-100 border-success">
              <div className="card-body text-center">
                <i className="bi bi-person-workspace fs-1 text-success mb-3"></i>
                <h5 className="card-title">Lecturer Portal</h5>
                <p className="card-text">Upload courses and results for your department.</p>
                <a href="/lecturer-login" className="btn btn-success w-100">Lecturer Login</a>
              </div>
            </div>
          </div>
          
          <div className="col-md-12">
            <div className="card h-100 border-warning">
              <div className="card-body text-center">
                <i className="bi bi-person-gear fs-1 text-warning mb-3"></i>
                <h5 className="card-title">HOD Portal</h5>
                <p className="card-text">Manage department results and approve lecturer uploads.</p>
                <a href="/hod-login" className="btn btn-warning w-100">HOD Login</a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default RoleSelection;








