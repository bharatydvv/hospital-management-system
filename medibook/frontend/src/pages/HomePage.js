import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getSpecializations } from '../utils/api';

const stats = [
  { number: '500+', label: 'Expert Doctors', icon: '🩺' },
  { number: '50K+', label: 'Happy Patients', icon: '😊' },
  { number: '98%', label: 'Success Rate', icon: '⭐' },
  { number: '24/7', label: 'Support Available', icon: '🕐' },
];

const features = [
  { icon: '🔍', title: 'Find Specialists', desc: 'Search from 500+ verified doctors across 30+ specializations in your city.' },
  { icon: '📅', title: 'Easy Booking', desc: 'Book appointments in under 2 minutes with real-time slot availability.' },
  { icon: '✉️', title: 'Instant Confirmation', desc: 'Receive instant email confirmation with all appointment details.' },
  { icon: '📋', title: 'Health Records', desc: 'Manage your medical history and track appointments in one place.' },
];

const HomePage = () => {
  const [specializations, setSpecializations] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    getSpecializations().then(res => setSpecializations(res.data.specializations?.slice(0, 8) || []));
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    navigate(`/doctors?search=${searchQuery}`);
  };

  return (
    <div>
      {/* Hero Section */}
      <section className="hero-section">
        <div className="container">
          <div className="row align-items-center g-5">
            <div className="col-lg-6 hero-content">
              <div className="hero-badge fade-in-up">🏥 India's #1 Healthcare Platform</div>
              <h1 className="hero-title fade-in-up-delay-1">
                Your Health,<br/>Our <span className="highlight">Priority</span>
              </h1>
              <p className="hero-subtitle fade-in-up-delay-2">
                Book appointments with top doctors instantly. 500+ specialists across 30+ cities. Real-time availability, confirmed bookings, and complete health management.
              </p>
              <div className="fade-in-up-delay-2">
                <form onSubmit={handleSearch} className="search-bar mb-4" style={{ maxWidth: 480 }}>
                  <span style={{ fontSize: '1.1rem' }}>🔍</span>
                  <input type="text" placeholder="Search doctors, specializations, symptoms..." value={searchQuery} onChange={e => setSearchQuery(e.target.value)} />
                  <button type="submit" className="btn btn-primary">Search</button>
                </form>
                <div className="d-flex flex-wrap gap-2 mb-4">
                  {['Cardiologist', 'Neurologist', 'Pediatrician', 'Dermatologist'].map(s => (
                    <Link key={s} to={`/doctors?search=${s}`} className="btn btn-sm" style={{ background: 'rgba(255,255,255,0.1)', color: 'rgba(255,255,255,0.8)', border: '1px solid rgba(255,255,255,0.2)', borderRadius: '50px', fontSize: '0.8rem', fontWeight: 600 }}>{s}</Link>
                  ))}
                </div>
                <div className="d-flex flex-wrap gap-3">
                  <Link to="/doctors" className="btn btn-primary btn-lg px-4" style={{ borderRadius: '50px', fontWeight: 700 }}>Book Appointment →</Link>
                  <Link to="/register" className="btn btn-lg px-4" style={{ borderRadius: '50px', fontWeight: 700, background: 'rgba(255,255,255,0.1)', color: 'white', border: '1px solid rgba(255,255,255,0.3)' }}>Create Account</Link>
                </div>
              </div>
            </div>
            <div className="col-lg-6 d-none d-lg-block">
              <div className="hero-card">
                <div className="d-flex justify-content-between align-items-center mb-3">
                  <h6 style={{ color: 'white', margin: 0, fontWeight: 700 }}>Today's Appointments</h6>
                  <span style={{ background: 'rgba(14,165,233,0.2)', color: 'var(--primary)', fontSize: '0.75rem', fontWeight: 700, padding: '4px 10px', borderRadius: '50px' }}>Live</span>
                </div>
                {[
                  { name: 'Dr. Rajesh Kumar', spec: 'Cardiologist', time: '10:00 AM', status: 'confirmed', rating: 4.8 },
                  { name: 'Dr. Priya Sharma', spec: 'Neurologist', time: '11:30 AM', status: 'pending', rating: 4.7 },
                  { name: 'Dr. Amit Patel', spec: 'Orthopedic', time: '2:00 PM', status: 'confirmed', rating: 4.6 },
                ].map((doc, i) => (
                  <div key={i} className="d-flex align-items-center gap-3 p-3 mb-2" style={{ background: 'rgba(255,255,255,0.06)', borderRadius: 10 }}>
                    <div style={{ width: 42, height: 42, borderRadius: '50%', background: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, color: 'white', flexShrink: 0 }}>{doc.name.charAt(4)}</div>
                    <div className="flex-grow-1">
                      <div style={{ color: 'white', fontWeight: 700, fontSize: '0.9rem' }}>{doc.name}</div>
                      <div style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.8rem' }}>{doc.spec} · ⭐ {doc.rating}</div>
                    </div>
                    <div className="text-end">
                      <div style={{ color: 'var(--primary)', fontWeight: 700, fontSize: '0.85rem' }}>{doc.time}</div>
                      <span style={{ fontSize: '0.7rem', fontWeight: 700, padding: '2px 8px', borderRadius: '50px', background: doc.status === 'confirmed' ? 'rgba(16,185,129,0.2)' : 'rgba(245,158,11,0.2)', color: doc.status === 'confirmed' ? '#10B981' : '#F59E0B' }}>{doc.status}</span>
                    </div>
                  </div>
                ))}
                <div className="mt-3 pt-3" style={{ borderTop: '1px solid rgba(255,255,255,0.1)' }}>
                  <div className="row g-2 text-center">
                    <div className="col-4"><div style={{ color: 'var(--primary)', fontWeight: 800, fontSize: '1.2rem' }}>127</div><div style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.75rem' }}>Today's Bookings</div></div>
                    <div className="col-4"><div style={{ color: '#10B981', fontWeight: 800, fontSize: '1.2rem' }}>94%</div><div style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.75rem' }}>Satisfaction</div></div>
                    <div className="col-4"><div style={{ color: '#F59E0B', fontWeight: 800, fontSize: '1.2rem' }}>∞</div><div style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.75rem' }}>Slots Available</div></div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section style={{ background: 'var(--primary)', padding: '3rem 0' }}>
        <div className="container">
          <div className="row g-4">
            {stats.map((s, i) => (
              <div key={i} className="col-6 col-lg-3 text-center text-white">
                <div style={{ fontSize: '2rem', marginBottom: 8 }}>{s.icon}</div>
                <div style={{ fontSize: '2rem', fontWeight: 800 }}>{s.number}</div>
                <div style={{ opacity: 0.85, fontWeight: 600, fontSize: '0.9rem' }}>{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Specializations */}
      <section style={{ padding: '5rem 0', background: 'var(--gray-100)' }}>
        <div className="container">
          <div className="text-center mb-5">
            <div style={{ display: 'inline-block', background: 'var(--primary-light)', color: 'var(--primary)', padding: '6px 16px', borderRadius: '50px', fontSize: '0.8rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 16 }}>Specializations</div>
            <h2 className="section-title">Browse by Specialty</h2>
            <p className="section-subtitle">Find the right specialist for your health needs</p>
          </div>
          <div className="row g-3">
            {specializations.map((spec) => (
              <div key={spec._id} className="col-6 col-md-3 col-lg-3">
                <Link to={`/doctors?specialization=${spec._id}`} style={{ textDecoration: 'none' }}>
                  <div className="spec-card">
                    <span className="spec-icon">{spec.icon}</span>
                    <div className="spec-name">{spec.name}</div>
                    {spec.totalDoctors > 0 && <div style={{ color: 'var(--gray-500)', fontSize: '0.8rem', marginTop: 4 }}>{spec.totalDoctors} Doctors</div>}
                  </div>
                </Link>
              </div>
            ))}
          </div>
          <div className="text-center mt-4">
            <Link to="/doctors" className="btn btn-outline-primary btn-lg px-5" style={{ borderRadius: '50px', fontWeight: 700 }}>View All Doctors →</Link>
          </div>
        </div>
      </section>

      {/* Features */}
      <section style={{ padding: '5rem 0', background: 'white' }}>
        <div className="container">
          <div className="text-center mb-5">
            <h2 className="section-title">Why Choose MediBook?</h2>
            <p className="section-subtitle">Everything you need for seamless healthcare management</p>
          </div>
          <div className="row g-4">
            {features.map((f, i) => (
              <div key={i} className="col-md-6 col-lg-3">
                <div className="card h-100 text-center p-4">
                  <div style={{ fontSize: '2.5rem', marginBottom: 16 }}>{f.icon}</div>
                  <h5 style={{ fontWeight: 700, marginBottom: 12 }}>{f.title}</h5>
                  <p style={{ color: 'var(--gray-500)', fontSize: '0.9rem', lineHeight: 1.7, margin: 0 }}>{f.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section style={{ background: 'linear-gradient(135deg, #0F172A 0%, #1E3A5F 100%)', padding: '5rem 0' }}>
        <div className="container text-center">
          <h2 style={{ color: 'white', fontFamily: "'Playfair Display', serif", fontSize: '2.5rem', marginBottom: '1rem' }}>Ready to Take Control of Your Health?</h2>
          <p style={{ color: 'rgba(255,255,255,0.7)', marginBottom: '2rem', fontSize: '1.1rem' }}>Join 50,000+ patients who trust MediBook for their healthcare needs.</p>
          <div className="d-flex flex-wrap gap-3 justify-content-center">
            <Link to="/register" className="btn btn-primary btn-lg px-5" style={{ borderRadius: '50px', fontWeight: 700 }}>Get Started Free</Link>
            <Link to="/register-doctor" className="btn btn-lg px-5" style={{ borderRadius: '50px', fontWeight: 700, background: 'rgba(255,255,255,0.1)', color: 'white', border: '1px solid rgba(255,255,255,0.3)' }}>Join as Doctor</Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default HomePage;
