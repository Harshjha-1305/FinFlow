import React from 'react';
import { useApp } from '../context/AppContext';

export default function Sidebar() {
  const { role, setRole, activeTab, setActiveTab } = useApp();

  const navItems = [
    { id: 'overview',      label: 'Overview' },
    { id: 'transactions',  label: 'Transactions' },
    { id: 'insights',      label: 'Insights' },
  ];

  return (
    <aside className="sidebar">
      <div className="logo">
        <div className="logo-icon">FF</div>
        <span className="logo-text">FinFlow</span>
      </div>

      <nav className="nav">
        <div className="nav-label">Menu</div>
        {navItems.map(item => (
          <div
            key={item.id}
            className={`nav-item ${activeTab === item.id ? 'active' : ''}`}
            onClick={() => setActiveTab(item.id)}
          >
            {item.label}
          </div>
        ))}
      </nav>

      <div className="role-section">
        <div className="nav-label">Role</div>
        <div
          className="role-pill"
          onClick={() => setRole(r => r === 'admin' ? 'viewer' : 'admin')}
          title="Click to switch role"
        >
          <span style={{ fontSize: 13, fontWeight: 500 }}>
            {role === 'admin' ? 'Admin' : 'Viewer'}
          </span>
          <span className={role === 'admin' ? 'badge-admin' : 'badge-viewer'}>
            {role.toUpperCase()}
          </span>
        </div>
        <div style={{ fontSize: 11, color: 'var(--text3)', marginTop: 6 }}>
          Click to switch role
        </div>
      </div>
    </aside>
  );
}