import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import { doctorAPI } from '../../utils/api';
import { useAuth } from '../../context/AuthContext';
import Sidebar from '../../components/layout/Sidebar';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

const defaultSlot = (day) => ({
  day, startTime: '09:00', endTime: '17:00', slotDuration: 30, isAvailable: false
});

const DoctorSchedule = () => {
  const { profile } = useAuth();
  const [slots, setSlots] = useState(DAYS.map(defaultSlot));
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (profile?._id) {
      doctorAPI.getById(profile._id).then(res => {
        const existing = res.data.doctor?.timeSlots || [];
        setSlots(DAYS.map(day => {
          const found = existing.find(s => s.day === day);
          return found || defaultSlot(day);
        }));
      }).catch(() => {});
    }
  }, [profile]);

  const handleChange = (day, field, value) => {
    setSlots(prev => prev.map(s => s.day === day ? { ...s, [field]: value } : s));
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await doctorAPI.updateSlots({ timeSlots: slots });
      toast.success('Schedule updated successfully! ✅');
    } catch { toast.error('Failed to update schedule'); }
    finally { setSaving(false); }
  };

  return (
    <div className="dashboard-layout">
      <Sidebar />
      <div className="dashboard-content">
        <div className="mb-4">
          <h3 style={{ fontWeight: 700, margin: 0 }}>Manage Schedule 🕐</h3>
          <p style={{ color: 'var(--gray-500)', margin: 0 }}>Set your available days and time slots for patient bookings</p>
        </div>

        <div className="card p-4 mb-4" style={{ background: '#f0f9ff', border: '1px solid var(--primary-light)' }}>
          <p style={{ margin: 0, color: 'var(--primary)', fontWeight: 600, fontSize: '0.9rem' }}>
            💡 Toggle the days you're available, set your working hours, and choose the consultation slot duration. Patients can only book during your available windows.
          </p>
        </div>

        <div className="row g-3 mb-4">
          {slots.map(slot => (
            <div key={slot.day} className="col-12">
              <div className="card p-3" style={{ borderLeft: `4px solid ${slot.isAvailable ? 'var(--secondary)' : 'var(--gray-300)'}`, transition: 'all 0.2s' }}>
                <div className="d-flex align-items-center gap-3 flex-wrap">
                  {/* Toggle */}
                  <div className="d-flex align-items-center gap-2" style={{ minWidth: 130 }}>
                    <div
                      onClick={() => handleChange(slot.day, 'isAvailable', !slot.isAvailable)}
                      style={{
                        width: 44, height: 24, borderRadius: 12, cursor: 'pointer', transition: 'all 0.3s',
                        background: slot.isAvailable ? 'var(--secondary)' : 'var(--gray-300)',
                        position: 'relative', flexShrink: 0
                      }}>
                      <div style={{
                        position: 'absolute', top: 3, left: slot.isAvailable ? 22 : 3,
                        width: 18, height: 18, borderRadius: '50%', background: 'white',
                        transition: 'left 0.3s', boxShadow: '0 1px 4px rgba(0,0,0,0.2)'
                      }} />
                    </div>
                    <span style={{ fontWeight: 700, fontSize: '0.95rem', minWidth: 80 }}>{slot.day}</span>
                  </div>

                  {slot.isAvailable ? (
                    <div className="d-flex gap-3 flex-wrap align-items-center">
                      <div>
                        <label style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--gray-500)', display: 'block', marginBottom: 2 }}>Start Time</label>
                        <input type="time" className="form-control form-control-sm" value={slot.startTime}
                          onChange={e => handleChange(slot.day, 'startTime', e.target.value)} style={{ width: 120 }} />
                      </div>
                      <div>
                        <label style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--gray-500)', display: 'block', marginBottom: 2 }}>End Time</label>
                        <input type="time" className="form-control form-control-sm" value={slot.endTime}
                          onChange={e => handleChange(slot.day, 'endTime', e.target.value)} style={{ width: 120 }} />
                      </div>
                      <div>
                        <label style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--gray-500)', display: 'block', marginBottom: 2 }}>Slot Duration</label>
                        <select className="form-select form-select-sm" value={slot.slotDuration}
                          onChange={e => handleChange(slot.day, 'slotDuration', Number(e.target.value))} style={{ width: 140 }}>
                          <option value={15}>15 min</option>
                          <option value={20}>20 min</option>
                          <option value={30}>30 min</option>
                          <option value={45}>45 min</option>
                          <option value={60}>60 min</option>
                        </select>
                      </div>
                      <div style={{ fontSize: '0.82rem', color: 'var(--gray-500)', marginTop: 18 }}>
                        {(() => {
                          const [sh, sm] = slot.startTime.split(':').map(Number);
                          const [eh, em] = slot.endTime.split(':').map(Number);
                          const totalMin = (eh * 60 + em) - (sh * 60 + sm);
                          const slotsCount = totalMin > 0 ? Math.floor(totalMin / slot.slotDuration) : 0;
                          return `≈ ${slotsCount} slots`;
                        })()}
                      </div>
                    </div>
                  ) : (
                    <span style={{ color: 'var(--gray-400)', fontSize: '0.9rem', fontStyle: 'italic' }}>Not available</span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>

        <button onClick={handleSave} className="btn btn-primary btn-lg px-5" style={{ borderRadius: 12, fontWeight: 700 }} disabled={saving}>
          {saving ? <><span className="spinner-border spinner-border-sm me-2" />Saving...</> : '💾 Save Schedule'}
        </button>
      </div>
    </div>
  );
};

export default DoctorSchedule;
