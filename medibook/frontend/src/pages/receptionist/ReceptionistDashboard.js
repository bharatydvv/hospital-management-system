import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import { appointmentAPI, doctorAPI, getSpecializations } from '../../utils/api';
import { useAuth } from '../../context/AuthContext';
import Sidebar from '../../components/layout/Sidebar';

const arrivalColors = {
  'not-arrived': { bg: '#f1f5f9', color: '#64748b', label: 'Not Arrived' },
  'arrived': { bg: '#fef3c7', color: '#92400e', label: 'Arrived' },
  'in-consultation': { bg: '#dbeafe', color: '#1e40af', label: 'In Consultation' },
  'done': { bg: '#d1fae5', color: '#065f46', label: 'Done' },
};

const ReceptionistDashboard = () => {
  const { user } = useAuth();
  const [todayAppts, setTodayAppts] = useState([]);
  const [allDoctors, setAllDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showWalkInForm, setShowWalkInForm] = useState(false);
  const [walkInForm, setWalkInForm] = useState({ patientName: '', patientPhone: '', doctorId: '', date: new Date().toISOString().split('T')[0], timeSlot: { startTime: '', endTime: '' }, symptoms: '' });
  const [availableSlots, setAvailableSlots] = useState([]);
  const [slotsLoading, setSlotsLoading] = useState(false);
  const [booking, setBooking] = useState(false);

  const fetchToday = () => {
    setLoading(true);
    appointmentAPI.getTodayAppointments()
      .then(res => setTodayAppts(res.data.appointments || []))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchToday();
    doctorAPI.getAll({ limit: 100 }).then(res => setAllDoctors(res.data.doctors || []));
  }, []);

  useEffect(() => {
    if (walkInForm.doctorId && walkInForm.date) {
      setSlotsLoading(true);
      doctorAPI.getSlots(walkInForm.doctorId, walkInForm.date)
        .then(res => setAvailableSlots(res.data.slots?.filter(s => !s.isBooked) || []))
        .finally(() => setSlotsLoading(false));
    }
  }, [walkInForm.doctorId, walkInForm.date]);

  const handleArrival = async (apptId, status) => {
    try {
      await appointmentAPI.updateArrival(apptId, { arrivalStatus: status });
      setTodayAppts(prev => prev.map(a => a._id === apptId ? { ...a, arrivalStatus: status } : a));
      toast.success(`Status updated to: ${arrivalColors[status]?.label}`);
    } catch { toast.error('Failed to update status'); }
  };

  const handleConfirm = async (apptId) => {
    try {
      await appointmentAPI.updateStatus(apptId, { status: 'confirmed' });
      setTodayAppts(prev => prev.map(a => a._id === apptId ? { ...a, status: 'confirmed' } : a));
      toast.success('Appointment confirmed!');
    } catch { toast.error('Failed'); }
  };

  const handleWalkInBook = async (e) => {
    e.preventDefault();
    if (!walkInForm.timeSlot.startTime) return toast.error('Please select a time slot');
    setBooking(true);

    // For walk-ins, we use the receptionist's session to book for patient
    // In real scenario, receptionist would look up or create the patient account
    try {
      // Simplified: book using current user (receptionist) as patient proxy
      await appointmentAPI.book({
        doctorId: walkInForm.doctorId,
        appointmentDate: walkInForm.date,
        timeSlot: walkInForm.timeSlot,
        symptoms: walkInForm.symptoms || 'Walk-in appointment',
        type: 'in-person',
        bookedBy: 'receptionist',
      });
      toast.success('Walk-in appointment booked! ✅');
      setShowWalkInForm(false);
      fetchToday();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Booking failed');
    } finally { setBooking(false); }
  };

  const grouped = todayAppts.reduce((acc, a) => {
    const doc = a.doctor?.user?.name || 'Unknown';
    if (!acc[doc]) acc[doc] = [];
    acc[doc].push(a);
    return acc;
  }, {});

  const counts = {
    total: todayAppts.length,
    arrived: todayAppts.filter(a => a.arrivalStatus === 'arrived').length,
    inConsultation: todayAppts.filter(a => a.arrivalStatus === 'in-consultation').length,
    done: todayAppts.filter(a => a.arrivalStatus === 'done').length,
  };

  return (
    <div className="dashboard-layout">
      <Sidebar />
      <div className="dashboard-content">
        <div className="d-flex justify-content-between align-items-center mb-4">
          <div>
            <h3 style={{ fontWeight: 700, margin: 0 }}>Reception Desk 📋</h3>
            <p style={{ color: 'var(--gray-500)', margin: 0 }}>
              {new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
            </p>
          </div>
          <button onClick={() => setShowWalkInForm(true)} className="btn btn-primary" style={{ borderRadius: 10, fontWeight: 700 }}>
            + Walk-In Appointment
          </button>
        </div>

        {/* Stats */}
        <div className="row g-3 mb-4">
          {[
            { label: "Total Today", value: counts.total, icon: '📅', color: 'var(--primary)' },
            { label: "Arrived", value: counts.arrived, icon: '🚶', color: '#F59E0B' },
            { label: "In Consultation", value: counts.inConsultation, icon: '🩺', color: '#8B5CF6' },
            { label: "Completed", value: counts.done, icon: '✅', color: 'var(--secondary)' },
          ].map(s => (
            <div key={s.label} className="col-6 col-lg-3">
              <div className="stat-card" style={{ borderTopColor: s.color }}>
                <div style={{ fontSize: '1.8rem', marginBottom: 6 }}>{s.icon}</div>
                <div className="stat-number" style={{ color: s.color }}>{s.value}</div>
                <div className="stat-label">{s.label}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Walk-in Form */}
        {showWalkInForm && (
          <div className="card p-4 mb-4" style={{ border: '2px solid var(--primary-light)' }}>
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h6 style={{ fontWeight: 700, margin: 0 }}>🚶 New Walk-In Appointment</h6>
              <button onClick={() => setShowWalkInForm(false)} style={{ background: 'none', border: 'none', fontSize: '1.2rem', cursor: 'pointer' }}>✕</button>
            </div>
            <form onSubmit={handleWalkInBook}>
              <div className="row g-3">
                <div className="col-md-6">
                  <label className="form-label">Patient Name</label>
                  <input type="text" className="form-control" placeholder="Patient full name" value={walkInForm.patientName} onChange={e => setWalkInForm(p => ({ ...p, patientName: e.target.value }))} />
                </div>
                <div className="col-md-6">
                  <label className="form-label">Patient Phone</label>
                  <input type="tel" className="form-control" placeholder="Contact number" value={walkInForm.patientPhone} onChange={e => setWalkInForm(p => ({ ...p, patientPhone: e.target.value }))} />
                </div>
                <div className="col-md-4">
                  <label className="form-label">Doctor *</label>
                  <select className="form-select" value={walkInForm.doctorId} onChange={e => setWalkInForm(p => ({ ...p, doctorId: e.target.value }))} required>
                    <option value="">Select doctor</option>
                    {allDoctors.map(d => (
                      <option key={d._id} value={d._id}>{d.user?.name} – {d.specialization?.name}</option>
                    ))}
                  </select>
                </div>
                <div className="col-md-4">
                  <label className="form-label">Date *</label>
                  <input type="date" className="form-control" value={walkInForm.date} onChange={e => setWalkInForm(p => ({ ...p, date: e.target.value }))} required min={new Date().toISOString().split('T')[0]} />
                </div>
                <div className="col-md-4">
                  <label className="form-label">Time Slot *</label>
                  {slotsLoading ? (
                    <div className="d-flex align-items-center gap-2 mt-2"><div className="spinner-border spinner-border-sm text-primary"></div><small>Loading...</small></div>
                  ) : (
                    <select className="form-select" value={walkInForm.timeSlot.startTime}
                      onChange={e => {
                        const slot = availableSlots.find(s => s.startTime === e.target.value);
                        setWalkInForm(p => ({ ...p, timeSlot: slot || { startTime: '', endTime: '' } }));
                      }} required>
                      <option value="">Select time slot</option>
                      {availableSlots.map(s => <option key={s.startTime} value={s.startTime}>{s.startTime} – {s.endTime}</option>)}
                    </select>
                  )}
                </div>
                <div className="col-12">
                  <label className="form-label">Symptoms / Reason</label>
                  <textarea className="form-control" rows={2} placeholder="Brief description..." value={walkInForm.symptoms} onChange={e => setWalkInForm(p => ({ ...p, symptoms: e.target.value }))} />
                </div>
              </div>
              <div className="d-flex gap-3 mt-3">
                <button type="button" onClick={() => setShowWalkInForm(false)} className="btn btn-outline-secondary" style={{ borderRadius: 10 }}>Cancel</button>
                <button type="submit" className="btn btn-primary" style={{ borderRadius: 10, fontWeight: 700 }} disabled={booking}>
                  {booking ? 'Booking...' : '✅ Book Walk-In'}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Today's Schedule */}
        <div className="card">
          <div className="card-header">
            <h6 style={{ margin: 0, fontWeight: 700 }}>Today's Appointment Schedule</h6>
          </div>
          <div className="card-body p-0">
            {loading ? (
              <div className="p-4 text-center"><div className="spinner-border text-primary"></div></div>
            ) : todayAppts.length === 0 ? (
              <div className="p-4 text-center">
                <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>📭</div>
                <p style={{ color: 'var(--gray-500)' }}>No appointments today</p>
              </div>
            ) : (
              <div style={{ overflowX: 'auto' }}>
                <table className="table table-medibook mb-0">
                  <thead>
                    <tr><th>Time</th><th>Patient</th><th>Doctor</th><th>Specialization</th><th>Type</th><th>Status</th><th>Arrival</th><th>Actions</th></tr>
                  </thead>
                  <tbody>
                    {todayAppts.map(appt => {
                      const arrival = arrivalColors[appt.arrivalStatus || 'not-arrived'];
                      return (
                        <tr key={appt._id}>
                          <td style={{ fontWeight: 700, color: 'var(--primary)', fontSize: '0.9rem' }}>
                            {appt.timeSlot?.startTime}
                          </td>
                          <td>
                            <div style={{ fontWeight: 700, fontSize: '0.88rem' }}>{appt.patient?.name}</div>
                            <div style={{ fontSize: '0.75rem', color: 'var(--gray-400)' }}>{appt.patient?.phone}</div>
                          </td>
                          <td style={{ fontSize: '0.85rem', fontWeight: 600 }}>{appt.doctor?.user?.name}</td>
                          <td style={{ fontSize: '0.82rem' }}>{appt.doctor?.specialization?.name}</td>
                          <td style={{ fontSize: '0.82rem' }}>{appt.type}</td>
                          <td>
                            <span className={`badge ${appt.status === 'confirmed' ? 'badge-confirmed' : appt.status === 'pending' ? 'badge-pending' : 'badge-completed'}`} style={{ fontWeight: 700, fontSize: '0.7rem' }}>
                              {appt.status}
                            </span>
                          </td>
                          <td>
                            <span style={{ background: arrival.bg, color: arrival.color, padding: '3px 10px', borderRadius: 50, fontSize: '0.72rem', fontWeight: 700 }}>
                              {arrival.label}
                            </span>
                          </td>
                          <td>
                            <div className="d-flex gap-1 flex-wrap">
                              {appt.status === 'pending' && (
                                <button onClick={() => handleConfirm(appt._id)} className="btn btn-sm btn-success" style={{ borderRadius: 6, fontWeight: 700, fontSize: '0.72rem' }}>Confirm</button>
                              )}
                              {appt.arrivalStatus !== 'arrived' && appt.arrivalStatus !== 'in-consultation' && appt.arrivalStatus !== 'done' && (
                                <button onClick={() => handleArrival(appt._id, 'arrived')} className="btn btn-sm btn-outline-warning" style={{ borderRadius: 6, fontWeight: 700, fontSize: '0.72rem' }}>Arrived</button>
                              )}
                              {appt.arrivalStatus === 'arrived' && (
                                <button onClick={() => handleArrival(appt._id, 'in-consultation')} className="btn btn-sm btn-outline-primary" style={{ borderRadius: 6, fontWeight: 700, fontSize: '0.72rem' }}>In Consult</button>
                              )}
                              {appt.arrivalStatus === 'in-consultation' && (
                                <button onClick={() => handleArrival(appt._id, 'done')} className="btn btn-sm btn-outline-success" style={{ borderRadius: 6, fontWeight: 700, fontSize: '0.72rem' }}>Done</button>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReceptionistDashboard;
