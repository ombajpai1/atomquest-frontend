import React from 'react';

export default function ProgressBar({ score, showText = true }) {
  const percent = Math.min(Math.max(score || 0, 0), 100);
  const autoColor = percent >= 80 ? 'var(--green)' : percent >= 50 ? 'var(--amber)' : 'var(--red)';

  return (
    <div style={{ width: '100%', minWidth: '80px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
      <div style={{
        width: '100%',
        height: '4px',
        background: 'var(--bg-hover)',
        borderRadius: '2px',
        overflow: 'hidden'
      }}>
        <div style={{
          height: '100%',
          width: `${percent}%`,
          background: autoColor,
          borderRadius: '2px',
          transition: 'width 0.3s ease-in-out'
        }} />
      </div>
      {showText && (
        <div style={{ fontSize: '11px', color: 'var(--text-secondary)', textAlign: 'right' }}>
          {percent.toFixed(0)}%
        </div>
      )}
    </div>
  );
}
