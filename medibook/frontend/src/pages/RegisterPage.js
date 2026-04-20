import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { authAPI } from '../utils/api';
import { useAuth } from '../context/AuthContext';

const RegisterPage = () => {
  const [formData, setFormData] = useState({
    name: '', email: '', password: '', confirmPassword: '', phone: ''
  });
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate  = useNavigate();

  const handleChange = (e) =>
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (formData.password !== formData.confirmPassword)
      return toast.error('Passwords do not match!');
    if (formData.password.length < 6)
      return toast.error('Password must be at least 6 characters!');

    setLoading(true);
    try {
      await authAPI.register({
        name:     formData.name,
        email:    formData.email,
        password: formData.password,
        phone:    formData.phone,
        role:     'patient',
      });
      await login(formData.email, formData.password);
      toast.success('Account created successfully! 🎉');
      navigate('/patient');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed!');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight:'90vh', background:'linear-gradient(135deg,#f0f9ff 0%,#e0f2fe 100%)', display:'flex', alignItems:'center', padding:'2rem 0' }}>
      <div className="container">
        <div className="row justify-content-center">
          <div className="col-lg-5 col-md-7">
            <div className="card p-4 p-lg-5">
              <div className="text-center mb-4">
                <div style={{ fontSize:'2.5rem', marginBottom:8 }}>👤</div>
                <h2 style={{ fontFamily:"'Playfair Display',serif", fontWeight:700 }}>Create Patient Account</h2>
                <p style={{ color:'var(--gray-500)', margin:0 }}>Start booking appointments today</p>
              </div>

              <form onSubmit={handleSubmit}>
                <div className="mb-3">
                  <label className="form-label">Full Name</label>
                  <input type="text" name="name" className="form-control" placeholder="Your full name" value={formData.name} onChange={handleChange} required />
                </div>
                <div className="mb-3">
                  <label className="form-label">Email Address</label>
                  <input type="email" name="email" className="form-control" placeholder="your@email.com" value={formData.email} onChange={handleChange} required />
                </div>
                <div className="mb-3">
                  <label className="form-label">Phone Number</label>
                  <input type="tel" name="phone" className="form-control" placeholder="10-digit phone number" value={formData.phone} onChange={handleChange} />
                </div>
                <div className="mb-3">
                  <label className="form-label">Password</label>
                  <input type="password" name="password" className="form-control" placeholder="Min 6 characters" value={formData.password} onChange={handleChange} required minLength={6} />
                </div>
                <div className="mb-4">
                  <label className="form-label">Confirm Password</label>
                  <input type="password" name="confirmPassword" className="form-control" placeholder="Re-enter your password" value={formData.confirmPassword} onChange={handleChange} required />
                </div>
                <div className="form-check mb-4">
                  <input className="form-check-input" type="checkbox" required id="terms" />
                  <label className="form-check-label" htmlFor="terms" style={{ fontSize:'0.9rem', color:'var(--gray-500)' }}>
                    I agree to the <a href="#" style={{ color:'var(--primary)' }}>Terms</a> &amp; <a href="#" style={{ color:'var(--primary)' }}>Privacy Policy</a>
                  </label>
                </div>
                <button type="submit" className="btn btn-primary w-100 py-3" style={{ borderRadius:10, fontWeight:700, fontSize:'1rem' }} disabled={loading}>
                  {loading ? <><span className="spinner-border spinner-border-sm me-2" />Creating Account...</> : 'Create Account →'}
                </button>
              </form>

              <div className="text-center mt-4">
                <p style={{ color:'var(--gray-500)', margin:0 }}>
                  Already have an account?{' '}
                  <Link to="/login" style={{ color:'var(--primary)', fontWeight:700 }}>Sign in</Link>
                </p>
                <p style={{ color:'var(--gray-500)', marginTop:8 }}>
                  Are you a doctor?{' '}
                  <Link to="/register-doctor" style={{ color:'var(--secondary)', fontWeight:700 }}>Join as Doctor</Link>
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;
