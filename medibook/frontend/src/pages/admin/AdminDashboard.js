import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Line, Bar, Doughnut, Pie } from 'react-chartjs-2';
import {
  Chart as ChartJS, CategoryScale, LinearScale, PointElement,
  LineElement, BarElement, ArcElement, Title, Tooltip, Legend, Filler
} from 'chart.js';
import { adminAPI } from '../../utils/api';
import Sidebar from '../../components/layout/Sidebar';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, ArcElement, Title, Tooltip, Legend, Filler);

const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const AdminDashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminAPI.getDashboard().then(res => setData(res.data)).finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="dashboard-layout">
      <Sidebar />
      <div className="dashboard-content page-loader">
        <div className="spinner-border text-primary" style={{ width: '3rem', height: '3rem' }}></div>
        <p style={{ color: 'var(--gray-500)' }}>Loading admin dashboard...</p>
      </div>
    </div>
  );

  const stats = data?.stats || {};
  const monthlyData = data?.monthlyData || [];
  const specData = data?.specializationData || [];
  const recentAppts = data?.recentAppointments || [];
  const pendingDoctors = data?.recentDoctors || [];

  const monthLabels = monthlyData.map(d => MONTH_NAMES[(d._id.month || 1) - 1] + ' ' + d._id.year);

  const lineData = {
    labels: monthLabels,
    datasets: [
      {
        label: 'Appointments',
        data: monthlyData.map(d => d.count),
        borderColor: '#0EA5E9', backgroundColor: 'rgba(14,165,233,0.12)',
        fill: true, tension: 0.4, pointBackgroundColor: '#0EA5E9', pointRadius: 5
      }
    ]
  };

  const revenueData = {
    labels: monthLabels,
    datasets: [{
      label: 'Revenue (₹)',
      data: monthlyData.map(d => d.revenue),
      backgroundColor: 'rgba(16,185,129,0.8)',
      borderRadius: 6,
    }]
  };

  const specChartData = {
    labels: specData.map(s => s._id),
    datasets: [{
      data: specData.map(s => s.count),
      backgroundColor: ['#0EA5E9','#10B981','#F59E0B','#EF4444','#8B5CF6','#EC4899','#06B6D4','#F97316'],
      borderWidth: 0,
    }]
  };

  const apptStatusData = {
    labels: ['Completed', 'Pending', 'Cancelled'],
    datasets: [{
      data: [stats.completedAppts || 0, stats.pendingAppts || 0, stats.cancelledAppts || 0],
      backgroundColor: ['#10B981', '#F59E0B', '#EF4444'],
      borderWidth: 0,
    }]
  };

  const chartOptions = { responsive: true, plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true } } };
  const doughnutOptions = { responsive: true, cutout: '65%', plugins: { legend: { position: 'bottom', labels: { padding: 12, font: { size: 11, weight: '600' } } } } };

  const statCards = [
    { label: 'Total Doctors', value: stats.totalDoctors || 0, sub: `${stats.approvedDoctors || 0} approved · ${stats.pendingDoctors || 0} pending`, icon: '🩺', color: '#0EA5E9', link: '/admin/doctors' },
    { label: 'Total Patients', value: stats.totalPatients || 0, sub: 'Registered patients', icon: '👥', color: '#10B981', link: '/admin/patients' },
    { label: 'Total Appointments', value: stats.totalAppointments || 0, sub: `${stats.completedAppts || 0} completed`, icon: '📅', color: '#8B5CF6', link: '/admin/appointments' },
    { label: 'Total Revenue', value: `₹${(stats.totalRevenue || 0).toLocaleString()}`, sub: 'From completed consultations', icon: '💰', color: '#F59E0B', link: '/admin/appointments' },
  ];

  return (
    <div className="dashboard-layout">
      <Sidebar />
      <div className="dashboard-content">
        <div className="mb-4">
          <h3 style={{ fontWeight: 700, margin: 0 }}>Admin Dashboard 👑</h3>
          <p style={{ color: 'var(--gray-500)', margin: 0 }}>Complete overview of MediBook platform</p>
        </div>

        {/* Stat Cards */}
        <div className="row g-3 mb-4">
          {statCards.map(s => (
            <div key={s.label} className="col-6 col-lg-3">
              <Link to={s.link} style={{ textDecoration: 'none' }}>
                <div className="card p-3 h-100" style={{ borderTop: `4px solid ${s.color}`, transition: 'all 0.2s' }}
                  onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-4px)'}
                  onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}>
                  <div style={{ fontSize: '2rem', marginBottom: 6 }}>{s.icon}</div>
                  <div style={{ fontSize: '1.8rem', fontWeight: 800, color: s.color }}>{s.value}</div>
                  <div style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--dark)' }}>{s.label}</div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--gray-500)', marginTop: 2 }}>{s.sub}</div>
                </div>
              </Link>
            </div>
          ))}
        </div>

        {/* Charts Row 1 */}
        <div className="row g-4 mb-4">
          <div className="col-lg-8">
            <div className="analytics-card">
              <h6>📈 Monthly Appointments Trend</h6>
              {monthlyData.length > 0
                ? <Line data={lineData} options={chartOptions} />
                : <div style={{ color: 'var(--gray-400)', textAlign: 'center', padding: '3rem 0' }}>No data yet</div>}
            </div>
          </div>
          <div className="col-lg-4">
            <div className="analytics-card">
              <h6>📊 Appointment Status</h6>
              <Doughnut data={apptStatusData} options={doughnutOptions} />
              <div className="mt-3 d-flex justify-content-around text-center">
                {[['Completed', stats.completedAppts || 0, '#10B981'], ['Pending', stats.pendingAppts || 0, '#F59E0B'], ['Cancelled', stats.cancelledAppts || 0, '#EF4444']].map(([l, v, c]) => (
                  <div key={l}>
                    <div style={{ fontWeight: 800, fontSize: '1.1rem', color: c }}>{v}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--gray-500)', fontWeight: 600 }}>{l}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Charts Row 2 */}
        <div className="row g-4 mb-4">
          <div className="col-lg-5">
            <div className="analytics-card">
              <h6>🏷️ Appointments by Specialization</h6>
              {specData.length > 0
                ? <Doughnut data={specChartData} options={doughnutOptions} />
                : <div style={{ color: 'var(--gray-400)', textAlign: 'center', padding: '3rem 0' }}>No data yet</div>}
            </div>
          </div>
          <div className="col-lg-7">
            <div className="analytics-card">
              <h6>💰 Monthly Revenue (₹)</h6>
              {monthlyData.length > 0
                ? <Bar data={revenueData} options={chartOptions} />
                : <div style={{ color: 'var(--gray-400)', textAlign: 'center', padding: '3rem 0' }}>No data yet</div>}
            </div>
          </div>
        </div>

        {/* Tables */}
        <div className="row g-4">
          {/* Pending Doctor Approvals */}
          <div className="col-lg-5">
            <div className="card">
              <div className="card-header d-flex justify-content-between align-items-center">
                <h6 style={{ margin: 0, fontWeight: 700 }}>⏳ Pending Doctor Approvals</h6>
                <Link to="/admin/doctors?status=pending" style={{ color: 'var(--primary)', fontWeight: 700, fontSize: '0.85rem', textDecoration: 'none' }}>View All →</Link>
              </div>
              <div className="card-body p-0">
                {pendingDoctors.length === 0 ? (
                  <div className="p-4 text-center" style={{ color: 'var(--gray-500)', fontSize: '0.9rem' }}>No pending approvals 🎉</div>
                ) : (
                  pendingDoctors.map(doc => (
                    <div key={doc._id} className="d-flex align-items-center gap-3 p-3" style={{ borderBottom: '1px solid var(--gray-100)' }}>
                      <div style={{ width: 40, height: 40, borderRadius: '50%', background: '#fef3c7', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, color: '#92400e', flexShrink: 0 }}>
                        {doc.user?.name?.charAt(0)}
                      </div>
                      <div className="flex-grow-1">
                        <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>{doc.user?.name}</div>
                        <div style={{ color: 'var(--gray-500)', fontSize: '0.8rem' }}>{doc.specialization?.icon} {doc.specialization?.name}</div>
                      </div>
                      <Link to="/admin/doctors" className="btn btn-sm btn-warning" style={{ borderRadius: 8, fontWeight: 700, fontSize: '0.75rem' }}>Review</Link>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Recent Appointments */}
          <div className="col-lg-7">
            <div className="card">
              <div className="card-header d-flex justify-content-between align-items-center">
                <h6 style={{ margin: 0, fontWeight: 700 }}>📋 Recent Appointments</h6>
                <Link to="/admin/appointments" style={{ color: 'var(--primary)', fontWeight: 700, fontSize: '0.85rem', textDecoration: 'none' }}>View All →</Link>
              </div>
              <div style={{ overflowX: 'auto' }}>
                <table className="table table-medibook mb-0">
                  <thead>
                    <tr>
                      <th>Patient</th>
                      <th>Doctor</th>
                      <th>Date</th>
                      <th>Status</th>
                      <th>Fee</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentAppts.slice(0, 8).map(appt => {
                      const statusMap = { pending: 'badge-pending', confirmed: 'badge-confirmed', completed: 'badge-completed', cancelled: 'badge-cancelled' };
                      return (
                        <tr key={appt._id}>
                          <td style={{ fontWeight: 600, fontSize: '0.85rem' }}>{appt.patient?.name}</td>
                          <td style={{ fontSize: '0.85rem' }}>{appt.doctor?.user?.name}</td>
                          <td style={{ fontSize: '0.82rem', color: 'var(--gray-500)' }}>
                            {new Date(appt.appointmentDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                          </td>
                          <td>
                            <span className={`badge ${statusMap[appt.status] || 'bg-secondary'}`} style={{ fontWeight: 700, fontSize: '0.7rem' }}>
                              {appt.status}
                            </span>
                          </td>
                          <td style={{ fontWeight: 700, color: 'var(--primary)', fontSize: '0.85rem' }}>₹{appt.consultationFee}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
