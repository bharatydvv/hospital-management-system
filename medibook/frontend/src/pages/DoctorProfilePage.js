import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { doctorAPI } from '../utils/api';

const DoctorProfilePage = () => {
  const { id } = useParams();
  const [doctor, setDoctor] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('about');

  useEffect(() => {
    doctorAPI.getById(id).then(res => {
      setDoctor(res.data.doctor);
      setReviews(res.data.reviews || []);
    }).finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="page-loader"><div className="spinner-border text-primary" style={{ width: '3rem', height: '3rem' }}></div></div>;
  if (!doctor) return <div className="container py-5 text-center"><h4>Doctor not found</h4></div>;

  const user = doctor.user || {};
  const spec = doctor.specialization || {};

  return (
    <div style={{ background: 'var(--gray-100)', minHeight: '80vh' }}>
      {/* Header */}
      <div style={{ background: 'linear-gradient(135deg, #0F172A 0%, #1E3A5F 100%)', padding: '3rem 0 6rem' }}>
        <div className="container">
          <div className="d-flex align-items-center gap-3 mb-4">
            <Link to="/doctors" style={{ color: 'rgba(255,255,255,0.7)', textDecoration: 'none', fontSize: '0.9rem' }}>← Back to Doctors</Link>
          </div>
        </div>
      </div>

      <div className="container" style={{ marginTop: '-4rem' }}>
        <div className="row g-4">
          {/* Main Card */}
          <div className="col-lg-8">
            <div className="card p-4 mb-4">
              <div className="d-flex align-items-start gap-4">
                <div style={{ width: 100, height: 100, borderRadius: 16, background: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '2.5rem', color: 'white', flexShrink: 0 }}>
                  {user.name?.charAt(4) || 'D'}
                </div>
                <div className="flex-grow-1">
                  <h2 style={{ fontWeight: 800, margin: '0 0 4px' }}>{user.name}</h2>
                  <div style={{ color: 'var(--primary)', fontWeight: 700, fontSize: '1rem', marginBottom: 8 }}>{spec.icon} {spec.name}</div>
                  <div className="d-flex flex-wrap gap-2 mb-2">
                    <span className="badge" style={{ background: 'var(--primary-light)', color: 'var(--primary)', fontWeight: 600 }}>🏆 {doctor.experience} years experience</span>
                    {doctor.location?.city && <span className="badge" style={{ background: '#f0fdf4', color: 'var(--secondary)', fontWeight: 600 }}>📍 {doctor.location.city}</span>}
                    <span className="badge bg-warning text-dark" style={{ fontWeight: 600 }}>⭐ {doctor.rating} ({doctor.totalReviews} reviews)</span>
                  </div>
                  {doctor.registrationNumber && <div style={{ color: 'var(--gray-500)', fontSize: '0.85rem' }}>Reg. No: {doctor.registrationNumber}</div>}
                </div>
                <Link to={`/book/${doctor._id}`} className="btn btn-primary btn-lg d-none d-md-block" style={{ borderRadius: 12, fontWeight: 700, whiteSpace: 'nowrap' }}>Book Appointment</Link>
              </div>
              <Link to={`/book/${doctor._id}`} className="btn btn-primary w-100 mt-3 d-md-none" style={{ borderRadius: 12, fontWeight: 700 }}>Book Appointment</Link>
            </div>

            {/* Tabs */}
            <div className="card">
              <div className="card-header">
                <div className="d-flex gap-1">
                  {['about', 'qualifications', 'reviews'].map(tab => (
                    <button key={tab} onClick={() => setActiveTab(tab)}
                      className={`btn btn-sm ${activeTab === tab ? 'btn-primary' : 'btn-outline-secondary'}`}
                      style={{ borderRadius: 8, fontWeight: 600, textTransform: 'capitalize' }}>{tab}</button>
                  ))}
                </div>
              </div>
              <div className="card-body p-4">
                {activeTab === 'about' && (
                  <div>
                    <h6 style={{ fontWeight: 700, marginBottom: '1rem' }}>About</h6>
                    <p style={{ color: 'var(--gray-600)', lineHeight: 1.8 }}>{doctor.about || 'No description available.'}</p>
                    {doctor.location && (
                      <div className="mt-4">
                        <h6 style={{ fontWeight: 700, marginBottom: '1rem' }}>Clinic Details</h6>
                        <div style={{ background: 'var(--gray-100)', borderRadius: 10, padding: '1rem' }}>
                          {doctor.location.clinic && <div style={{ fontWeight: 700 }}>🏥 {doctor.location.clinic}</div>}
                          {doctor.location.address && <div style={{ color: 'var(--gray-500)', fontSize: '0.9rem', marginTop: 4 }}>📍 {doctor.location.address}, {doctor.location.city}</div>}
                        </div>
                      </div>
                    )}
                    <div className="row g-3 mt-2">
                      <div className="col-6">
                        <div style={{ background: 'var(--gray-100)', borderRadius: 10, padding: '1rem', textAlign: 'center' }}>
                          <div style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--primary)' }}>₹{doctor.consultationFee}</div>
                          <div style={{ color: 'var(--gray-500)', fontSize: '0.85rem' }}>Consultation Fee</div>
                        </div>
                      </div>
                      <div className="col-6">
                        <div style={{ background: 'var(--gray-100)', borderRadius: 10, padding: '1rem', textAlign: 'center' }}>
                          <div style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--secondary)' }}>{doctor.totalPatients || '500+'}</div>
                          <div style={{ color: 'var(--gray-500)', fontSize: '0.85rem' }}>Patients Treated</div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === 'qualifications' && (
                  <div>
                    <h6 style={{ fontWeight: 700, marginBottom: '1rem' }}>Education & Qualifications</h6>
                    {doctor.qualifications?.length > 0 ? doctor.qualifications.map((q, i) => (
                      <div key={i} className="d-flex gap-3 mb-3 p-3" style={{ background: 'var(--gray-100)', borderRadius: 10 }}>
                        <div style={{ width: 44, height: 44, borderRadius: '50%', background: 'var(--primary-light)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.3rem', flexShrink: 0 }}>🎓</div>
                        <div>
                          <div style={{ fontWeight: 700 }}>{q.degree}</div>
                          <div style={{ color: 'var(--gray-500)', fontSize: '0.85rem' }}>{q.institution}</div>
                          {q.year && <div style={{ color: 'var(--gray-400)', fontSize: '0.8rem' }}>Graduated {q.year}</div>}
                        </div>
                      </div>
                    )) : <p style={{ color: 'var(--gray-500)' }}>No qualifications listed.</p>}
                  </div>
                )}

                {activeTab === 'reviews' && (
                  <div>
                    <h6 style={{ fontWeight: 700, marginBottom: '1rem' }}>Patient Reviews ({reviews.length})</h6>
                    {reviews.length === 0 ? <p style={{ color: 'var(--gray-500)' }}>No reviews yet.</p> : (
                      reviews.map((r, i) => (
                        <div key={i} className="mb-3 p-3" style={{ background: 'var(--gray-100)', borderRadius: 10 }}>
                          <div className="d-flex align-items-center gap-2 mb-2">
                            <div style={{ width: 36, height: 36, borderRadius: '50%', background: 'var(--primary)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '0.85rem' }}>
                              {r.patient?.name?.charAt(0)}
                            </div>
                            <div>
                              <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>{r.patient?.name}</div>
                              <div className="rating-stars" style={{ fontSize: '0.8rem' }}>{'★'.repeat(r.rating)}{'☆'.repeat(5 - r.rating)}</div>
                            </div>
                            <div className="ms-auto" style={{ fontSize: '0.75rem', color: 'var(--gray-400)' }}>{new Date(r.createdAt).toLocaleDateString()}</div>
                          </div>
                          <p style={{ margin: 0, color: 'var(--gray-600)', fontSize: '0.9rem' }}>{r.review}</p>
                          {r.tags?.length > 0 && (
                            <div className="d-flex flex-wrap gap-1 mt-2">
                              {r.tags.map(t => <span key={t} className="badge" style={{ background: 'var(--primary-light)', color: 'var(--primary)', fontSize: '0.7rem' }}>{t}</span>)}
                            </div>
                          )}
                        </div>
                      ))
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="col-lg-4">
            <div className="card p-4 mb-3">
              <h6 style={{ fontWeight: 700, marginBottom: '1rem' }}>🕐 Available Days</h6>
              {doctor.timeSlots?.filter(s => s.isAvailable).map((slot, i) => (
                <div key={i} className="d-flex justify-content-between align-items-center py-2" style={{ borderBottom: '1px solid var(--gray-100)' }}>
                  <span style={{ fontWeight: 600, fontSize: '0.9rem' }}>{slot.day}</span>
                  <span style={{ color: 'var(--primary)', fontSize: '0.85rem', fontWeight: 600 }}>{slot.startTime} - {slot.endTime}</span>
                </div>
              ))}
              {(!doctor.timeSlots || doctor.timeSlots.filter(s => s.isAvailable).length === 0) && (
                <p style={{ color: 'var(--gray-500)', fontSize: '0.9rem' }}>No schedule set yet.</p>
              )}
            </div>

            <div className="card p-4">
              <h6 style={{ fontWeight: 700, marginBottom: '1rem' }}>📞 Contact</h6>
              <div className="d-flex flex-column gap-2">
                {user.phone && <div style={{ fontSize: '0.9rem' }}>📱 {user.phone}</div>}
                {user.email && <div style={{ fontSize: '0.9rem' }}>✉️ {user.email}</div>}
                {doctor.location?.address && <div style={{ fontSize: '0.9rem' }}>📍 {doctor.location.address}, {doctor.location.city}</div>}
              </div>
              <Link to={`/book/${doctor._id}`} className="btn btn-primary w-100 mt-3" style={{ borderRadius: 10, fontWeight: 700 }}>Book Appointment →</Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DoctorProfilePage;
