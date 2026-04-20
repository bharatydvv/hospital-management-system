import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useAuth } from '../context/AuthContext';

const demoAccounts = [
  { role: 'Admin',        email: 'admin@medibook.com',          password: 'Admin@123',   icon: '👑', color: '#EF4444' },
  { role: 'Doctor',       email: 'dr.rajesh@medibook.com',      password: 'Doctor@123',  icon: '🩺', color: '#10B981' },
  { role: 'Patient',      email: 'patient@medibook.com',        password: 'Patient@123', icon: '👤', color: '#0EA5E9' },
  { role: 'Receptionist', email: 'receptionist@medibook.com',   password: 'Recept@123',  icon: '📋', color: '#F59E0B' },
];

const LoginPage = () => {
  const [formData, setFormData]     = useState({ email: '', password: '' });
  const [loading, setLoading]       = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const { login }  = useAuth();
  const navigate   = useNavigate();

  const handleChange = (e) =>
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const user = await login(formData.email, formData.password);
      toast.success(`Welcome back, ${user.name.split(' ')[0]}! 🎉`);
      const paths = {
        patient:      '/patient',
        doctor:       '/doctor',
        admin:        '/admin',
        receptionist: '/receptionist',
      };
      navigate(paths[user.role] || '/');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = (account) => {
    setFormData({ email: account.email, password: account.password });
    toast.info(`${account.role} credentials filled – click Sign In!`);
  };

  return (
    <div style={{ minHeight: '90vh', background: 'linear-gradient(135deg,#f0f9ff 0%,#e0f2fe 100%)', display: 'flex', alignItems: 'center' }}>
      <div className="container py-5">
        <div className="row justify-content-center g-5 align-items-center">

          {/* ── Login Card ── */}
          <div className="col-lg-5">
            <div className="card p-4 p-lg-5">
              <div className="text-center mb-4">
                <div style={{ fontSize: '2.5rem', marginBottom: 8 }}>🏥</div>
                <h2 style={{ fontFamily: "'Playfair Display',serif", fontWeight: 700 }}>Welcome Back</h2>
                <p style={{ color: 'var(--gray-500)', margin: 0 }}>Sign in to your MediBook account</p>
              </div>

              <form onSubmit={handleSubmit}>
                <div className="mb-3">
                  <label className="form-label">Email Address</label>
                  <input
                    type="email" name="email" className="form-control"
                    placeholder="Enter your email"
                    value={formData.email} onChange={handleChange} required
                  />
                </div>

                <div className="mb-4">
                  <label className="form-label">Password</label>
                  <div className="position-relative">
                    <input
                      type={showPassword ? 'text' : 'password'} name="password"
                      className="form-control" placeholder="Enter your password"
                      value={formData.password} onChange={handleChange}
                      required style={{ paddingRight: 45 }}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(p => !p)}
                      style={{ position:'absolute', right:12, top:'50%', transform:'translateY(-50%)', background:'none', border:'none', cursor:'pointer', fontSize:'1rem' }}>
                      {showPassword ? '🙈' : '👁️'}
                    </button>
                  </div>
                </div>

                <button
                  type="submit" className="btn btn-primary w-100 py-3"
                  style={{ borderRadius: 10, fontWeight: 700, fontSize: '1rem' }}
                  disabled={loading}>
                  {loading
                    ? <><span className="spinner-border spinner-border-sm me-2" />Signing in...</>
                    : 'Sign In →'}
                </button>
              </form>

              <div className="text-center mt-4">
                <p style={{ color:'var(--gray-500)', margin:0 }}>
                  Don't have an account?{' '}
                  <Link to="/register" style={{ color:'var(--primary)', fontWeight:700 }}>Create one</Link>
                </p>
                <p style={{ color:'var(--gray-500)', margin:'8px 0 0' }}>
                  Are you a doctor?{' '}
                  <Link to="/register-doctor" style={{ color:'var(--secondary)', fontWeight:700 }}>Join as Doctor</Link>
                </p>
              </div>
            </div>
          </div>

          {/* ── Demo Accounts ── */}
          <div className="col-lg-5">
            <div className="mb-3">
              <h5 style={{ fontWeight:700, color:'var(--gray-700)', marginBottom:'0.25rem' }}>🎯 Demo Accounts</h5>
              <p style={{ color:'var(--gray-500)', fontSize:'0.9rem', margin:0 }}>
                Click any card to auto-fill credentials, then click <strong>Sign In</strong>
              </p>
            </div>

            <div className="d-flex flex-column gap-3">
              {demoAccounts.map((acc) => (
                <button
                  key={acc.role}
                  onClick={() => fillDemo(acc)}
                  className="btn text-start p-3"
                  style={{ background:'white', border:`2px solid ${acc.color}25`, borderRadius:12, transition:'all 0.2s' }}
                  onMouseEnter={e => { e.currentTarget.style.borderColor = acc.color; e.currentTarget.style.transform = 'translateY(-2px)'; }}
                  onMouseLeave={e => { e.currentTarget.style.borderColor = `${acc.color}25`; e.currentTarget.style.transform = 'translateY(0)'; }}>
                  <div className="d-flex align-items-center gap-3">
                    <div style={{ width:44, height:44, borderRadius:'50%', background:`${acc.color}15`, display:'flex', alignItems:'center', justifyContent:'center', fontSize:'1.3rem', flexShrink:0 }}>
                      {acc.icon}
                    </div>
                    <div>
                      <div style={{ fontWeight:700, color:acc.color }}>{acc.role} Portal</div>
                      <div style={{ fontSize:'0.8rem', color:'var(--gray-500)' }}>{acc.email}</div>
                      <div style={{ fontSize:'0.75rem', color:'var(--gray-400)', fontFamily:'monospace' }}>
                        Password: {acc.password}
                      </div>
                    </div>
                    <div className="ms-auto" style={{ color:acc.color, fontWeight:700, fontSize:'1.1rem' }}>→</div>
                  </div>
                </button>
              ))}
            </div>

            <div className="mt-4 p-3" style={{ background:'white', borderRadius:12, border:'1px dashed var(--gray-300)' }}>
              <div style={{ fontSize:'0.85rem', color:'var(--gray-500)', lineHeight:1.6 }}>
                <strong>💡 First time?</strong> Run{' '}
                <code style={{ background:'#f1f5f9', padding:'2px 6px', borderRadius:4 }}>npm run seed</code>{' '}
                inside the <code style={{ background:'#f1f5f9', padding:'2px 6px', borderRadius:4 }}>backend/</code>{' '}
                folder to create all demo accounts.
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default LoginPage;
