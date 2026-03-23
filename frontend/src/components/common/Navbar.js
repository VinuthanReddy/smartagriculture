import React from 'react';
import { useAuth } from '../../services/AuthContext';
import './Navbar.css';

const Navbar = () => {
  const { farmer, logout } = useAuth();

  return (
    <nav className="navbar">
      <div className="navbar-brand">
        <span className="brand-icon">🌾</span>
        <span className="brand-text">SmartAgri</span>
      </div>
      <div className="navbar-right">
        {farmer && (
          <>
            <div className="farmer-info">
              <span className="farmer-avatar">👨‍🌾</span>
              <div>
                <div className="farmer-name">{farmer.name}</div>
                <div className="farmer-location">{farmer.village}, {farmer.district}</div>
              </div>
            </div>
            <button className="btn btn-secondary" onClick={logout}>Logout</button>
          </>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
