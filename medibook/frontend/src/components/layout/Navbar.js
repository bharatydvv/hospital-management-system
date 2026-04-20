import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate  = useNavigate();
  const location  = useLocation();
  const [mobileOpen,   setMobileOpen]   = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  /* close on outside click */
  useEffect(() => {
    const handler = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target))
        setDropdownOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  /* close on route change */
  useEffect(() => {
    setDropdownOpen(false);
    setMobileOpen(false);
  }, [location.pathname]);

  const handleLogout = () => { logout(); setDropdownOpen(false); navigate('/'); };

  const roleColor = {
    admin: '#EF4444', doctor: '#10B981',
    patient: '#0EA5E9', receptionist: '#F59E0B',
  }[user?.role] || '#64748B';

  const menusByRole = {
    patient: [
      { to: '/patient',              icon: '📊', label: 'Dashboard' },
      { to: '/patient/appointments', icon: '📅', label: 'My Appointments' },
      { to: '/patient/profile',      icon: '👤', label: 'My Profile' },
    ],
    doctor: [
      { to: '/doctor',              icon: '📊', label: 'Dashboard' },
      { to: '/doctor/appointments', icon: '📅', label: 'Appointments' },
      { to: '/doctor/schedule',     icon: '🕐', label: 'My Schedule' },
      { to: '/doctor/profile',      icon: '👤', label: 'My Profile' },
    ],
    admin: [
      { to: '/admin',                 icon: '📊', label: 'Dashboard' },
      { to: '/admin/doctors',         icon: '🩺', label: 'Manage Doctors' },
      { to: '/admin/patients',        icon: '👥', label: 'Manage Patients' },
      { to: '/admin/appointments',    icon: '📅', label: 'Appointments' },
      { to: '/admin/specializations', icon: '🏷️', label: 'Specializations' },
    ],
    receptionist: [
      { to: '/receptionist', icon: '📊', label: 'Dashboard' },
    ],
  };

  const links = user ? (menusByRole[user.role] || []) : [];

  /* shared item style */
  const itemStyle = {
    display: 'flex', alignItems: 'center', gap: 10,
    padding: '9px 14px', borderRadius: 8,
    textDecoration: 'none', color: '#334155',
    fontWeight: 600, fontSize: '0.88rem',
    transition: 'background 0.15s',
  };

  return (
    <>
      {/* Transparent full-screen backdrop – closes dropdown on outside click */}
      {dropdownOpen && (
        <div
          onClick={() => setDropdownOpen(false)}
          style={{ position:'fixed', inset:0, zIndex:1049, background:'transparent' }}
        />
      )}

      <nav
        className="navbar navbar-expand-lg medibook-navbar"
        style={{ position:'sticky', top:0, zIndex:1050 }}
      >
        <div className="container">
          {/* Brand */}
          <Link className="navbar-brand d-flex align-items-center gap-2" to="/">
            <span className="brand-icon">🏥</span>
            <span>MediBook</span>
          </Link>

          {/* Mobile toggle */}
          <button
            className="navbar-toggler border-0"
            type="button"
            onClick={() => setMobileOpen(p => !p)}
            style={{ background:'none', boxShadow:'none' }}
          >
            <span style={{ color:'white', fontSize:'1.4rem' }}>
              {mobileOpen ? '✕' : '☰'}
            </span>
          </button>

          {/* Collapsible nav */}
          <div className={`collapse navbar-collapse ${mobileOpen ? 'show' : ''}`}>
            <ul className="navbar-nav me-auto">
              <li className="nav-item">
                <Link className="nav-link" to="/">Home</Link>
              </li>
              <li className="nav-item">
                <Link className="nav-link" to="/doctors">Find Doctors</Link>
              </li>
              {!user && (
                <li className="nav-item">
                  <Link className="nav-link" to="/register-doctor">Join as Doctor</Link>
                </li>
              )}
            </ul>

            <div className="d-flex align-items-center gap-3">
              {user ? (
                /* ── User avatar + dropdown ── */
                <div ref={dropdownRef} style={{ position:'relative', zIndex:1051 }}>

                  {/* Trigger button */}
                  <button
                    onClick={() => setDropdownOpen(p => !p)}
                    style={{
                      background: dropdownOpen ? 'rgba(255,255,255,0.2)' : 'rgba(255,255,255,0.1)',
                      color: 'white',
                      border: '1px solid rgba(255,255,255,0.25)',
                      borderRadius: 50,
                      padding: '7px 16px',
                      cursor: 'pointer',
                      display: 'flex', alignItems: 'center', gap: 8,
                      fontFamily: 'Nunito,sans-serif',
                      fontWeight: 600, fontSize: '0.9rem',
                      transition: 'background 0.2s',
                    }}
                  >
                    <div style={{
                      width:28, height:28, borderRadius:'50%',
                      background: roleColor,
                      display:'flex', alignItems:'center', justifyContent:'center',
                      fontWeight:700, fontSize:'0.85rem', color:'white', flexShrink:0,
                    }}>
                      {user.name?.charAt(0)?.toUpperCase()}
                    </div>
                    <span className="d-none d-lg-inline">{user.name?.split(' ')[0]}</span>
                    <span style={{
                      fontSize:'0.6rem', opacity:0.75, display:'inline-block',
                      transform: dropdownOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                      transition:'transform 0.2s',
                    }}>▼</span>
                  </button>

                  {/* Dropdown panel */}
                  {dropdownOpen && (
                    <div style={{
                      position:'absolute',
                      top:'calc(100% + 10px)',
                      right:0,
                      background:'white',
                      borderRadius:14,
                      padding:6,
                      boxShadow:'0 16px 48px rgba(0,0,0,0.18)',
                      minWidth:220,
                      zIndex:1052,
                      border:'1px solid #f1f5f9',
                    }}>
                      {/* User info */}
                      <div style={{ padding:'10px 14px 12px', borderBottom:'1px solid #f1f5f9', marginBottom:4 }}>
                        <div style={{ fontWeight:700, fontSize:'0.92rem', color:'#0f172a' }}>{user.name}</div>
                        <div style={{ fontSize:'0.75rem', color:'#94a3b8', marginTop:2 }}>{user.email}</div>
                        <span style={{
                          display:'inline-block', marginTop:8,
                          background: roleColor+'18', color: roleColor,
                          fontSize:'0.68rem', fontWeight:800,
                          padding:'3px 10px', borderRadius:50,
                          textTransform:'uppercase', letterSpacing:'0.07em',
                        }}>
                          {user.role}
                        </span>
                      </div>

                      {/* Links */}
                      {links.map(link => (
                        <Link
                          key={link.to}
                          to={link.to}
                          onClick={() => setDropdownOpen(false)}
                          style={itemStyle}
                          onMouseEnter={e => e.currentTarget.style.background='#f8fafc'}
                          onMouseLeave={e => e.currentTarget.style.background='transparent'}
                        >
                          <span style={{ width:20, textAlign:'center' }}>{link.icon}</span>
                          {link.label}
                        </Link>
                      ))}

                      <div style={{ height:1, background:'#f1f5f9', margin:'4px 0' }} />

                      {/* Logout */}
                      <button
                        onClick={handleLogout}
                        style={{
                          ...itemStyle,
                          color:'#EF4444',
                          background:'none', border:'none',
                          cursor:'pointer', width:'100%',
                          fontFamily:'Nunito,sans-serif',
                        }}
                        onMouseEnter={e => e.currentTarget.style.background='#fef2f2'}
                        onMouseLeave={e => e.currentTarget.style.background='transparent'}
                      >
                        <span style={{ width:20, textAlign:'center' }}>🚪</span>
                        Sign Out
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                /* ── Guest buttons ── */
                <>
                  <Link to="/login"
                    style={{ color:'white', fontWeight:600, padding:'8px 20px', border:'1px solid rgba(255,255,255,0.3)', borderRadius:50, textDecoration:'none', fontSize:'0.9rem' }}
                    onClick={() => setMobileOpen(false)}>
                    Login
                  </Link>
                  <Link to="/register"
                    className="btn btn-primary btn-sm"
                    style={{ borderRadius:50, padding:'8px 20px', fontWeight:600 }}
                    onClick={() => setMobileOpen(false)}>
                    Register
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </nav>
    </>
  );
};

export default Navbar;
