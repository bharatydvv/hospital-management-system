import React from 'react';
import { Link } from 'react-router-dom';

const Footer = () => (
  <footer className="medibook-footer">
    <div className="container">
      <div className="row g-4 mb-4">
        <div className="col-lg-4">
          <div className="footer-brand mb-2">🏥 MediBook</div>
          <p style={{ color: 'rgba(255,255,255,0.55)', fontSize: '0.9rem', lineHeight: 1.7 }}>
            Your trusted platform for booking doctor appointments online. Quality healthcare, just a click away.
          </p>
          <div style={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.85rem', marginTop: '1rem' }}>
            🚨 Emergency: <strong style={{ color: '#EF4444' }}>108</strong>
          </div>
        </div>
        <div className="col-6 col-lg-2">
          <div style={{ fontWeight: 700, color: 'white', marginBottom: '1rem', fontSize: '0.9rem' }}>Quick Links</div>
          <Link to="/"               className="footer-link">Home</Link>
          <Link to="/doctors"        className="footer-link">Find Doctors</Link>
          <Link to="/register"       className="footer-link">Register</Link>
          <Link to="/register-doctor" className="footer-link">Join as Doctor</Link>
        </div>
        <div className="col-6 col-lg-2">
          <div style={{ fontWeight: 700, color: 'white', marginBottom: '1rem', fontSize: '0.9rem' }}>Portals</div>
          <Link to="/patient"        className="footer-link">Patient Portal</Link>
          <Link to="/doctor"         className="footer-link">Doctor Portal</Link>
          <Link to="/admin"          className="footer-link">Admin Panel</Link>
          <Link to="/receptionist"   className="footer-link">Receptionist</Link>
        </div>
        <div className="col-lg-4">
          <div style={{ fontWeight: 700, color: 'white', marginBottom: '1rem', fontSize: '0.9rem' }}>Contact</div>
          <div style={{ color: 'rgba(255,255,255,0.55)', fontSize: '0.9rem', lineHeight: 2 }}>
            <div>📧 support@medibook.com</div>
            <div>📞 +91 98765 43210</div>
            <div>📍 Mumbai, Maharashtra, India</div>
          </div>
        </div>
      </div>
      <div style={{ borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: '1.5rem', display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '1rem' }}>
        <div style={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.85rem' }}>
          © {new Date().getFullYear()} MediBook. Built as a college project.
        </div>
        <div style={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.85rem' }}>
          React.js · Node.js · MongoDB · JWT
        </div>
      </div>
    </div>
  </footer>
);

export default Footer;
