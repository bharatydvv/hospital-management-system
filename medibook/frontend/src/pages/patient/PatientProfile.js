import React, { useState } from 'react';
import { toast } from 'react-toastify';
import { authAPI } from '../../utils/api';
import { useAuth } from '../../context/AuthContext';
import Sidebar from '../../components/layout/Sidebar';

const PatientProfile = () => {
  const { user, updateUser } = useAuth();
  const [formData, setFormData] = useState({ name: user?.name || '', phone: user?.phone || '' });
  const [passwords, setPasswords] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [saving, setSaving] = useState(false);
  const [changingPw, setChangingPw] = useState(false);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await authAPI.updateProfile(formData);
      updateUser(formData);
      toast.success('Profile updated successfully!');
    } catch { toast.error('Failed to update profile'); }
    finally { setSaving(false); }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (passwords.newPassword !== passwords.confirmPassword) return toast.error('Passwords do not match!');
    setChangingPw(true);
    try {
      await authAPI.changePassword({ currentPassword: passwords.currentPassword, newPassword: passwords.newPassword });
      toast.success('Password changed successfully!');
      setPasswords({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to change password'); }
    finally { setChangingPw(false); }
  };

  return (
    <div className="dashboard-layout">
      <Sidebar />
      <div className="dashboard-content">
        <h3 style={{ fontWeight: 700, marginBottom: '0.5rem' }}>My Profile</h3>
        <p style={{ color: 'var(--gray-500)', marginBottom: '2rem' }}>Manage your personal information and account settings</p>

        <div className="row g-4">
          <div className="col-lg-4">
            <div className="card p-4 text-center">
              <div style={{ width: 100, height: 100, borderRadius: '50%', background: 'linear-gradient(135deg, var(--primary), var(--primary-dark))', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '2.5rem', color: 'white', margin: '0 auto 1rem' }}>
                {user?.name?.charAt(0)?.toUpperCase()}
              </div>
              <h5 style={{ fontWeight: 700 }}>{user?.name}</h5>
              <span className="badge" style={{ background: 'var(--primary-light)', color: 'var(--primary)', fontWeight: 700 }}>Patient</span>
              <div className="mt-3" style={{ color: 'var(--gray-500)', fontSize: '0.9rem' }}>
                <div>✉️ {user?.email}</div>
                {user?.phone && <div className="mt-1">📱 {user?.phone}</div>}
              </div>
            </div>
          </div>

          <div className="col-lg-8">
            <div className="card p-4 mb-4">
              <h6 style={{ fontWeight: 700, marginBottom: '1.5rem' }}>Personal Information</h6>
              <form onSubmit={handleSave}>
                <div className="row g-3">
                  <div className="col-md-6">
                    <label className="form-label">Full Name</label>
                    <input type="text" className="form-control" value={formData.name} onChange={e => setFormData(p => ({ ...p, name: e.target.value }))} required />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label">Phone Number</label>
                    <input type="tel" className="form-control" value={formData.phone} onChange={e => setFormData(p => ({ ...p, phone: e.target.value }))} />
                  </div>
                  <div className="col-12">
                    <label className="form-label">Email Address</label>
                    <input type="email" className="form-control" value={user?.email || ''} disabled style={{ background: 'var(--gray-100)' }} />
                    <small style={{ color: 'var(--gray-400)' }}>Email cannot be changed</small>
                  </div>
                </div>
                <button type="submit" className="btn btn-primary mt-3" style={{ borderRadius: 10, fontWeight: 700 }} disabled={saving}>
                  {saving ? 'Saving...' : 'Save Changes'}
                </button>
              </form>
            </div>

            <div className="card p-4">
              <h6 style={{ fontWeight: 700, marginBottom: '1.5rem' }}>Change Password</h6>
              <form onSubmit={handleChangePassword}>
                <div className="mb-3">
                  <label className="form-label">Current Password</label>
                  <input type="password" className="form-control" value={passwords.currentPassword} onChange={e => setPasswords(p => ({ ...p, currentPassword: e.target.value }))} required />
                </div>
                <div className="mb-3">
                  <label className="form-label">New Password</label>
                  <input type="password" className="form-control" value={passwords.newPassword} onChange={e => setPasswords(p => ({ ...p, newPassword: e.target.value }))} required minLength={6} />
                </div>
                <div className="mb-3">
                  <label className="form-label">Confirm New Password</label>
                  <input type="password" className="form-control" value={passwords.confirmPassword} onChange={e => setPasswords(p => ({ ...p, confirmPassword: e.target.value }))} required />
                </div>
                <button type="submit" className="btn btn-outline-danger" style={{ borderRadius: 10, fontWeight: 700 }} disabled={changingPw}>
                  {changingPw ? 'Changing...' : '🔒 Change Password'}
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PatientProfile;
