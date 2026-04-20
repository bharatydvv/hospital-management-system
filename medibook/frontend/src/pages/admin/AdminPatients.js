// AdminPatients.js
import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import { adminAPI } from '../../utils/api';
import Sidebar from '../../components/layout/Sidebar';

export const AdminPatients = () => {
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    adminAPI.getPatients().then(res => setPatients(res.data.patients || [])).finally(() => setLoading(false));
  }, []);

  const handleToggle = async (userId) => {
    try {
      const res = await adminAPI.toggleUser(userId);
      setPatients(prev => prev.map(p => p.user?._id === userId ? { ...p, user: { ...p.user, isActive: res.data.isActive } } : p));
      toast.success('User status updated');
    } catch { toast.error('Action failed'); }
  };

  const filtered = patients.filter(p =>
    p.user?.name?.toLowerCase().includes(search.toLowerCase()) ||
    p.user?.email?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="dashboard-layout">
      <Sidebar />
      <div className="dashboard-content">
        <div className="d-flex justify-content-between align-items-center mb-4">
          <div>
            <h3 style={{ fontWeight: 700, margin: 0 }}>Manage Patients 👥</h3>
            <p style={{ color: 'var(--gray-500)', margin: 0 }}>{patients.length} registered patients</p>
          </div>
          <input type="text" className="form-control form-control-sm" placeholder="🔍 Search patients..."
            value={search} onChange={e => setSearch(e.target.value)} style={{ maxWidth: 250 }} />
        </div>

        {loading ? (
          <div className="page-loader"><div className="spinner-border text-primary"></div></div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table className="table table-medibook">
              <thead>
                <tr><th>Patient</th><th>Phone</th><th>Blood Group</th><th>Appointments</th><th>Joined</th><th>Status</th><th>Action</th></tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr><td colSpan={7} className="text-center py-4" style={{ color: 'var(--gray-400)' }}>No patients found</td></tr>
                ) : filtered.map(p => (
                  <tr key={p._id}>
                    <td>
                      <div className="d-flex align-items-center gap-2">
                        <div style={{ width: 36, height: 36, borderRadius: '50%', background: 'var(--primary-light)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, color: 'var(--primary)', fontSize: '0.9rem' }}>
                          {p.user?.name?.charAt(0)}
                        </div>
                        <div>
                          <div style={{ fontWeight: 700, fontSize: '0.88rem' }}>{p.user?.name}</div>
                          <div style={{ fontSize: '0.75rem', color: 'var(--gray-400)' }}>{p.user?.email}</div>
                        </div>
                      </div>
                    </td>
                    <td style={{ fontSize: '0.85rem' }}>{p.user?.phone || '—'}</td>
                    <td style={{ fontSize: '0.85rem' }}>{p.bloodGroup || '—'}</td>
                    <td style={{ fontWeight: 700, color: 'var(--primary)', fontSize: '0.85rem' }}>{p.totalAppointments || 0}</td>
                    <td style={{ fontSize: '0.78rem', color: 'var(--gray-400)' }}>
                      {new Date(p.user?.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </td>
                    <td>
                      <span className={`badge ${p.user?.isActive ? 'badge-confirmed' : 'badge-cancelled'}`} style={{ fontWeight: 700, fontSize: '0.72rem' }}>
                        {p.user?.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td>
                      <button onClick={() => handleToggle(p.user?._id)}
                        className={`btn btn-sm ${p.user?.isActive ? 'btn-outline-danger' : 'btn-outline-success'}`}
                        style={{ borderRadius: 8, fontWeight: 700, fontSize: '0.75rem' }}>
                        {p.user?.isActive ? 'Deactivate' : 'Activate'}
                      </button>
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

export default AdminPatients;
