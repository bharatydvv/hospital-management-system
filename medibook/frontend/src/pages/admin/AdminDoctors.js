import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import { adminAPI } from '../../utils/api';
import Sidebar from '../../components/layout/Sidebar';

const AdminDoctors = () => {
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');

  const fetchDoctors = (status) => {
    setLoading(true);
    const params = status !== 'all' ? { status } : {};
    adminAPI.getDoctors(params).then(res => setDoctors(res.data.doctors || [])).finally(() => setLoading(false));
  };

  useEffect(() => { fetchDoctors(filter); }, [filter]);

  const handleApprove = async (id, status) => {
    try {
      await adminAPI.approveDoctor(id, { status });
      setDoctors(prev => prev.map(d => d._id === id ? { ...d, status, isApproved: status === 'approved' } : d));
      toast.success(`Doctor ${status} successfully!`);
    } catch { toast.error('Action failed'); }
  };

  const filtered = doctors.filter(d =>
    d.user?.name?.toLowerCase().includes(search.toLowerCase()) ||
    d.specialization?.name?.toLowerCase().includes(search.toLowerCase())
  );

  const statusBadge = (status) => {
    const map = { approved: 'badge-confirmed', pending: 'badge-pending', rejected: 'badge-rejected', suspended: 'badge-cancelled' };
    return <span className={`badge ${map[status] || 'bg-secondary'}`} style={{ fontWeight: 700, fontSize: '0.72rem' }}>{status}</span>;
  };

  return (
    <div className="dashboard-layout">
      <Sidebar />
      <div className="dashboard-content">
        <div className="d-flex justify-content-between align-items-center mb-4">
          <div>
            <h3 style={{ fontWeight: 700, margin: 0 }}>Manage Doctors 🩺</h3>
            <p style={{ color: 'var(--gray-500)', margin: 0 }}>Approve registrations and manage doctor accounts</p>
          </div>
        </div>

        {/* Controls */}
        <div className="card p-3 mb-4">
          <div className="d-flex flex-wrap gap-3 align-items-center">
            <div className="d-flex gap-2 flex-wrap">
              {['all', 'pending', 'approved', 'rejected'].map(f => (
                <button key={f} onClick={() => setFilter(f)}
                  className={`btn btn-sm ${filter === f ? 'btn-primary' : 'btn-outline-secondary'}`}
                  style={{ borderRadius: '50px', fontWeight: 700, textTransform: 'capitalize' }}>{f}</button>
              ))}
            </div>
            <input type="text" className="form-control form-control-sm ms-auto" placeholder="🔍 Search by name or specialization..."
              value={search} onChange={e => setSearch(e.target.value)} style={{ maxWidth: 280 }} />
          </div>
        </div>

        {loading ? (
          <div className="page-loader"><div className="spinner-border text-primary"></div></div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table className="table table-medibook">
              <thead>
                <tr>
                  <th>Doctor</th>
                  <th>Specialization</th>
                  <th>Experience</th>
                  <th>Fee</th>
                  <th>City</th>
                  <th>Rating</th>
                  <th>Status</th>
                  <th>Joined</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr><td colSpan={9} className="text-center py-4" style={{ color: 'var(--gray-400)' }}>No doctors found</td></tr>
                ) : filtered.map(doc => (
                  <tr key={doc._id}>
                    <td>
                      <div className="d-flex align-items-center gap-2">
                        <div style={{ width: 36, height: 36, borderRadius: '50%', background: 'var(--primary-light)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, color: 'var(--primary)', fontSize: '0.9rem', flexShrink: 0 }}>
                          {doc.user?.name?.charAt(0)}
                        </div>
                        <div>
                          <div style={{ fontWeight: 700, fontSize: '0.88rem' }}>{doc.user?.name}</div>
                          <div style={{ fontSize: '0.75rem', color: 'var(--gray-400)' }}>{doc.user?.email}</div>
                        </div>
                      </div>
                    </td>
                    <td style={{ fontSize: '0.85rem' }}>{doc.specialization?.icon} {doc.specialization?.name}</td>
                    <td style={{ fontSize: '0.85rem' }}>{doc.experience} yrs</td>
                    <td style={{ fontWeight: 700, color: 'var(--primary)', fontSize: '0.85rem' }}>₹{doc.consultationFee}</td>
                    <td style={{ fontSize: '0.85rem' }}>{doc.location?.city || '—'}</td>
                    <td style={{ fontSize: '0.85rem' }}>⭐ {doc.rating}</td>
                    <td>{statusBadge(doc.status)}</td>
                    <td style={{ fontSize: '0.78rem', color: 'var(--gray-400)' }}>
                      {new Date(doc.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </td>
                    <td>
                      <div className="d-flex gap-1">
                        {doc.status === 'pending' && (
                          <>
                            <button onClick={() => handleApprove(doc._id, 'approved')} className="btn btn-sm btn-success" style={{ borderRadius: 6, fontWeight: 700, fontSize: '0.75rem' }}>✓ Approve</button>
                            <button onClick={() => handleApprove(doc._id, 'rejected')} className="btn btn-sm btn-outline-danger" style={{ borderRadius: 6, fontWeight: 700, fontSize: '0.75rem' }}>✕</button>
                          </>
                        )}
                        {doc.status === 'approved' && (
                          <button onClick={() => handleApprove(doc._id, 'suspended')} className="btn btn-sm btn-outline-warning" style={{ borderRadius: 6, fontWeight: 700, fontSize: '0.75rem' }}>Suspend</button>
                        )}
                        {(doc.status === 'rejected' || doc.status === 'suspended') && (
                          <button onClick={() => handleApprove(doc._id, 'approved')} className="btn btn-sm btn-outline-success" style={{ borderRadius: 6, fontWeight: 700, fontSize: '0.75rem' }}>Re-approve</button>
                        )}
                      </div>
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

export default AdminDoctors;
