import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { getSpecializations } from '../utils/api';

const DoctorRegisterPage = () => {
  const [step, setStep] = useState(1);
  const [specializations, setSpecializations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: '', email: '', password: '', phone: '',
    specialization: '', experience: '', consultationFee: '', about: '', registrationNumber: '',
    clinic: '', address: '', city: '', state: '', degree: '', institution: '', year: ''
  });
  const navigate = useNavigate();

  useEffect(() => {
    getSpecializations().then(res => setSpecializations(res.data.specializations || []));
  }, []);

  const handleChange = e => setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { authAPI } = await import('../utils/api');
      await authAPI.registerDoctor({
        name: formData.name, email: formData.email, password: formData.password, phone: formData.phone,
        specialization: formData.specialization, experience: Number(formData.experience),
        consultationFee: Number(formData.consultationFee), about: formData.about,
        registrationNumber: formData.registrationNumber,
        location: { clinic: formData.clinic, address: formData.address, city: formData.city, state: formData.state },
        qualifications: [{ degree: formData.degree, institution: formData.institution, year: Number(formData.year) }]
      });
      toast.success('Registration submitted! Awaiting admin approval. 🎉');
      navigate('/login');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed!');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: '90vh', background: 'linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%)', padding: '2rem 0' }}>
      <div className="container">
        <div className="row justify-content-center">
          <div className="col-lg-7">
            {/* Progress */}
            <div className="mb-4">
              <div className="d-flex justify-content-center gap-3 mb-3">
                {[1, 2, 3].map(s => (
                  <div key={s} className="d-flex align-items-center gap-2">
                    <div style={{ width: 32, height: 32, borderRadius: '50%', background: step >= s ? 'var(--secondary)' : 'var(--gray-300)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '0.9rem', transition: 'all 0.3s' }}>{s}</div>
                    {s < 3 && <div style={{ width: 60, height: 2, background: step > s ? 'var(--secondary)' : 'var(--gray-300)', transition: 'all 0.3s' }}></div>}
                  </div>
                ))}
              </div>
              <div className="d-flex justify-content-center gap-5 text-center">
                {['Personal Info', 'Professional', 'Clinic Details'].map((l, i) => (
                  <small key={i} style={{ color: step === i + 1 ? 'var(--secondary)' : 'var(--gray-500)', fontWeight: step === i + 1 ? 700 : 400 }}>{l}</small>
                ))}
              </div>
            </div>

            <div className="card p-4 p-lg-5">
              <div className="text-center mb-4">
                <div style={{ fontSize: '2.5rem', marginBottom: 8 }}>🩺</div>
                <h2 style={{ fontFamily: "'Playfair Display', serif", fontWeight: 700, color: 'var(--secondary)' }}>Join as Doctor</h2>
                <p style={{ color: 'var(--gray-500)', margin: 0 }}>Step {step} of 3 - {['Personal Information', 'Professional Details', 'Clinic & Education'][step - 1]}</p>
              </div>

              <form onSubmit={step === 3 ? handleSubmit : (e) => { e.preventDefault(); setStep(s => s + 1); }}>
                {step === 1 && (
                  <>
                    <div className="mb-3"><label className="form-label">Full Name *</label><input type="text" name="name" className="form-control" placeholder="Dr. John Smith" value={formData.name} onChange={handleChange} required /></div>
                    <div className="mb-3"><label className="form-label">Email Address *</label><input type="email" name="email" className="form-control" placeholder="doctor@example.com" value={formData.email} onChange={handleChange} required /></div>
                    <div className="mb-3"><label className="form-label">Phone Number *</label><input type="tel" name="phone" className="form-control" placeholder="10-digit number" value={formData.phone} onChange={handleChange} required /></div>
                    <div className="mb-3"><label className="form-label">Password *</label><input type="password" name="password" className="form-control" placeholder="Min 6 characters" value={formData.password} onChange={handleChange} required minLength={6} /></div>
                    <div className="mb-3"><label className="form-label">Medical Registration Number</label><input type="text" name="registrationNumber" className="form-control" placeholder="MCI/State Council Reg. No." value={formData.registrationNumber} onChange={handleChange} /></div>
                  </>
                )}

                {step === 2 && (
                  <>
                    <div className="mb-3">
                      <label className="form-label">Specialization *</label>
                      <select name="specialization" className="form-select" value={formData.specialization} onChange={handleChange} required>
                        <option value="">Select specialization</option>
                        {specializations.map(s => <option key={s._id} value={s._id}>{s.icon} {s.name}</option>)}
                      </select>
                    </div>
                    <div className="row g-3 mb-3">
                      <div className="col-6"><label className="form-label">Experience (years) *</label><input type="number" name="experience" className="form-control" placeholder="5" min="0" value={formData.experience} onChange={handleChange} required /></div>
                      <div className="col-6"><label className="form-label">Consultation Fee (₹) *</label><input type="number" name="consultationFee" className="form-control" placeholder="500" min="0" value={formData.consultationFee} onChange={handleChange} required /></div>
                    </div>
                    <div className="mb-3"><label className="form-label">About Yourself *</label><textarea name="about" className="form-control" rows={4} placeholder="Brief description of your expertise, approach to medicine, etc." value={formData.about} onChange={handleChange} required /></div>
                  </>
                )}

                {step === 3 && (
                  <>
                    <h6 className="mb-3" style={{ fontWeight: 700, color: 'var(--gray-700)' }}>🏥 Clinic Details</h6>
                    <div className="mb-3"><label className="form-label">Clinic/Hospital Name</label><input type="text" name="clinic" className="form-control" placeholder="MediCare Clinic" value={formData.clinic} onChange={handleChange} /></div>
                    <div className="mb-3"><label className="form-label">Address</label><input type="text" name="address" className="form-control" placeholder="Street address" value={formData.address} onChange={handleChange} /></div>
                    <div className="row g-3 mb-4">
                      <div className="col-6"><label className="form-label">City *</label><input type="text" name="city" className="form-control" placeholder="Mumbai" value={formData.city} onChange={handleChange} required /></div>
                      <div className="col-6"><label className="form-label">State</label><input type="text" name="state" className="form-control" placeholder="Maharashtra" value={formData.state} onChange={handleChange} /></div>
                    </div>
                    <h6 className="mb-3" style={{ fontWeight: 700, color: 'var(--gray-700)' }}>🎓 Primary Qualification</h6>
                    <div className="row g-3">
                      <div className="col-4"><label className="form-label">Degree</label><input type="text" name="degree" className="form-control" placeholder="MBBS" value={formData.degree} onChange={handleChange} /></div>
                      <div className="col-4"><label className="form-label">Institution</label><input type="text" name="institution" className="form-control" placeholder="AIIMS" value={formData.institution} onChange={handleChange} /></div>
                      <div className="col-4"><label className="form-label">Year</label><input type="number" name="year" className="form-control" placeholder="2010" value={formData.year} onChange={handleChange} /></div>
                    </div>
                    <div className="mt-4 p-3" style={{ background: '#fef3c7', borderRadius: 8, border: '1px solid #fde68a' }}>
                      <small style={{ color: '#92400e' }}>⚠️ Your registration will be reviewed by our admin team. You'll be notified once approved (usually within 24-48 hours).</small>
                    </div>
                  </>
                )}

                <div className="d-flex gap-3 mt-4">
                  {step > 1 && <button type="button" className="btn btn-outline-secondary flex-grow-1 py-2" onClick={() => setStep(s => s - 1)}>← Back</button>}
                  <button type="submit" className="btn flex-grow-1 py-2" style={{ background: 'var(--secondary)', color: 'white', fontWeight: 700, borderRadius: 10 }} disabled={loading}>
                    {loading ? <><span className="spinner-border spinner-border-sm me-2" />Submitting...</> : step === 3 ? 'Submit Registration →' : 'Next Step →'}
                  </button>
                </div>
              </form>

              <div className="text-center mt-4">
                <p style={{ color: 'var(--gray-500)', margin: 0 }}>Already registered? <Link to="/login" style={{ color: 'var(--primary)', fontWeight: 700 }}>Sign In</Link></p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DoctorRegisterPage;
