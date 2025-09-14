import React, { useEffect, useState } from 'react';
import { getBiodata, createBiodata, updateBiodata } from '../api';

function Biodata() {
  const [biodata, setBiodata] = useState({
    nationality: '',
    state: '',
    lga: '',
    date_of_birth: '',
    passport: null
  });
  const [existingBiodata, setExistingBiodata] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const token = localStorage.getItem('token');

  useEffect(() => {
    if (!token) return (window.location.href = '/login');
    
    // Check if biodata already exists
    getBiodata(token)
      .then(res => {
        if (res.data && res.data.length > 0) {
          const existing = res.data[0];
          setExistingBiodata(existing);
          setBiodata({
            nationality: existing.nationality || '',
            state: existing.state || '',
            lga: existing.lga || '',
            date_of_birth: existing.date_of_birth || '',
            passport: null
          });
        }
        setLoading(false);
      })
      .catch(err => {
        // If no biodata exists, that's fine - user will create new one
        setLoading(false);
      });
  }, [token]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setBiodata(prev => ({ ...prev, [name]: value }));
  };

  const handleFile = (e) => {
    const file = e.target.files?.[0];
    setBiodata(prev => ({ ...prev, passport: file }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    
    try {
      const form = new FormData();
      form.append('nationality', biodata.nationality);
      form.append('state', biodata.state);
      form.append('lga', biodata.lga);
      form.append('date_of_birth', biodata.date_of_birth);
      if (biodata.passport instanceof File) {
        form.append('passport', biodata.passport);
      }

      let res;
      if (existingBiodata) {
        // Update existing biodata
        res = await updateBiodata(token, existingBiodata.id, form);
      } else {
        // Create new biodata
        res = await createBiodata(token, form);
      }
      
      alert('Biodata saved successfully!');
      // Refresh the data
      const updatedRes = await getBiodata(token);
      if (updatedRes.data && updatedRes.data.length > 0) {
        const updated = updatedRes.data[0];
        setExistingBiodata(updated);
        setBiodata({
          nationality: updated.nationality || '',
          state: updated.state || '',
          lga: updated.lga || '',
          date_of_birth: updated.date_of_birth || '',
          passport: null
        });
      }
    } catch (err) {
      console.error(err);
      alert('Failed to save biodata. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="container mt-5 text-center"><div className="spinner-border" role="status"><span className="visually-hidden">Loading...</span></div></div>;
  if (error) return <div className="container mt-5"><div className="alert alert-danger">{error}</div></div>;

  return (
    <div className="container mt-4">
      <div className="row justify-content-center">
        <div className="col-md-8">
          <div className="card">
            <div className="card-header">
              <h2 className="mb-0">Student Biodata</h2>
            </div>
            <div className="card-body">
              {existingBiodata && (
                <div className="row mb-4">
                  <div className="col-md-6">
                    <h5>Student Information</h5>
                    <p><strong>Matric Number:</strong> {existingBiodata.matric_no}</p>
                    <p><strong>Name:</strong> {existingBiodata.student_name}</p>
                  </div>
                  <div className="col-md-6">
                    <h5>Passport Photo</h5>
                    {existingBiodata.passport ? (
                      <img 
                        src={`http://localhost:8001${existingBiodata.passport}`} 
                        alt="Passport" 
                        className="img-thumbnail" 
                        style={{maxWidth: '150px', maxHeight: '150px'}}
                      />
                    ) : (
                      <p className="text-muted">No passport uploaded</p>
                    )}
                  </div>
                </div>
              )}
              
              <form onSubmit={handleSubmit} className="row g-3">
                <div className="col-md-6">
                  <label className="form-label">Nationality *</label>
                  <input 
                    type="text" 
                    className="form-control" 
                    name="nationality" 
                    value={biodata.nationality} 
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="col-md-6">
                  <label className="form-label">State *</label>
                  <input 
                    type="text" 
                    className="form-control" 
                    name="state" 
                    value={biodata.state} 
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="col-md-6">
                  <label className="form-label">Local Government Area (LGA) *</label>
                  <input 
                    type="text" 
                    className="form-control" 
                    name="lga" 
                    value={biodata.lga} 
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="col-md-6">
                  <label className="form-label">Date of Birth *</label>
                  <input 
                    type="date" 
                    className="form-control" 
                    name="date_of_birth" 
                    value={biodata.date_of_birth} 
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="col-md-6">
                  <label className="form-label">Passport Photograph *</label>
                  <input 
                    type="file" 
                    className="form-control" 
                    accept="image/*" 
                    onChange={handleFile}
                    required={!existingBiodata?.passport}
                  />
                  {existingBiodata?.passport && (
                    <small className="form-text text-muted">
                      Current passport: {existingBiodata.passport.split('/').pop()}
                    </small>
                  )}
                </div>

                <div className="col-12">
                  <button 
                    type="submit" 
                    className="btn btn-primary" 
                    disabled={saving}
                  >
                    {saving ? (
                      <>
                        <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                        Saving...
                      </>
                    ) : (
                      existingBiodata ? 'Update Biodata' : 'Save Biodata'
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Biodata;

// Example for sending token with fetch
// const formData = new FormData();
// append your biodata fields and passport file to formData

// fetch('/your-api-endpoint/', {
//   method: 'POST', // or PUT
//   headers: {
//     'Authorization': `Bearer ${token}`,
//     // Do NOT set Content-Type manually for FormData
//   },
//   body: formData,
// });



