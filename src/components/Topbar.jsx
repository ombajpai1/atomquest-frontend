import React from 'react';
import { useLocation } from 'react-router-dom';

export default function Topbar() {
  const location = useLocation();
  const currentYear = new Date().getFullYear();
  
  let pageTitle = "Dashboard";
  if (location.pathname.includes('/goals/new')) pageTitle = "New Goal";
  else if (location.pathname.includes('/goals/edit')) pageTitle = "Edit Goal";
  else if (location.pathname.includes('/manager/sheet')) pageTitle = "Review Goal Sheet";
  else if (location.pathname.includes('/manager')) pageTitle = "Team Overview";
  else if (location.pathname.includes('/admin')) pageTitle = "Admin Console";
  else if (location.pathname.includes('/checkin')) pageTitle = "Quarterly Check-in";

  return (
    <header style={{
      height: 'var(--topbar-height)',
      background: 'var(--bg-surface)',
      borderBottom: '1px solid var(--border)',
      display: 'flex',
      alignItems: 'center',
      padding: '0 24px',
      gap: '12px',
      flexShrink: 0
    }}>
      <span style={{ fontSize: 14, fontWeight: 500, color: 'var(--text-primary)' }}>{pageTitle}</span>

      <span style={{ fontSize: 12, color: 'var(--text-tertiary)', background: 'var(--bg-hover)', padding: '3px 8px', borderRadius: 'var(--radius-sm)' }}>
        FY {currentYear} · Q1
      </span>

      <div style={{ marginLeft: 'auto', display: 'flex', gap: '8px' }}>
        {/* Contextual actions could go here */}
      </div>
    </header>
  );
}
