import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { doctorAPI, appointmentAPI } from '../utils/api';

const BookAppointmentPage = () => {
  const { doctorId } = useParams();
  const navigate = useNavigate();
  const [doctor, setDoctor] = useState(null);
  const [selectedDate, setSelectedDate] = useState('');
  const [slots, setSlots] = useState([]);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [loading, setLoading] = useState(true);
  const [slotsLoading, setSlotsLoading] = useState(false);
  const [booking, setBooking] = useState(false);
  const [symptoms, setSymptoms] = useState('');
  const [type, setType] = useState('in-person');

  const today = new Date().toISOString().split('T')[0];
  const maxDate = new Date(); maxDate.setMonth(maxDate.getMonth() + 2);
  const maxDateStr = maxDate.toISOString().split('T')[0];

  useEffect(() => {
    doctorAPI.getById(doctorId).then(res => setDoctor(res.data.doctor)).finally(() => setLoading(false));
  }, [doctorId]);

  useEffect(() => {
    if (!selectedDate) return;
    setSlotsLoading(true);
    setSelectedSlot(null);
    doctorAPI.getSlots(doctorId, selectedDate)
      .then(res => setSlots(res.data.slots || []))
      .catch(() => setSlots([]))
      .finally(() => setSlotsLoading(false));
  }, [selectedDate, doctorId]);

  const handleBook = async () => {
    if (!selectedDate || !selectedSlot) return toast.error('Please select date and time slot!');
    setBooking(true);
    try {
      await appointmentAPI.book({
        doctorId, appointmentDate: selectedDate, timeSlot: selectedSlot, symptoms, type
      });
      toast.success('🎉 Appointment booked! Check your email for confirmation.');
      navigate('/patient/appointments');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Booking failed. Please try again.');
    } finally {
      setBooking(false);
    }
  };

  if (loading) return <div className="page-loader"><div className="spinner-border text-primary" style={{ width: '3rem', height: '3rem' }}></div></div>;
  if (!doctor) return <div className="container py-5 text-center"><h4>Doctor not found</h4></div>;

  const user = doctor.user || {};
  const spec = doctor.specialization || {};
  const availableSlots = slots.filter(s => !s.isBooked);
  const bookedCount = slots.filter(s => s.isBooked).length;

  return (
    <div style={{ background: 'var(--gray-100)', minHeight: '80vh', padding: '2rem 0' }}>
      <div className="container">
        <div className="row g-4">
          {/* Doctor Info */}
          <div className="col-lg-4">
            <div className="card p-4 sticky-top" style={{ top: '80px' }}>
              <div className="text-center mb-4">
                <div style={{ width: 80, height: 80, borderRadius: 16, background: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '2rem', color: 'white', margin: '0 auto 12px' }}>
                  {user.name?.charAt(4) || 'D'}
                </div>
                <h5 style={{ fontWeight: 700, margin: '0 0 4px' }}>{user.name}</h5>
                <div style={{ color: 'var(--primary)', fontWeight: 600, fontSize: '0.9rem', marginBottom: 8 }}>{spec.icon} {spec.name}</div>
                <div style={{ display: 'flex', justifyContent: 'center', gap: 12 }}>
                  <span className="badge" style={{ background: 'var(--primary-light)', color: 'var(--primary)' }}>⭐ {doctor.rating}</span>
                  <span className="badge" style={{ background: '#f0fdf4', color: 'var(--secondary)' }}>🏆 {doctor.experience} yrs</span>
                </div>
              </div>

              <div style={{ background: 'var(--gray-100)', borderRadius: 10, padding: '1rem', marginBottom: '1rem' }}>
                <div className="d-flex justify-content-between mb-2">
                  <span style={{ color: 'var(--gray-500)', fontSize: '0.9rem' }}>Consultation Fee</span>
                  <span style={{ fontWeight: 800, color: 'var(--primary)', fontSize: '1.1rem' }}>₹{doctor.consultationFee}</span>
                </div>
                {doctor.location?.clinic && <div style={{ fontSize: '0.85rem', color: 'var(--gray-500)' }}>🏥 {doctor.location.clinic}</div>}
                {doctor.location?.city && <div style={{ fontSize: '0.85rem', color: 'var(--gray-500)' }}>📍 {doctor.location.city}</div>}
              </div>

              {selectedDate && selectedSlot && (
                <div style={{ background: '#f0fdf4', border: '2px solid var(--secondary)', borderRadius: 10, padding: '1rem' }}>
                  <h6 style={{ fontWeight: 700, color: 'var(--secondary)', marginBottom: 8 }}>✅ Your Booking Summary</h6>
                  <div style={{ fontSize: '0.85rem', display: 'flex', flexDirection: 'column', gap: 4 }}>
                    <div>📅 {new Date(selectedDate + 'T00:00:00').toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</div>
                    <div>🕐 {selectedSlot.startTime} - {selectedSlot.endTime}</div>
                    <div>💊 {type === 'in-person' ? 'In-Person Visit' : 'Online Consultation'}</div>
                    <div style={{ fontWeight: 700, color: 'var(--primary)', marginTop: 4 }}>Total: ₹{doctor.consultationFee}</div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Booking Form */}
          <div className="col-lg-8">
            <div className="card p-4">
              <h4 style={{ fontWeight: 700, marginBottom: '1.5rem' }}>📅 Book Appointment</h4>

              {/* Step 1: Date */}
              <div className="mb-4">
                <h6 style={{ fontWeight: 700, color: 'var(--gray-700)', marginBottom: '0.75rem' }}>Step 1: Select Date</h6>
                <input type="date" className="form-control" style={{ maxWidth: 250 }} min={today} max={maxDateStr} value={selectedDate} onChange={e => setSelectedDate(e.target.value)} />
              </div>

              {/* Step 2: Time Slot */}
              {selectedDate && (
                <div className="mb-4">
                  <h6 style={{ fontWeight: 700, color: 'var(--gray-700)', marginBottom: '0.75rem' }}>
                    Step 2: Select Time Slot
                    {slots.length > 0 && <span style={{ fontWeight: 400, color: 'var(--gray-400)', fontSize: '0.85rem', marginLeft: 8 }}>({availableSlots.length} available, {bookedCount} booked)</span>}
                  </h6>
                  {slotsLoading ? (
                    <div className="d-flex align-items-center gap-2"><div className="spinner-border spinner-border-sm text-primary"></div><span style={{ color: 'var(--gray-500)' }}>Loading slots...</span></div>
                  ) : slots.length === 0 ? (
                    <div style={{ background: '#fef3c7', borderRadius: 10, padding: '1rem', color: '#92400e' }}>⚠️ Doctor is not available on this day. Please select another date.</div>
                  ) : (
                    <div className="row g-2">
                      {slots.map((slot, i) => (
                        <div key={i} className="col-6 col-sm-4 col-md-3">
                          <div className={`time-slot ${slot.isBooked ? 'booked' : ''} ${selectedSlot?.startTime === slot.startTime ? 'selected' : ''}`}
                            onClick={() => !slot.isBooked && setSelectedSlot(slot)}>
                            {slot.startTime}
                            {slot.isBooked && <div style={{ fontSize: '0.7rem', marginTop: 2, opacity: 0.7 }}>Booked</div>}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Step 3: Details */}
              {selectedSlot && (
                <div className="mb-4">
                  <h6 style={{ fontWeight: 700, color: 'var(--gray-700)', marginBottom: '0.75rem' }}>Step 3: Appointment Details</h6>
                  <div className="mb-3">
                    <label className="form-label">Consultation Type</label>
                    <div className="d-flex gap-3">
                      {[['in-person', '🏥', 'In-Person'], ['online', '💻', 'Online']].map(([val, icon, label]) => (
                        <label key={val} style={{ cursor: 'pointer' }}>
                          <input type="radio" value={val} checked={type === val} onChange={() => setType(val)} style={{ display: 'none' }} />
                          <div className={`time-slot ${type === val ? 'selected' : ''}`} style={{ padding: '12px 20px' }}>{icon} {label}</div>
                        </label>
                      ))}
                    </div>
                  </div>
                  <div className="mb-3">
                    <label className="form-label">Symptoms / Reason for Visit</label>
                    <textarea className="form-control" rows={3} placeholder="Briefly describe your symptoms or reason for consultation..." value={symptoms} onChange={e => setSymptoms(e.target.value)} />
                  </div>
                </div>
              )}

              <button className="btn btn-primary btn-lg w-100" style={{ borderRadius: 12, fontWeight: 700, fontSize: '1rem' }}
                onClick={handleBook} disabled={!selectedDate || !selectedSlot || booking}>
                {booking ? <><span className="spinner-border spinner-border-sm me-2" />Booking...</> : '✅ Confirm Appointment'}
              </button>

              <div className="mt-3 p-3" style={{ background: '#f0f9ff', borderRadius: 10, border: '1px solid var(--primary-light)' }}>
                <small style={{ color: 'var(--primary)', fontWeight: 600 }}>📧 A confirmation email will be sent to your registered email address after booking.</small>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BookAppointmentPage;
