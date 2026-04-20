import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import { doctorAPI, appointmentAPI } from '../../utils/api';
import Sidebar from '../../components/layout/Sidebar';

const statusBadge = (status) => {
  const map = {
    pending: ['badge-pending', '⏳'],
    confirmed: ['badge-confirmed', '✅'],
    completed: ['badge-completed', '🏥'],
    cancelled: ['badge-cancelled', '❌'],
    rejected: ['badge-rejected', '🚫'],
  };
  const [cls, icon] = map[status] || ['bg-secondary', '●'];
  return <span className={`badge ${cls}`} style={{ fontWeight: 700, fontSize: '0.72rem' }}>{icon} {status}</span>;
};

const DoctorAppointments = () => {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [dateFilter, setDateFilter] = useState('');
  const [notesModal, setNotesModal] = useState(null);
  const [notesData, setNotesData] = useState({ doctorNotes: '', prescription: '' });
  const [saving, setSaving] = useState(false);

  const fetchAppointments = () => {
    setLoading(true);
    const params = {};
    if (filter !== 'all') params.status = filter;
    if (dateFilter) params.date = dateFilter;
    doctorAPI.getAppointments(params)
      .then(res => setAppointments(res.data.appointments || []))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchAppointments(); }, [filter, dateFilter]);

  const handleStatus = async (apptId, status) => {
    try {
      await appointmentAPI.updateStatus(apptId, { status });
      setAppointments(prev => prev.map(a => a._id === apptId ? { ...a, status } : a));
      toast.success(`Appointment ${status}`);
    } catch { toast.error('Action failed'); }
  };

  const handleSaveNotes = async () => {
    if (!notesModal) return;
    setSaving(true);
    try {
      await appointmentAPI.updateStatus(notesModal._id, {
        status: 'completed',
        doctorNotes: notesData.doctorNotes,
        prescription: notesData.prescription,
      });
      setAppointments(prev => prev.map(a =>
        a._id === notesModal._id ? { ...a, status: 'completed', doctorNotes: notesData.doctorNotes } : a
      ));
      toast.success('Appointment completed & notes saved!');
      setNotesModal(null);
    } catch { toast.error('Failed to save notes'); }
    finally { setSaving(false); }
  };

  return (
    <div className="dashboard-layout">
      <Sidebar />
      <div className="dashboard-content">
        <div className="d-flex justify-content-between align-items-center mb-4">
          <div>
            <h3 style={{ fontWeight: 700, margin: 0 }}>Appointments</h3>
            <p style={{ color: 'var(--gray-500)', margin: 0 }}>Manage all patient appointment requests</p>
          </div>
        </div>

        {/* Filters */}
        <div className="card p-3 mb-4">
          <div className="d-flex flex-wrap gap-3 align-items-center">
            <div className="d-flex gap-2 flex-wrap">
              {['all', 'pending', 'confirmed', 'completed', 'cancelled'].map(f => (
                <button key={f} onClick={() => setFilter(f)}
                  className={`btn btn-sm ${filter === f ? 'btn-primary' : 'btn-outline-secondary'}`}
                  style={{ borderRadius: '50px', fontWeight: 700, textTransform: 'capitalize' }}>
                  {f}
                </button>
              ))}
            </div>
            <div className="ms-auto">
              <input type="date" className="form-control form-control-sm" value={dateFilter} onChange={e => setDateFilter(e.target.value)} style={{ width: 180 }} />
            </div>
            {dateFilter && (
              <button onClick={() => setDateFilter('')} className="btn btn-sm btn-outline-secondary" style={{ borderRadius: 8 }}>Clear Date</button>
            )}
          </div>
        </div>

        {loading ? (
          <div className="page-loader"><div className="spinner-border text-primary"></div></div>
        ) : appointments.length === 0 ? (
          <div className="card p-5 text-center">
            <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>📭</div>
            <h5 style={{ fontWeight: 700 }}>No appointments found</h5>
            <p style={{ color: 'var(--gray-500)' }}>Try changing the filter or date</p>
          </div>
        ) : (
          <div>
            {appointments.map(appt => (
              <div key={appt._id} className={`card mb-3 appt-card status-${appt.status}`} style={{ padding: '1.25rem' }}>
                <div className="d-flex align-items-start gap-3">
                  <div style={{ width: 52, height: 52, borderRadius: 14, background: 'var(--primary-light)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '1.2rem', color: 'var(--primary)', flexShrink: 0 }}>
                    {appt.patient?.name?.charAt(0) || 'P'}
                  </div>
                  <div className="flex-grow-1">
                    <div className="d-flex justify-content-between align-items-start gap-2">
                      <div>
                        <h6 style={{ fontWeight: 700, margin: '0 0 4px' }}>{appt.patient?.name}</h6>
                        <div style={{ color: 'var(--gray-500)', fontSize: '0.85rem', marginBottom: 4 }}>
                          📱 {appt.patient?.phone || 'N/A'} · ✉️ {appt.patient?.email}
                        </div>
                        <div className="d-flex flex-wrap gap-2">
                          <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--primary)' }}>
                            📅 {new Date(appt.appointmentDate).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })}
                          </span>
                          <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--gray-600)' }}>🕐 {appt.timeSlot?.startTime}</span>
                          <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--gray-600)' }}>💊 {appt.type}</span>
                          <span style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--secondary)' }}>₹{appt.consultationFee}</span>
                        </div>
                        {appt.symptoms && (
                          <div style={{ marginTop: 6, padding: '6px 10px', background: '#f0f9ff', borderRadius: 6, fontSize: '0.82rem', color: 'var(--gray-600)' }}>
                            🩺 <strong>Symptoms:</strong> {appt.symptoms}
                          </div>
                        )}
                        {appt.doctorNotes && (
                          <div style={{ marginTop: 6, padding: '6px 10px', background: '#f0fdf4', borderRadius: 6, fontSize: '0.82rem', color: 'var(--secondary)' }}>
                            📝 <strong>Notes:</strong> {appt.doctorNotes}
                          </div>
                        )}
                      </div>
                      <div className="text-end">
                        {statusBadge(appt.status)}
                      </div>
                    </div>

                    {/* Action buttons */}
                    <div className="d-flex gap-2 mt-3 flex-wrap">
                      {appt.status === 'pending' && (
                        <>
                          <button onClick={() => handleStatus(appt._id, 'confirmed')} className="btn btn-sm btn-success" style={{ borderRadius: 8, fontWeight: 700 }}>✓ Accept</button>
                          <button onClick={() => handleStatus(appt._id, 'rejected')} className="btn btn-sm btn-outline-danger" style={{ borderRadius: 8, fontWeight: 700 }}>✕ Reject</button>
                        </>
                      )}
                      {appt.status === 'confirmed' && (
                        <button onClick={() => { setNotesModal(appt); setNotesData({ doctorNotes: '', prescription: '' }); }}
                          className="btn btn-sm btn-primary" style={{ borderRadius: 8, fontWeight: 700 }}>
                          ✅ Mark Complete & Add Notes
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Notes Modal */}
        {notesModal && (
          <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}>
            <div className="card p-4" style={{ maxWidth: 520, width: '100%' }}>
              <div className="d-flex justify-content-between align-items-center mb-3">
                <h5 style={{ fontWeight: 700, margin: 0 }}>📝 Complete Appointment</h5>
                <button onClick={() => setNotesModal(null)} style={{ background: 'none', border: 'none', fontSize: '1.2rem', cursor: 'pointer' }}>✕</button>
              </div>
              <p style={{ color: 'var(--gray-500)', fontSize: '0.9rem', marginBottom: '1rem' }}>
                Patient: <strong>{notesModal.patient?.name}</strong>
              </p>
              <div className="mb-3">
                <label className="form-label">Doctor's Notes</label>
                <textarea className="form-control" rows={3} placeholder="Diagnosis, observations, treatment plan..." value={notesData.doctorNotes} onChange={e => setNotesData(p => ({ ...p, doctorNotes: e.target.value }))} />
              </div>
              <div className="mb-4">
                <label className="form-label">Prescription</label>
                <textarea className="form-control" rows={3} placeholder="Medications, dosage, instructions..." value={notesData.prescription} onChange={e => setNotesData(p => ({ ...p, prescription: e.target.value }))} />
              </div>
              <div className="d-flex gap-2">
                <button onClick={() => setNotesModal(null)} className="btn btn-outline-secondary flex-grow-1" style={{ borderRadius: 10 }}>Cancel</button>
                <button onClick={handleSaveNotes} className="btn btn-primary flex-grow-1" style={{ borderRadius: 10, fontWeight: 700 }} disabled={saving}>
                  {saving ? 'Saving...' : '✅ Complete Appointment'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default DoctorAppointments;
