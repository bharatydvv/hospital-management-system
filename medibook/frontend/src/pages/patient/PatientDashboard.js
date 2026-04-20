import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { appointmentAPI } from '../../utils/api';
import { useAuth } from '../../context/AuthContext';
import Sidebar from '../../components/layout/Sidebar';

const statusBadge = (status) => {
  const map = { pending: ['badge-pending', '⏳'], confirmed: ['badge-confirmed', '✅'], completed: ['badge-completed', '🏥'], cancelled: ['badge-cancelled', '❌'], rejected: ['badge-rejected', '🚫'] };
  const [cls, icon] = map[status] || ['bg-secondary', '●'];
  return <span className={`badge ${cls}`} style={{ fontWeight: 700, fontSize: '0.75rem' }}>{icon} {status}</span>;
};

const PatientDashboard = () => {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    appointmentAPI.getPatientAppointments({ limit: 5 }).then(res => setAppointments(res.data.appointments || [])).finally(() => setLoading(false));
  }, []);

  const upcoming = appointments.filter(a => ['pending', 'confirmed'].includes(a.status));
  const completed = appointments.filter(a => a.status === 'completed').length;

  return (
    <div className="dashboard-layout">
      <Sidebar />
      <div className="dashboard-content">
        <div className="mb-4">
          <h3 style={{ fontWeight: 700 }}>Good {new Date().getHours() < 12 ? 'Morning' : 'Afternoon'}, {user?.name?.split(' ')[0]}! 👋</h3>
          <p style={{ color: 'var(--gray-500)', margin: 0 }}>Here's an overview of your health appointments</p>
        </div>

        {/* Stats */}
        <div className="row g-3 mb-4">
          {[
            { label: 'Upcoming', value: upcoming.length, icon: '📅', color: 'var(--primary)' },
            { label: 'Completed', value: completed, icon: '✅', color: 'var(--secondary)' },
            { label: 'Total', value: appointments.length, icon: '📋', color: '#F59E0B' },
          ].map(s => (
            <div key={s.label} className="col-md-4">
              <div className="stat-card" style={{ borderTopColor: s.color }}>
                <div style={{ fontSize: '2rem', marginBottom: 8 }}>{s.icon}</div>
                <div className="stat-number" style={{ color: s.color }}>{s.value}</div>
                <div className="stat-label">{s.label} Appointments</div>
              </div>
            </div>
          ))}
        </div>

        {/* Quick Actions */}
        <div className="row g-3 mb-4">
          <div className="col-12">
            <div className="card p-3">
              <h6 style={{ fontWeight: 700, marginBottom: '1rem' }}>Quick Actions</h6>
              <div className="d-flex flex-wrap gap-2">
                <Link to="/doctors" className="btn btn-primary" style={{ borderRadius: 10, fontWeight: 700 }}>🔍 Find a Doctor</Link>
                <Link to="/patient/appointments" className="btn btn-outline-primary" style={{ borderRadius: 10, fontWeight: 700 }}>📅 View All Appointments</Link>
                <Link to="/patient/profile" className="btn btn-outline-secondary" style={{ borderRadius: 10, fontWeight: 700 }}>👤 Edit Profile</Link>
              </div>
            </div>
          </div>
        </div>

        {/* Recent Appointments */}
        <div className="card">
          <div className="card-header d-flex justify-content-between align-items-center">
            <h6 style={{ margin: 0, fontWeight: 700 }}>Recent Appointments</h6>
            <Link to="/patient/appointments" style={{ color: 'var(--primary)', fontWeight: 700, fontSize: '0.9rem', textDecoration: 'none' }}>View All →</Link>
          </div>
          <div className="card-body p-0">
            {loading ? (
              <div className="p-4 text-center"><div className="spinner-border text-primary"></div></div>
            ) : appointments.length === 0 ? (
              <div className="p-4 text-center">
                <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>📅</div>
                <h6 style={{ fontWeight: 700 }}>No appointments yet</h6>
                <p style={{ color: 'var(--gray-500)', marginBottom: '1rem' }}>Book your first appointment with a specialist</p>
                <Link to="/doctors" className="btn btn-primary" style={{ borderRadius: '50px', fontWeight: 700 }}>Find Doctors</Link>
              </div>
            ) : (
              <div className="p-3">
                {appointments.map(appt => {
                  const docUser = appt.doctor?.user || {};
                  const spec = appt.doctor?.specialization || {};
                  return (
                    <div key={appt._id} className={`appt-card status-${appt.status}`}>
                      <div className="d-flex align-items-center gap-3">
                        <div style={{ width: 50, height: 50, borderRadius: 12, background: 'var(--primary-light)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '1.2rem', color: 'var(--primary)', flexShrink: 0 }}>
                          {docUser.name?.charAt(4) || 'D'}
                        </div>
                        <div className="flex-grow-1">
                          <div style={{ fontWeight: 700 }}>{docUser.name}</div>
                          <div style={{ color: 'var(--gray-500)', fontSize: '0.85rem' }}>{spec.icon} {spec.name}</div>
                          <div style={{ color: 'var(--primary)', fontSize: '0.85rem', fontWeight: 600 }}>
                            📅 {new Date(appt.appointmentDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })} · 🕐 {appt.timeSlot?.startTime}
                          </div>
                        </div>
                        <div className="text-end">
                          {statusBadge(appt.status)}
                          <div style={{ fontWeight: 700, color: 'var(--primary)', fontSize: '0.9rem', marginTop: 4 }}>₹{appt.consultationFee}</div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default PatientDashboard;
