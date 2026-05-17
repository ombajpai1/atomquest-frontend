import React from 'react';
import ProgressBar from './ProgressBar';
import StatusPill from './StatusPill';

export default function GoalRow({ goal, score, status, children }) {
  // Determine dot color based on progress if available, else gray
  const percent = score !== undefined ? Math.min(Math.max(score, 0), 100) : 0;
  const dotColor = score !== undefined 
    ? (percent >= 80 ? 'var(--green)' : percent >= 50 ? 'var(--amber)' : 'var(--red)')
    : 'var(--text-tertiary)';

  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      gap: '12px',
      padding: '10px 14px',
      borderRadius: 'var(--radius-lg)',
      border: '1px solid var(--border)',
      background: 'var(--bg-surface)',
      marginBottom: '6px',
      transition: 'background 0.15s'
    }}
    className="goal-row"
    >
      <div style={{
        width: '8px',
        height: '8px',
        borderRadius: '50%',
        background: dotColor,
        flexShrink: 0
      }} />
      
      <div style={{ flex: 1, overflow: 'hidden' }}>
        <div style={{ fontSize: '13px', fontWeight: 500, color: 'var(--text-primary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
          {goal.title}
        </div>
        <div style={{ fontSize: '11px', color: 'var(--text-secondary)', marginTop: '2px' }}>
          {goal.thrust_area} · {goal.uom_type.toUpperCase()} · Target: {goal.uom_type === 'timeline' ? goal.target_date : goal.target_value} · Wt: {goal.weightage}%
        </div>
      </div>

      {(score !== undefined || status) && (
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px', flexShrink: 0 }}>
          {score !== undefined && (
            <div style={{ width: '80px' }}>
              <ProgressBar score={score} />
            </div>
          )}
          {status && <StatusPill status={status} />}
        </div>
      )}
      
      {children && (
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginLeft: '8px' }}>
          {children}
        </div>
      )}
    </div>
  );
}
