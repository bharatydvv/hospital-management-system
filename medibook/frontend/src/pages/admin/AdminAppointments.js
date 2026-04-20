import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import { appointmentAPI } from '../../utils/api';
import Sidebar from '../../components/layout/Sidebar';

const statusBadge = (status) => {
  const map = { pending: 'badge-pending', confirmed: 'badge-confirmed', completed: 'badge-completed', cancelled: 'badge-cancelled', rejected: 'badge-rejected' };
  return <span className={`badge ${map[status] || 'bg-secondary'}`} style={{ fontWeight: 700, fontSize: '0.7rem' }}>{status}</span>;
};

const AdminAppointments = () => {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [dateFilter, setDateFilter] = useState('');
  const [total, setTotal] = useState(0);

  useEffect(() => {
    setLoading(true);
    const params = {};
    if (filter !== 'all') params.status = filter;
    if (dateFilter) params.date = dateFilter;
    appointmentAPI.getAllAppointments(params)
      .then(res => { setAppointments(res.data.appointments || []); setTotal(res.data.total || 0); })
      .finally(() => setLoading(false));
  }, [filter, dateFilter]);

  const handleCancel = async (id) => {
    if (!window.confirm('Cancel this appointment?')) return;
    try {
      await appointmentAPI.cancel(id, { reason: 'Cancelled by admin' });
      setAppointments(prev => prev.map(a => a._id === id ? { ...a, status: 'cancelled' } : a));
      toast.success('Appointment cancelled');
    } catch { toast.error('Failed'); }
  };

  return (
    <div className="dashboard-layout">
      <Sidebar />
      <div className="dashboard-content">
        <div className="d-flex justify-content-between align-items-center mb-4">
          <div>
            <h3 style={{ fontWeight: 700, margin: 0 }}>All Appointments 📅</h3>
            <p style={{ color: 'var(--gray-500)', margin: 0 }}>{total} total appointments</p>
          </div>
        </div>

        <div className="card p-3 mb-4">
          <div className="d-flex flex-wrap gap-3 align-items-center">
            <div className="d-flex gap-2 flex-wrap">
              {['all', 'pending', 'confirmed', 'completed', 'cancelled'].map(f => (
                <button key={f} onClick={() => setFilter(f)}
                  className={`btn btn-sm ${filter === f ? 'btn-primary' : 'btn-outline-secondary'}`}
                  style={{ borderRadius: '50px', fontWeight: 700, textTransform: 'capitalize' }}>{f}</button>
              ))}
            </div>
            <div className="ms-auto">
              <input type="date" className="form-control form-control-sm" value={dateFilter}
                onChange={e => setDateFilter(e.target.value)} style={{ width: 180 }} />
            </div>
            {dateFilter && <button onClick={() => setDateFilter('')} className="btn btn-sm btn-outline-secondary" style={{ borderRadius: 8 }}>Clear</button>}
          </div>
        </div>

        {loading ? (
          <div className="page-loader"><div className="spinner-border text-primary"></div></div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table className="table table-medibook">
              <thead>
                <tr><th>Patient</th><th>Doctor</th><th>Specialization</th><th>Date & Time</th><th>Type</th><th>Fee</th><th>Status</th><th>Action</th></tr>
              </thead>
              <tbody>
                {appointments.length === 0 ? (
                  <tr><td colSpan={8} className="text-center py-4" style={{ color: 'var(--gray-400)' }}>No appointments found</td></tr>
                ) : appointments.map(a => (
                  <tr key={a._id}>
                    <td>
                      <div style={{ fontWeight: 600, fontSize: '0.88rem' }}>{a.patient?.name}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--gray-400)' }}>{a.patient?.phone}</div>
                    </td>
                    <td style={{ fontWeight: 600, fontSize: '0.85rem' }}>{a.doctor?.user?.name}</td>
                    <td style={{ fontSize: '0.82rem' }}>{a.doctor?.specialization?.name}</td>
                    <td>
                      <div style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--primary)' }}>
                        {new Date(a.appointmentDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                      </div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--gray-500)' }}>🕐 {a.timeSlot?.startTime}</div>
                    </td>
                    <td style={{ fontSize: '0.82rem' }}>{a.type}</td>
                    <td style={{ fontWeight: 700, color: 'var(--primary)', fontSize: '0.85rem' }}>₹{a.consultationFee}</td>
                    <td>{statusBadge(a.status)}</td>
                    <td>
                      {['pending', 'confirmed'].includes(a.status) && (
                        <button onClick={() => handleCancel(a._id)} className="btn btn-sm btn-outline-danger" style={{ borderRadius: 8, fontWeight: 700, fontSize: '0.75rem' }}>Cancel</button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminAppointments;
