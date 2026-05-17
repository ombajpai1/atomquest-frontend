import React from 'react';

export default function StatCard({ label, value, sub, subColor = 'default' }) {
  return (
    <div style={{
      background: 'var(--bg-surface)',
      border: '1px solid var(--border)',
      borderRadius: 'var(--radius-lg)',
      padding: '14px 16px'
    }}>
      <div style={{ fontSize: 11, color: 'var(--text-secondary)', marginBottom: 6 }}>{label}</div>
      <div style={{ fontSize: 22, fontWeight: 500, color: 'var(--text-primary)', lineHeight: 1 }}>{value}</div>
      {sub && (
        <div style={{ 
          fontSize: 11, 
          color: subColor === 'green' ? 'var(--green)' : subColor === 'red' ? 'var(--red)' : subColor === 'amber' ? 'var(--amber)' : 'var(--text-secondary)', 
          marginTop: 4 
        }}>
          {sub}
        </div>
      )}
    </div>
  );
}
