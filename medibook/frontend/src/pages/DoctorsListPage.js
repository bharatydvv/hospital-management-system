import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { doctorAPI, getSpecializations } from '../utils/api';

const StarRating = ({ rating }) => (
  <span className="rating-stars">
    {[1,2,3,4,5].map(i => <span key={i}>{i <= Math.round(rating) ? '★' : '☆'}</span>)}
    <span style={{ color: 'var(--gray-500)', fontSize: '0.8rem', marginLeft: 4 }}>({rating})</span>
  </span>
);

const DoctorCard = ({ doctor }) => {
  const user = doctor.user || {};
  const spec = doctor.specialization || {};
  return (
    <div className="card doctor-card h-100">
      <div className="card-body p-4">
        <div className="d-flex align-items-start gap-3 mb-3">
          <div className="doctor-avatar-placeholder" style={{ flexShrink: 0 }}>{user.name?.charAt(4) || 'D'}</div>
          <div className="flex-grow-1">
            <h5 style={{ fontWeight: 700, margin: 0, fontSize: '1rem' }}>{user.name}</h5>
            <div style={{ color: 'var(--primary)', fontWeight: 600, fontSize: '0.85rem' }}>{spec.icon} {spec.name}</div>
            <StarRating rating={doctor.rating || 0} />
          </div>
          <div className="text-end">
            <div style={{ fontWeight: 800, color: 'var(--dark)', fontSize: '1.1rem' }}>₹{doctor.consultationFee}</div>
            <div style={{ color: 'var(--gray-500)', fontSize: '0.75rem' }}>per visit</div>
          </div>
        </div>
        <div className="d-flex flex-wrap gap-2 mb-3">
          <span className="badge" style={{ background: 'var(--primary-light)', color: 'var(--primary)', fontWeight: 600 }}>🏆 {doctor.experience} yrs exp</span>
          {doctor.location?.city && <span className="badge" style={{ background: '#f0fdf4', color: 'var(--secondary)', fontWeight: 600 }}>📍 {doctor.location.city}</span>}
          <span className="badge" style={{ background: '#fef3c7', color: '#92400e', fontWeight: 600 }}>👥 {doctor.totalReviews || 0} reviews</span>
        </div>
        {doctor.about && <p style={{ fontSize: '0.85rem', color: 'var(--gray-500)', margin: '0 0 1rem', lineHeight: 1.6 }}>{doctor.about?.substring(0, 100)}...</p>}
        <div className="d-flex gap-2">
          <Link to={`/doctors/${doctor._id}`} className="btn btn-outline-primary btn-sm flex-grow-1" style={{ borderRadius: 8, fontWeight: 700 }}>View Profile</Link>
          <Link to={`/book/${doctor._id}`} className="btn btn-primary btn-sm flex-grow-1" style={{ borderRadius: 8, fontWeight: 700 }}>Book Now</Link>
        </div>
      </div>
    </div>
  );
};

const DoctorsListPage = () => {
  const [doctors, setDoctors] = useState([]);
  const [specializations, setSpecializations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [searchParams, setSearchParams] = useSearchParams();
  const [filters, setFilters] = useState({
    search: searchParams.get('search') || '',
    specialization: searchParams.get('specialization') || '',
    city: '', rating: '', sortBy: 'rating', page: 1
  });

  useEffect(() => {
    getSpecializations().then(res => setSpecializations(res.data.specializations || []));
  }, []);

  useEffect(() => {
    setLoading(true);
    doctorAPI.getAll(filters)
      .then(res => { setDoctors(res.data.doctors); setTotal(res.data.total); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [filters]);

  const handleFilter = (key, value) => setFilters(prev => ({ ...prev, [key]: value, page: 1 }));
  const clearFilters = () => setFilters({ search: '', specialization: '', city: '', rating: '', sortBy: 'rating', page: 1 });

  return (
    <div style={{ background: 'var(--gray-100)', minHeight: '80vh' }}>
      {/* Header */}
      <div style={{ background: 'linear-gradient(135deg, #0F172A 0%, #1E3A5F 100%)', padding: '3rem 0 2rem' }}>
        <div className="container">
          <h1 style={{ color: 'white', fontFamily: "'Playfair Display', serif", marginBottom: '0.5rem' }}>Find the Right Doctor</h1>
          <p style={{ color: 'rgba(255,255,255,0.7)', marginBottom: '1.5rem' }}>Search from {total}+ verified doctors across specializations</p>
          <div className="search-bar" style={{ maxWidth: 600 }}>
            <span style={{ fontSize: '1.1rem' }}>🔍</span>
            <input type="text" placeholder="Search by doctor name or symptoms..." value={filters.search} onChange={e => handleFilter('search', e.target.value)} />
            <button className="btn btn-primary" style={{ borderRadius: '50px' }}>Search</button>
          </div>
        </div>
      </div>

      <div className="container py-4">
        <div className="row g-4">
          {/* Filters Sidebar */}
          <div className="col-lg-3">
            <div className="card p-3 sticky-top" style={{ top: '80px' }}>
              <div className="d-flex justify-content-between align-items-center mb-3">
                <h6 style={{ fontWeight: 700, margin: 0 }}>🔧 Filters</h6>
                <button onClick={clearFilters} className="btn btn-sm btn-outline-secondary" style={{ fontSize: '0.75rem', borderRadius: '50px' }}>Clear All</button>
              </div>

              <div className="mb-3">
                <label className="form-label">Specialization</label>
                <select className="form-select form-select-sm" value={filters.specialization} onChange={e => handleFilter('specialization', e.target.value)}>
                  <option value="">All Specializations</option>
                  {specializations.map(s => <option key={s._id} value={s._id}>{s.icon} {s.name}</option>)}
                </select>
              </div>

              <div className="mb-3">
                <label className="form-label">City</label>
                <input type="text" className="form-control form-control-sm" placeholder="e.g. Mumbai" value={filters.city} onChange={e => handleFilter('city', e.target.value)} />
              </div>

              <div className="mb-3">
                <label className="form-label">Minimum Rating</label>
                <select className="form-select form-select-sm" value={filters.rating} onChange={e => handleFilter('rating', e.target.value)}>
                  <option value="">Any Rating</option>
                  <option value="4">4+ ⭐</option>
                  <option value="4.5">4.5+ ⭐</option>
                </select>
              </div>

              <div className="mb-3">
                <label className="form-label">Sort By</label>
                <select className="form-select form-select-sm" value={filters.sortBy} onChange={e => handleFilter('sortBy', e.target.value)}>
                  <option value="rating">Top Rated</option>
                  <option value="experience">Most Experienced</option>
                  <option value="fee_low">Fee: Low to High</option>
                  <option value="fee_high">Fee: High to Low</option>
                </select>
              </div>

              <div>
                <label className="form-label">Specializations</label>
                <div className="d-flex flex-column gap-1">
                  {specializations.slice(0, 6).map(s => (
                    <button key={s._id} onClick={() => handleFilter('specialization', filters.specialization === s._id ? '' : s._id)}
                      className={`btn btn-sm text-start ${filters.specialization === s._id ? 'btn-primary' : 'btn-outline-secondary'}`}
                      style={{ borderRadius: 8, fontSize: '0.8rem', fontWeight: 600 }}>
                      {s.icon} {s.name}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Doctors Grid */}
          <div className="col-lg-9">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <div style={{ color: 'var(--gray-600)', fontWeight: 600, fontSize: '0.9rem' }}>
                {loading ? 'Searching...' : `${total} doctors found`}
              </div>
            </div>

            {loading ? (
              <div className="page-loader">
                <div className="spinner-border text-primary" style={{ width: '3rem', height: '3rem' }}></div>
                <p style={{ color: 'var(--gray-500)' }}>Finding doctors...</p>
              </div>
            ) : doctors.length === 0 ? (
              <div className="card p-5 text-center">
                <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>🔍</div>
                <h4 style={{ fontWeight: 700 }}>No Doctors Found</h4>
                <p style={{ color: 'var(--gray-500)' }}>Try adjusting your search filters</p>
                <button onClick={clearFilters} className="btn btn-primary mx-auto" style={{ width: 200, borderRadius: '50px' }}>Clear Filters</button>
              </div>
            ) : (
              <div className="row g-4">
                {doctors.map(doctor => (
                  <div key={doctor._id} className="col-md-6 col-xl-4">
                    <DoctorCard doctor={doctor} />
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

export default DoctorsListPage;
