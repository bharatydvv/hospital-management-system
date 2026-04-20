import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const sidebarLinks = {
  patient: [
    { path: '/patient',              icon: '📊', label: 'Dashboard' },
    { path: '/patient/appointments', icon: '📅', label: 'My Appointments' },
    { path: '/doctors',              icon: '🔍', label: 'Find Doctors' },
    { path: '/patient/profile',      icon: '👤', label: 'My Profile' },
  ],
  doctor: [
    { path: '/doctor',              icon: '📊', label: 'Dashboard' },
    { path: '/doctor/appointments', icon: '📅', label: 'Appointments' },
    { path: '/doctor/schedule',     icon: '🕐', label: 'My Schedule' },
    { path: '/doctor/profile',      icon: '👤', label: 'My Profile' },
  ],
  admin: [
    { path: '/admin',                 icon: '📊', label: 'Dashboard' },
    { path: '/admin/doctors',         icon: '🩺', label: 'Manage Doctors' },
    { path: '/admin/patients',        icon: '👥', label: 'Manage Patients' },
    { path: '/admin/appointments',    icon: '📅', label: 'Appointments' },
    { path: '/admin/specializations', icon: '🏷️', label: 'Specializations' },
  ],
  receptionist: [
    { path: '/receptionist', icon: '📊', label: 'Dashboard' },
  ],
};

const roleColors = {
  admin: '#EF4444', doctor: '#10B981',
  patient: '#0EA5E9', receptionist: '#F59E0B',
};

const Sidebar = () => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate  = useNavigate();
  const links     = sidebarLinks[user?.role] || [];
  const roleColor = roleColors[user?.role] || '#0EA5E9';

  const handleLogout = () => { logout(); navigate('/'); };

  return (
    <aside className="sidebar d-none d-lg-flex flex-column py-3">
      {/* User info */}
      <div className="px-4 py-3 mb-2" style={{ borderBottom: '1px solid #f1f5f9' }}>
        <div className="d-flex align-items-center gap-3">
          <div style={{
            width: 44, height: 44, borderRadius: '50%',
            background: roleColor,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontWeight: 700, fontSize: '1.1rem', color: 'white', flexShrink: 0,
          }}>
            {user?.name?.charAt(0)?.toUpperCase()}
          </div>
          <div style={{ overflow: 'hidden' }}>
            <div style={{ fontWeight: 700, fontSize: '0.9rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {user?.name}
            </div>
            <span style={{ fontSize: '0.72rem', fontWeight: 700, color: roleColor, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              {user?.role}
            </span>
          </div>
        </div>
      </div>

      {/* Nav links */}
      <nav className="flex-grow-1 py-2">
        {links.map(link => (
          <Link
            key={link.path}
            to={link.path}
            className={`sidebar-link ${location.pathname === link.path ? 'active' : ''}`}
          >
            <span className="sidebar-icon">{link.icon}</span>
            <span>{link.label}</span>
          </Link>
        ))}
      </nav>

      {/* Logout */}
      <div className="px-2 pb-2">
        <button
          onClick={handleLogout}
          className="sidebar-link w-100 border-0 bg-transparent text-start"
          style={{ color: '#EF4444' }}
        >
          <span className="sidebar-icon">🚪</span>
          <span>Sign Out</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
