import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import { doctorAPI, getSpecializations, authAPI } from '../../utils/api';
import { useAuth } from '../../context/AuthContext';
import Sidebar from '../../components/layout/Sidebar';

const DoctorProfile = () => {
  const { user, profile, updateUser } = useAuth();
  const [specializations, setSpecializations] = useState([]);
  const [formData, setFormData] = useState({
    about: '', experience: '', consultationFee: '', specialization: '',
    clinic: '', address: '', city: '', state: '',
  });
  const [userForm, setUserForm] = useState({ name: user?.name || '', phone: user?.phone || '' });
  const [passwords, setPasswords] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [saving, setSaving] = useState(false);
  const [changingPw, setChangingPw] = useState(false);

  useEffect(() => {
    getSpecializations().then(res => setSpecializations(res.data.specializations || []));
    if (profile) {
      setFormData({
        about: profile.about || '',
        experience: profile.experience || '',
        consultationFee: profile.consultationFee || '',
        specialization: profile.specialization?._id || profile.specialization || '',
        clinic: profile.location?.clinic || '',
        address: profile.location?.address || '',
        city: profile.location?.city || '',
        state: profile.location?.state || '',
      });
    }
  }, [profile]);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await Promise.all([
        authAPI.updateProfile(userForm),
        doctorAPI.updateProfile({
          about: formData.about,
          experience: Number(formData.experience),
          consultationFee: Number(formData.consultationFee),
          specialization: formData.specialization,
          location: { clinic: formData.clinic, address: formData.address, city: formData.city, state: formData.state }
        })
      ]);
      updateUser(userForm);
      toast.success('Profile updated successfully! ✅');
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
        <h3 style={{ fontWeight: 700, marginBottom: '0.5rem' }}>My Profile 👤</h3>
        <p style={{ color: 'var(--gray-500)', marginBottom: '2rem' }}>Manage your professional information and account settings</p>

        <div className="row g-4">
          {/* Left: Avatar & Status */}
          <div className="col-lg-3">
            <div className="card p-4 text-center mb-3">
              <div style={{ width: 90, height: 90, borderRadius: '50%', background: 'linear-gradient(135deg, var(--secondary), #059669)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '2rem', color: 'white', margin: '0 auto 1rem' }}>
                {user?.name?.charAt(4) || 'D'}
              </div>
              <h6 style={{ fontWeight: 700 }}>{user?.name}</h6>
              <div style={{ color: 'var(--primary)', fontWeight: 600, fontSize: '0.85rem' }}>{profile?.specialization?.icon} {profile?.specialization?.name}</div>
              <div className="mt-2">
                <span className={`badge ${profile?.status === 'approved' ? 'badge-confirmed' : 'badge-pending'}`} style={{ fontWeight: 700 }}>
                  {profile?.status === 'approved' ? '✅ Approved' : '⏳ Pending'}
                </span>
              </div>
            </div>
            <div className="card p-3">
              <div style={{ fontSize: '0.85rem', display: 'flex', flexDirection: 'column', gap: 8 }}>
                <div>⭐ Rating: <strong>{profile?.rating || 0}</strong></div>
                <div>💬 Reviews: <strong>{profile?.totalReviews || 0}</strong></div>
                <div>🏆 Experience: <strong>{profile?.experience || 0} yrs</strong></div>
                <div>💰 Fee: <strong>₹{profile?.consultationFee || 0}</strong></div>
                <div>💵 Earned: <strong>₹{(profile?.totalEarnings || 0).toLocaleString()}</strong></div>
              </div>
            </div>
          </div>

          {/* Right: Forms */}
          <div className="col-lg-9">
            <form onSubmit={handleSave}>
              <div className="card p-4 mb-4">
                <h6 style={{ fontWeight: 700, marginBottom: '1.5rem' }}>Personal Information</h6>
                <div className="row g-3">
                  <div className="col-md-6">
                    <label className="form-label">Full Name</label>
                    <input type="text" className="form-control" value={userForm.name} onChange={e => setUserForm(p => ({ ...p, name: e.target.value }))} required />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label">Phone</label>
                    <input type="tel" className="form-control" value={userForm.phone} onChange={e => setUserForm(p => ({ ...p, phone: e.target.value }))} />
                  </div>
                  <div className="col-12">
                    <label className="form-label">Email (cannot change)</label>
                    <input type="email" className="form-control" value={user?.email || ''} disabled style={{ background: 'var(--gray-100)' }} />
                  </div>
                </div>
              </div>

              <div className="card p-4 mb-4">
                <h6 style={{ fontWeight: 700, marginBottom: '1.5rem' }}>Professional Details</h6>
                <div className="row g-3">
                  <div className="col-md-6">
                    <label className="form-label">Specialization</label>
                    <select className="form-select" value={formData.specialization} onChange={e => setFormData(p => ({ ...p, specialization: e.target.value }))}>
                      <option value="">Select specialization</option>
                      {specializations.map(s => <option key={s._id} value={s._id}>{s.icon} {s.name}</option>)}
                    </select>
                  </div>
                  <div className="col-md-3">
                    <label className="form-label">Experience (yrs)</label>
                    <input type="number" className="form-control" value={formData.experience} onChange={e => setFormData(p => ({ ...p, experience: e.target.value }))} min="0" />
                  </div>
                  <div className="col-md-3">
                    <label className="form-label">Fee (₹)</label>
                    <input type="number" className="form-control" value={formData.consultationFee} onChange={e => setFormData(p => ({ ...p, consultationFee: e.target.value }))} min="0" />
                  </div>
                  <div className="col-12">
                    <label className="form-label">About</label>
                    <textarea className="form-control" rows={4} value={formData.about} onChange={e => setFormData(p => ({ ...p, about: e.target.value }))} placeholder="Describe your expertise and approach..." />
                  </div>
                </div>
              </div>

              <div className="card p-4 mb-4">
                <h6 style={{ fontWeight: 700, marginBottom: '1.5rem' }}>Clinic Location</h6>
                <div className="row g-3">
                  <div className="col-md-6">
                    <label className="form-label">Clinic / Hospital Name</label>
                    <input type="text" className="form-control" value={formData.clinic} onChange={e => setFormData(p => ({ ...p, clinic: e.target.value }))} />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label">City</label>
                    <input type="text" className="form-control" value={formData.city} onChange={e => setFormData(p => ({ ...p, city: e.target.value }))} />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label">Address</label>
                    <input type="text" className="form-control" value={formData.address} onChange={e => setFormData(p => ({ ...p, address: e.target.value }))} />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label">State</label>
                    <input type="text" className="form-control" value={formData.state} onChange={e => setFormData(p => ({ ...p, state: e.target.value }))} />
                  </div>
                </div>
              </div>

              <button type="submit" className="btn btn-primary btn-lg px-5 mb-4" style={{ borderRadius: 12, fontWeight: 700 }} disabled={saving}>
                {saving ? <><span className="spinner-border spinner-border-sm me-2" />Saving...</> : '💾 Save Profile'}
              </button>
            </form>

            {/* Change Password */}
            <div className="card p-4">
              <h6 style={{ fontWeight: 700, marginBottom: '1.5rem' }}>Change Password</h6>
              <form onSubmit={handleChangePassword}>
                <div className="row g-3">
                  <div className="col-md-4">
                    <label className="form-label">Current Password</label>
                    <input type="password" className="form-control" value={passwords.currentPassword} onChange={e => setPasswords(p => ({ ...p, currentPassword: e.target.value }))} required />
                  </div>
                  <div className="col-md-4">
                    <label className="form-label">New Password</label>
                    <input type="password" className="form-control" value={passwords.newPassword} onChange={e => setPasswords(p => ({ ...p, newPassword: e.target.value }))} required minLength={6} />
                  </div>
                  <div className="col-md-4">
                    <label className="form-label">Confirm Password</label>
                    <input type="password" className="form-control" value={passwords.confirmPassword} onChange={e => setPasswords(p => ({ ...p, confirmPassword: e.target.value }))} required />
                  </div>
                </div>
                <button type="submit" className="btn btn-outline-danger mt-3" style={{ borderRadius: 10, fontWeight: 700 }} disabled={changingPw}>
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

export default DoctorProfile;
