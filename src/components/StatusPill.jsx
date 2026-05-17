import React from 'react';

const config = {
  approved:    { bg: 'var(--green-bg)',  color: 'var(--green)',  label: 'Approved' },
  draft:       { bg: 'var(--bg-hover)',  color: 'var(--text-secondary)', label: 'Draft' },
  submitted:   { bg: 'var(--blue-bg)',   color: 'var(--blue)',   label: 'Submitted' },
  rework:      { bg: 'var(--amber-bg)',  color: 'var(--amber)',  label: 'Rework' },
  on_track:    { bg: 'var(--green-bg)',  color: 'var(--green)',  label: 'On track' },
  at_risk:     { bg: 'var(--amber-bg)',  color: 'var(--amber)',  label: 'At risk' },
  completed:   { bg: 'var(--green-bg)',  color: 'var(--green)',  label: 'Completed' },
  not_started: { bg: 'var(--bg-hover)',  color: 'var(--text-secondary)', label: 'Not started' },
};

export default function StatusPill({ status }) {
  const styleConf = config[status?.toLowerCase()] || config.not_started;
  
  return (
    <span style={{
      fontSize: '11px',
      padding: '3px 8px',
      borderRadius: '20px',
      fontWeight: 500,
      background: styleConf.bg,
      color: styleConf.color,
      whiteSpace: 'nowrap'
    }}>
      {styleConf.label}
    </span>
  );
}
