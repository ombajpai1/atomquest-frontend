import React, { useContext, useEffect, useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { AuthContext } from '../AuthContext';
import { LayoutDashboard, Target, Activity, Users, Settings, LogOut, Download, AlertTriangle, Moon, Sun } from 'lucide-react';
import api from '../api';

export default function Sidebar() {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const [escalationCount, setEscalationCount] = useState(0);
  
  // Theme state
  const [theme, setTheme] = useState(localStorage.getItem('theme') || 'light');

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => prev === 'light' ? 'dark' : 'light');
  };

  useEffect(() => {
    if (user?.role === 'admin') {
      fetchEscalations();
    }
  }, [user]);

  const fetchEscalations = async () => {
    try {
      const res = await api.get('/admin/escalations/?resolved=false');
      setEscalationCount(res.data.length);
    } catch (err) {}
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const NavItem = ({ to, icon: Icon, label, badge }) => (
    <NavLink 
      to={to} 
      end={to === '/manager' || to === '/dashboard'}
      style={({ isActive }) => ({
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        padding: '7px 10px',
        borderRadius: 'var(--radius-md)',
        fontSize: '13px',
        color: isActive ? 'var(--text-primary)' : 'var(--text-secondary)',
        background: isActive ? 'var(--bg-active)' : 'transparent',
        fontWeight: isActive ? 500 : 400,
        textDecoration: 'none',
        marginBottom: '2px'
      })}
      className="nav-link"
    >
      <Icon size={16} />
      {label}
      {badge > 0 && (
        <span style={{ 
          fontSize: '10px', 
          background: 'var(--red-bg)', 
          color: 'var(--red)', 
          borderRadius: '10px', 
          padding: '1px 6px', 
          marginLeft: 'auto' 
        }}>
          {badge}
        </span>
      )}
    </NavLink>
  );

  const SectionLabel = ({ children }) => (
    <div style={{
      fontSize: '10px',
      textTransform: 'uppercase',
      letterSpacing: '0.08em',
      color: 'var(--text-tertiary)',
      padding: '14px 14px 4px',
      fontWeight: 500
    }}>
      {children}
    </div>
  );

  return (
    <aside style={{
      width: 'var(--sidebar-width)',
      background: 'var(--bg-surface)',
      borderRight: '1px solid var(--border)',
      display: 'flex',
      flexDirection: 'column',
      flexShrink: 0
    }}>
      {/* Logo */}
      <div style={{ padding: '16px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: '10px' }}>
        <div style={{ width: 28, height: 28, background: 'var(--accent)', borderRadius: 7, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <span style={{ color: 'var(--accent-text)', fontSize: 11, fontWeight: 500 }}>AQ</span>
        </div>
        <div>
          <div style={{ fontSize: 13, fontWeight: 500, color: 'var(--text-primary)' }}>AtomQuest</div>
          <div style={{ fontSize: 11, color: 'var(--text-secondary)' }}>Goal Portal</div>
        </div>
      </div>

      <div style={{ padding: '8px', overflowY: 'auto', flex: 1 }}>
        <SectionLabel>Employee</SectionLabel>
        <NavItem to="/dashboard" icon={LayoutDashboard} label="Dashboard" />
        <NavItem to="/goals/new" icon={Target} label="New Goal" />

        {(user?.role === 'manager' || user?.role === 'admin') && (
          <>
            <SectionLabel>Manager</SectionLabel>
            <NavItem to="/manager" icon={Users} label="Team Overview" />
          </>
        )}

        {user?.role === 'admin' && (
          <>
            <SectionLabel>Admin</SectionLabel>
            <NavItem to="/admin" icon={Settings} label="Admin Console" badge={escalationCount} />
          </>
        )}
      </div>

      {/* User chip */}
      <div style={{ padding: '12px', borderTop: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: '8px' }}>
        <div style={{ width: 32, height: 32, borderRadius: '50%', background: 'var(--bg-hover)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 500 }}>
          {user?.name?.charAt(0) || 'U'}
        </div>
        <div style={{ flex: 1, overflow: 'hidden' }}>
          <div style={{ fontSize: 13, fontWeight: 500, whiteSpace: 'nowrap', textOverflow: 'ellipsis', overflow: 'hidden' }}>{user?.name}</div>
          <div style={{ fontSize: 11, color: 'var(--text-secondary)', textTransform: 'capitalize' }}>{user?.role}</div>
        </div>
        
        <button onClick={toggleTheme} className="btn-icon" title="Toggle Theme">
          {theme === 'light' ? <Moon size={16} /> : <Sun size={16} />}
        </button>
        <button onClick={handleLogout} className="btn-icon" title="Logout">
          <LogOut size={16} />
        </button>
      </div>
    </aside>
  );
}
