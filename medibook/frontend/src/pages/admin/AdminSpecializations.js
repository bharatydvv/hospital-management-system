import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import { adminAPI } from '../../utils/api';
import Sidebar from '../../components/layout/Sidebar';

const defaultForm = { name: '', description: '', icon: '🩺' };
const ICONS = ['🩺','❤️','🧠','🦴','👶','💊','👁️','👂','🦷','🏃','🧬','🔬','💉','🩻','🩸'];

const AdminSpecializations = () => {
  const [specs, setSpecs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(defaultForm);
  const [saving, setSaving] = useState(false);

  const fetchSpecs = () => {
    setLoading(true);
    adminAPI.getSpecializations().then(res => setSpecs(res.data.specializations || [])).finally(() => setLoading(false));
  };

  useEffect(() => { fetchSpecs(); }, []);

  const openEdit = (spec) => {
    setEditing(spec._id);
    setForm({ name: spec.name, description: spec.description || '', icon: spec.icon || '🩺' });
    setShowForm(true);
  };

  const openNew = () => {
    setEditing(null);
    setForm(defaultForm);
    setShowForm(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editing) {
        const res = await adminAPI.updateSpecialization(editing, form);
        setSpecs(prev => prev.map(s => s._id === editing ? res.data.specialization : s));
        toast.success('Specialization updated!');
      } else {
        const res = await adminAPI.createSpecialization(form);
        setSpecs(prev => [...prev, res.data.specialization]);
        toast.success('Specialization created!');
      }
      setShowForm(false);
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this specialization?')) return;
    try {
      await adminAPI.deleteSpecialization(id);
      setSpecs(prev => prev.filter(s => s._id !== id));
      toast.success('Deleted');
    } catch { toast.error('Failed to delete'); }
  };

  return (
    <div className="dashboard-layout">
      <Sidebar />
      <div className="dashboard-content">
        <div className="d-flex justify-content-between align-items-center mb-4">
          <div>
            <h3 style={{ fontWeight: 700, margin: 0 }}>Specializations 🏷️</h3>
            <p style={{ color: 'var(--gray-500)', margin: 0 }}>Manage medical specializations and categories</p>
          </div>
          <button onClick={openNew} className="btn btn-primary" style={{ borderRadius: 10, fontWeight: 700 }}>+ Add New</button>
        </div>

        {/* Form */}
        {showForm && (
          <div className="card p-4 mb-4" style={{ border: '2px solid var(--primary-light)' }}>
            <h6 style={{ fontWeight: 700, marginBottom: '1.5rem' }}>{editing ? 'Edit Specialization' : 'Add New Specialization'}</h6>
            <form onSubmit={handleSave}>
              <div className="row g-3">
                <div className="col-md-6">
                  <label className="form-label">Name *</label>
                  <input type="text" className="form-control" value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} required placeholder="e.g. Cardiology" />
                </div>
                <div className="col-md-6">
                  <label className="form-label">Icon</label>
                  <div className="d-flex flex-wrap gap-2">
                    {ICONS.map(ic => (
                      <button key={ic} type="button" onClick={() => setForm(p => ({ ...p, icon: ic }))}
                        style={{ background: form.icon === ic ? 'var(--primary)' : 'var(--gray-100)', border: 'none', borderRadius: 8, padding: '6px 10px', fontSize: '1.2rem', cursor: 'pointer' }}>
                        {ic}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="col-12">
                  <label className="form-label">Description</label>
                  <textarea className="form-control" rows={2} value={form.description} onChange={e => setForm(p => ({ ...p, description: e.target.value }))} placeholder="Brief description..." />
                </div>
              </div>
              <div className="d-flex gap-3 mt-3">
                <button type="button" onClick={() => setShowForm(false)} className="btn btn-outline-secondary" style={{ borderRadius: 10 }}>Cancel</button>
                <button type="submit" className="btn btn-primary" style={{ borderRadius: 10, fontWeight: 700 }} disabled={saving}>
                  {saving ? 'Saving...' : editing ? 'Update' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        )}

        {loading ? (
          <div className="page-loader"><div className="spinner-border text-primary"></div></div>
        ) : (
          <div className="row g-3">
            {specs.map(spec => (
              <div key={spec._id} className="col-md-6 col-lg-4">
                <div className="card p-3 h-100">
                  <div className="d-flex align-items-center gap-3">
                    <div style={{ width: 52, height: 52, borderRadius: 12, background: 'var(--primary-light)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.6rem', flexShrink: 0 }}>
                      {spec.icon}
                    </div>
                    <div className="flex-grow-1">
                      <div style={{ fontWeight: 700 }}>{spec.name}</div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--gray-400)', marginTop: 2 }}>{spec.description || 'No description'}</div>
                      <span className={`badge mt-1 ${spec.isActive ? 'badge-confirmed' : 'badge-cancelled'}`} style={{ fontSize: '0.7rem', fontWeight: 700 }}>
                        {spec.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </div>
                    <div className="d-flex flex-column gap-1">
                      <button onClick={() => openEdit(spec)} className="btn btn-sm btn-outline-primary" style={{ borderRadius: 8, fontWeight: 700, fontSize: '0.75rem' }}>Edit</button>
                      <button onClick={() => handleDelete(spec._id)} className="btn btn-sm btn-outline-danger" style={{ borderRadius: 8, fontWeight: 700, fontSize: '0.75rem' }}>Delete</button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminSpecializations;
