import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Line, Bar } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, BarElement, ArcElement, Title, Tooltip, Legend, Filler } from 'chart.js';
import { doctorAPI, appointmentAPI } from '../../utils/api';
import { useAuth } from '../../context/AuthContext';
import Sidebar from '../../components/layout/Sidebar';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, ArcElement, Title, Tooltip, Legend, Filler);

const statusBadge = (status) => {
  const map = { pending: ['badge-pending', '⏳'], confirmed: ['badge-confirmed', '✅'], completed: ['badge-completed', '🏥'], cancelled: ['badge-cancelled', '❌'] };
  const [cls, icon] = map[status] || ['bg-secondary', '●'];
  return <span className={`badge ${cls}`} style={{ fontWeight: 700, fontSize: '0.7rem' }}>{icon} {status}</span>;
};

const DoctorDashboard = () => {
  const { user, profile } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    doctorAPI.getDashboard().then(res => setData(res.data)).finally(() => setLoading(false));
  }, []);

  const handleStatusUpdate = async (apptId, status) => {
    try {
      await appointmentAPI.updateStatus(apptId, { status });
      setData(prev => ({
        ...prev,
        todayAppts: prev.todayAppts.map(a => a._id === apptId ? { ...a, status } : a)
      }));
    } catch {}
  };

  if (loading) return (
    <div className="dashboard-layout">
      <Sidebar />
      <div className="dashboard-content page-loader">
        <div className="spinner-border text-primary" style={{ width: '3rem', height: '3rem' }}></div>
        <p style={{ color: 'var(--gray-500)' }}>Loading dashboard...</p>
      </div>
    </div>
  );

  if (profile?.status === 'pending') return (
    <div className="dashboard-layout">
      <Sidebar />
      <div className="dashboard-content d-flex align-items-center justify-content-center">
        <div className="card p-5 text-center" style={{ maxWidth: 500 }}>
          <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>⏳</div>
          <h4 style={{ fontWeight: 700 }}>Registration Under Review</h4>
          <p style={{ color: 'var(--gray-500)' }}>Your doctor registration is pending admin approval. You'll be notified via email once approved (24–48 hours).</p>
          <div style={{ background: '#fef3c7', borderRadius: 10, padding: '1rem', marginTop: '1rem' }}>
            <small style={{ color: '#92400e', fontWeight: 600 }}>Status: <strong>Pending Approval</strong></small>
          </div>
        </div>
      </div>
    </div>
  );

  const stats = data?.stats || {};
  const monthlyData = data?.monthlyStats || [];

  const labels = monthlyData.slice(-14).map(d =>
    new Date(d._id).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' })
  );

  const lineChartData = {
    labels,
    datasets: [{
      label: 'Appointments',
      data: monthlyData.slice(-14).map(d => d.count),
      borderColor: '#0EA5E9',
      backgroundColor: 'rgba(14,165,233,0.1)',
      fill: true, tension: 0.4,
      pointBackgroundColor: '#0EA5E9', pointRadius: 4
    }]
  };

  const earningsChartData = {
    labels,
    datasets: [{
      label: 'Earnings (₹)',
      data: monthlyData.slice(-14).map(d => d.earnings),
      backgroundColor: 'rgba(16,185,129,0.8)',
      borderRadius: 6,
    }]
  };

  const chartOptions = {
    responsive: true,
    plugins: { legend: { display: false } },
    scales: { y: { beginAtZero: true } }
  };

  return (
    <div className="dashboard-layout">
      <Sidebar />
      <div className="dashboard-content">
        <div className="mb-4">
          <h3 style={{ fontWeight: 700 }}>Doctor Dashboard 🩺</h3>
          <p style={{ color: 'var(--gray-500)', margin: 0 }}>Welcome back, {user?.name?.split(' ')[0]}! Here's your practice overview.</p>
        </div>

        {/* Stats */}
        <div className="row g-3 mb-4">
          {[
            { label: "Today's Appointments", value: stats.todayAppointments ?? 0, icon: '📅', color: 'var(--primary)' },
            { label: 'Pending Requests', value: stats.pendingAppointments ?? 0, icon: '⏳', color: '#F59E0B' },
            { label: 'Completed', value: stats.completedAppointments ?? 0, icon: '✅', color: 'var(--secondary)' },
            { label: 'Total Earnings', value: `₹${(stats.totalEarnings || 0).toLocaleString()}`, icon: '💰', color: '#8B5CF6' },
            { label: 'Rating', value: `${stats.rating || 0} ⭐`, icon: '⭐', color: '#F59E0B' },
            { label: 'Total Reviews', value: stats.totalReviews ?? 0, icon: '💬', color: '#0EA5E9' },
          ].map(s => (
            <div key={s.label} className="col-6 col-lg-4">
              <div className="stat-card" style={{ borderTopColor: s.color }}>
                <div style={{ fontSize: '1.8rem', marginBottom: 6 }}>{s.icon}</div>
                <div className="stat-number" style={{ color: s.color, fontSize: '1.6rem' }}>{s.value}</div>
                <div className="stat-label">{s.label}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Charts */}
        {monthlyData.length > 0 && (
          <div className="row g-4 mb-4">
            <div className="col-lg-8">
              <div className="analytics-card">
                <h6>📈 Appointments – Last 14 Days</h6>
                <Line data={lineChartData} options={chartOptions} />
              </div>
            </div>
            <div className="col-lg-4">
              <div className="analytics-card">
                <h6>💰 Daily Earnings (₹)</h6>
                <Bar data={earningsChartData} options={chartOptions} />
              </div>
            </div>
          </div>
        )}

        {/* Quick Actions */}
        <div className="card p-3 mb-4">
          <h6 style={{ fontWeight: 700, marginBottom: '1rem' }}>Quick Actions</h6>
          <div className="d-flex flex-wrap gap-2">
            <Link to="/doctor/appointments" className="btn btn-primary" style={{ borderRadius: 10, fontWeight: 700 }}>📋 Manage Appointments</Link>
            <Link to="/doctor/schedule" className="btn btn-outline-primary" style={{ borderRadius: 10, fontWeight: 700 }}>🕐 Manage Schedule</Link>
            <Link to="/doctor/profile" className="btn btn-outline-secondary" style={{ borderRadius: 10, fontWeight: 700 }}>👤 Edit Profile</Link>
          </div>
        </div>

        {/* Today's Appointments */}
        <div className="card">
          <div className="card-header d-flex justify-content-between align-items-center">
            <h6 style={{ margin: 0, fontWeight: 700 }}>Today's Schedule</h6>
            <Link to="/doctor/appointments" style={{ color: 'var(--primary)', fontWeight: 700, fontSize: '0.9rem', textDecoration: 'none' }}>View All →</Link>
          </div>
          <div className="card-body p-0">
            {(!data?.todayAppts || data.todayAppts.length === 0) ? (
              <div className="p-4 text-center">
                <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>📭</div>
                <p style={{ color: 'var(--gray-500)' }}>No appointments scheduled for today</p>
              </div>
            ) : (
              <div className="p-3">
                {data.todayAppts.map(appt => (
                  <div key={appt._id} className={`appt-card status-${appt.status}`}>
                    <div className="d-flex align-items-center gap-3">
                      <div style={{ width: 46, height: 46, borderRadius: 12, background: 'var(--primary-light)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, color: 'var(--primary)', fontSize: '1.1rem', flexShrink: 0 }}>
                        {appt.patient?.name?.charAt(0) || 'P'}
                      </div>
                      <div className="flex-grow-1">
                        <div style={{ fontWeight: 700 }}>{appt.patient?.name}</div>
                        <div style={{ color: 'var(--gray-500)', fontSize: '0.85rem' }}>🕐 {appt.timeSlot?.startTime} – {appt.timeSlot?.endTime}</div>
                        {appt.symptoms && <div style={{ color: 'var(--gray-400)', fontSize: '0.8rem' }}>Symptoms: {appt.symptoms}</div>}
                      </div>
                      <div className="d-flex flex-column align-items-end gap-2">
                        {statusBadge(appt.status)}
                        {appt.status === 'pending' && (
                          <div className="d-flex gap-1">
                            <button onClick={() => handleStatusUpdate(appt._id, 'confirmed')} className="btn btn-sm btn-success" style={{ borderRadius: 6, fontWeight: 700, fontSize: '0.75rem' }}>✓ Accept</button>
                            <button onClick={() => handleStatusUpdate(appt._id, 'rejected')} className="btn btn-sm btn-outline-danger" style={{ borderRadius: 6, fontWeight: 700, fontSize: '0.75rem' }}>✕</button>
                          </div>
                        )}
                        {appt.status === 'confirmed' && (
                          <button onClick={() => handleStatusUpdate(appt._id, 'completed')} className="btn btn-sm btn-primary" style={{ borderRadius: 6, fontWeight: 700, fontSize: '0.75rem' }}>Mark Done</button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DoctorDashboard;
