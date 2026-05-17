import React from 'react';

export default function EmptyState({ icon: Icon, title, description, actionLabel, onAction }) {
  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '48px 24px',
      textAlign: 'center',
      background: 'var(--bg-surface)',
      border: '1px dashed var(--border-strong)',
      borderRadius: 'var(--radius-lg)'
    }}>
      {Icon && <Icon size={32} style={{ color: 'var(--text-tertiary)', marginBottom: 16 }} />}
      <h3 style={{ fontSize: 14, fontWeight: 500, marginBottom: 8 }}>{title}</h3>
      {description && <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 16 }}>{description}</p>}
      {actionLabel && onAction && (
        <button className="btn-primary" onClick={onAction}>{actionLabel}</button>
      )}
    </div>
  );
}
