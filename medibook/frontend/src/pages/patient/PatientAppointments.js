import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { appointmentAPI, reviewAPI } from '../../utils/api';
import Sidebar from '../../components/layout/Sidebar';

const statusBadge = (status) => {
  const map = { pending: ['badge-pending', '⏳'], confirmed: ['badge-confirmed', '✅'], completed: ['badge-completed', '🏥'], cancelled: ['badge-cancelled', '❌'], rejected: ['badge-rejected', '🚫'] };
  const [cls, icon] = map[status] || ['bg-secondary', '●'];
  return <span className={`badge ${cls}`} style={{ fontWeight: 700, fontSize: '0.75rem' }}>{icon} {status.charAt(0).toUpperCase() + status.slice(1)}</span>;
};

const PatientAppointments = () => {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [reviewModal, setReviewModal] = useState(null);
  const [reviewData, setReviewData] = useState({ rating: 5, review: '', tags: [] });
  const [submitting, setSubmitting] = useState(false);

  const allTags = ['Punctual', 'Professional', 'Caring', 'Knowledgeable', 'Good Listener', 'Clear Explanation'];

  useEffect(() => {
    setLoading(true);
    const params = filter !== 'all' ? { status: filter } : {};
    appointmentAPI.getPatientAppointments({ ...params, limit: 50 })
      .then(res => setAppointments(res.data.appointments || []))
      .finally(() => setLoading(false));
  }, [filter]);

  const handleCancel = async (apptId) => {
    if (!window.confirm('Are you sure you want to cancel this appointment?')) return;
    try {
      await appointmentAPI.cancel(apptId, { reason: 'Patient cancelled' });
      setAppointments(prev => prev.map(a => a._id === apptId ? { ...a, status: 'cancelled' } : a));
      toast.success('Appointment cancelled successfully');
    } catch { toast.error('Failed to cancel appointment'); }
  };

  const handleReviewSubmit = async () => {
    if (!reviewModal) return;
    setSubmitting(true);
    try {
      await reviewAPI.create({ doctorId: reviewModal.doctor._id, appointmentId: reviewModal._id, ...reviewData });
      toast.success('Review submitted! Thank you 🌟');
      setReviewModal(null);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit review');
    } finally { setSubmitting(false); }
  };

  const toggleTag = (tag) => {
    setReviewData(prev => ({
      ...prev,
      tags: prev.tags.includes(tag) ? prev.tags.filter(t => t !== tag) : [...prev.tags, tag]
    }));
  };

  return (
    <div className="dashboard-layout">
      <Sidebar />
      <div className="dashboard-content">
        <div className="d-flex justify-content-between align-items-center mb-4">
          <div>
            <h3 style={{ fontWeight: 700, margin: 0 }}>My Appointments</h3>
            <p style={{ color: 'var(--gray-500)', margin: 0 }}>Manage all your healthcare appointments</p>
          </div>
          <Link to="/doctors" className="btn btn-primary" style={{ borderRadius: 10, fontWeight: 700 }}>+ Book New</Link>
        </div>

        {/* Filter Tabs */}
        <div className="d-flex gap-2 mb-4 flex-wrap">
          {['all', 'pending', 'confirmed', 'completed', 'cancelled'].map(f => (
            <button key={f} onClick={() => setFilter(f)}
              className={`btn btn-sm ${filter === f ? 'btn-primary' : 'btn-outline-secondary'}`}
              style={{ borderRadius: '50px', fontWeight: 700, textTransform: 'capitalize' }}>
              {f === 'all' ? '📋 All' : f}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="page-loader"><div className="spinner-border text-primary" style={{ width: '2rem', height: '2rem' }}></div></div>
        ) : appointments.length === 0 ? (
          <div className="card p-5 text-center">
            <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>📭</div>
            <h5 style={{ fontWeight: 700 }}>No appointments found</h5>
            <p style={{ color: 'var(--gray-500)' }}>Book your first appointment with a specialist doctor</p>
            <Link to="/doctors" className="btn btn-primary mx-auto" style={{ width: 200, borderRadius: '50px' }}>Find Doctors</Link>
          </div>
        ) : (
          <div>
            {appointments.map(appt => {
              const docUser = appt.doctor?.user || {};
              const spec = appt.doctor?.specialization || {};
              const canCancel = ['pending', 'confirmed'].includes(appt.status);
              const canReview = appt.status === 'completed';
              return (
                <div key={appt._id} className={`card mb-3 appt-card status-${appt.status}`} style={{ padding: '1.25rem' }}>
                  <div className="d-flex align-items-start gap-3">
                    <div style={{ width: 55, height: 55, borderRadius: 14, background: 'var(--primary-light)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '1.3rem', color: 'var(--primary)', flexShrink: 0 }}>
                      {spec.icon || '🩺'}
                    </div>
                    <div className="flex-grow-1">
                      <div className="d-flex justify-content-between align-items-start gap-2">
                        <div>
                          <h6 style={{ fontWeight: 700, margin: '0 0 4px' }}>{docUser.name}</h6>
                          <div style={{ color: 'var(--gray-500)', fontSize: '0.85rem', marginBottom: 4 }}>{spec.name}</div>
                          <div className="d-flex flex-wrap gap-2">
                            <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--primary)' }}>
                              📅 {new Date(appt.appointmentDate).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' })}
                            </span>
                            <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--gray-600)' }}>🕐 {appt.timeSlot?.startTime} - {appt.timeSlot?.endTime}</span>
                            <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--gray-600)' }}>💊 {appt.type}</span>
                          </div>
                          {appt.symptoms && <div style={{ fontSize: '0.8rem', color: 'var(--gray-400)', marginTop: 4 }}>Symptoms: {appt.symptoms}</div>}
                          {appt.doctorNotes && <div style={{ fontSize: '0.8rem', color: 'var(--secondary)', marginTop: 4, fontWeight: 600 }}>Doctor's Notes: {appt.doctorNotes}</div>}
                        </div>
                        <div className="text-end d-flex flex-column align-items-end gap-2">
                          {statusBadge(appt.status)}
                          <div style={{ fontWeight: 800, color: 'var(--primary)' }}>₹{appt.consultationFee}</div>
                        </div>
                      </div>
                      <div className="d-flex gap-2 mt-3 flex-wrap">
                        {canCancel && <button onClick={() => handleCancel(appt._id)} className="btn btn-sm btn-outline-danger" style={{ borderRadius: 8, fontWeight: 700 }}>Cancel</button>}
                        {canReview && (
                          <button onClick={() => setReviewModal(appt)} className="btn btn-sm btn-outline-warning" style={{ borderRadius: 8, fontWeight: 700 }}>⭐ Write Review</button>
                        )}
                        <Link to={`/doctors/${appt.doctor?._id}`} className="btn btn-sm btn-outline-primary" style={{ borderRadius: 8, fontWeight: 700 }}>View Doctor</Link>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Review Modal */}
        {reviewModal && (
          <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}>
            <div className="card p-4" style={{ maxWidth: 500, width: '100%', maxHeight: '80vh', overflowY: 'auto' }}>
              <div className="d-flex justify-content-between align-items-center mb-3">
                <h5 style={{ fontWeight: 700, margin: 0 }}>⭐ Rate Your Experience</h5>
                <button onClick={() => setReviewModal(null)} style={{ background: 'none', border: 'none', fontSize: '1.2rem', cursor: 'pointer' }}>✕</button>
              </div>
              <div className="mb-3">
                <label className="form-label">Rating</label>
                <div className="d-flex gap-2">
                  {[1,2,3,4,5].map(r => (
                    <button key={r} onClick={() => setReviewData(prev => ({ ...prev, rating: r }))}
                      style={{ background: 'none', border: 'none', fontSize: '2rem', cursor: 'pointer', opacity: r <= reviewData.rating ? 1 : 0.3 }}>⭐</button>
                  ))}
                </div>
              </div>
              <div className="mb-3">
                <label className="form-label">Tags (optional)</label>
                <div className="d-flex flex-wrap gap-2">
                  {allTags.map(tag => (
                    <button key={tag} onClick={() => toggleTag(tag)}
                      className={`btn btn-sm ${reviewData.tags.includes(tag) ? 'btn-primary' : 'btn-outline-secondary'}`}
                      style={{ borderRadius: '50px', fontWeight: 600, fontSize: '0.8rem' }}>{tag}</button>
                  ))}
                </div>
              </div>
              <div className="mb-4">
                <label className="form-label">Your Review (optional)</label>
                <textarea className="form-control" rows={3} placeholder="Share your experience..." value={reviewData.review} onChange={e => setReviewData(prev => ({ ...prev, review: e.target.value }))} />
              </div>
              <button onClick={handleReviewSubmit} className="btn btn-primary w-100" style={{ borderRadius: 10, fontWeight: 700 }} disabled={submitting}>
                {submitting ? 'Submitting...' : 'Submit Review'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default PatientAppointments;
