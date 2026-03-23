import React from 'react';
import { NavLink } from 'react-router-dom';
import './Sidebar.css';

const navItems = [
  { path: '/', icon: '📊', label: 'Dashboard' },
  { path: '/farmer', icon: '👨‍🌾', label: 'My Profile' },
  { path: '/crops', icon: '🌾', label: 'Crops' },
  { path: '/inventory', icon: '📦', label: 'Inventory' },
  { path: '/diseases', icon: '🦠', label: 'Crop Diseases' },
  { path: '/weather', icon: '🌤️', label: 'Weather' },
  { path: '/soil', icon: '🧪', label: 'Soil Health' },
  { path: '/market', icon: '💹', label: 'Market Prices' },
  { path: '/irrigation', icon: '💧', label: 'Irrigation' },
  { path: '/consultations', icon: '👨‍💼', label: 'Expert Help' },
];

const Sidebar = () => (
  <aside className="sidebar">
    <nav className="sidebar-nav">
      {navItems.map(({ path, icon, label }) => (
        <NavLink
          key={path}
          to={path}
          end={path === '/'}
          className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
        >
          <span className="nav-icon">{icon}</span>
          <span className="nav-label">{label}</span>
        </NavLink>
      ))}
    </nav>
  </aside>
);

export default Sidebar;
