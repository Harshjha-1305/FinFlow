import React from 'react';

export default function SavingToast({ visible }) {
  if (!visible) return null;
  return (
    <div style={{
      position: 'fixed', bottom: 24, right: 24,
      background: 'var(--bg3)', border: '1px solid var(--border2)',
      borderRadius: 10, padding: '10px 18px',
      display: 'flex', alignItems: 'center', gap: 10,
      fontSize: 13, color: 'var(--text2)',
      animation: 'fadeInUp 0.2s ease both',
      zIndex: 200, boxShadow: '0 4px 24px rgba(0,0,0,0.4)',
    }}>
      <div style={{
        width: 14, height: 14, borderRadius: '50%',
        border: '2px solid var(--accent)',
        borderTopColor: 'transparent',
        animation: 'spin 0.7s linear infinite',
      }} />
      Saving...
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}