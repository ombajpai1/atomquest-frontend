import React, { useState, useEffect } from 'react';
import api from '../api';
import PageHeader from '../components/PageHeader';
import StatusPill from '../components/StatusPill';

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState('users');

  // Pill tabs data
  const tabs = [
    { key: 'users', label: 'Users' },
    { key: 'config', label: 'Cycle Config' },
    { key: 'import', label: 'Bulk Import' },
    { key: 'escalations', label: 'Escalations' },
    { key: 'reports', label: 'Reports' }
  ];

  return (
    <div>
      <PageHeader title="Admin Console" subtitle="Manage users, system configurations, and data." />

      <div style={{ display: 'flex', gap: 4, borderBottom: '1px solid var(--border)', marginBottom: 24 }}>
        {tabs.map(tab => (
          <button 
            key={tab.key} 
            onClick={() => setActiveTab(tab.key)} 
            style={{
              padding: '10px 14px', fontSize: 13, border: 'none', background: 'transparent', cursor: 'pointer',
              borderBottom: activeTab === tab.key ? '2px solid var(--accent)' : '2px solid transparent',
              color: activeTab === tab.key ? 'var(--text-primary)' : 'var(--text-secondary)',
              fontWeight: activeTab === tab.key ? 500 : 400
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="card">
        {activeTab === 'users' && <UsersTab />}
        {activeTab === 'config' && <ConfigTab />}
        {activeTab === 'import' && <BulkImportTab />}
        {activeTab === 'escalations' && <EscalationsTab />}
        {activeTab === 'reports' && <ReportsTab />}
      </div>
    </div>
  );
}

// ----------------------------------------------------
// TABS COMPONENTS
// ----------------------------------------------------

function UsersTab() {
  const [users, setUsers] = useState([]);
  
  useEffect(() => {
    api.get('/admin/users').then(res => setUsers(res.data)).catch(console.error);
  }, []);

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h3 style={{ fontSize: 14, fontWeight: 500 }}>System Users</h3>
        <button className="btn-primary">Add User</button>
      </div>
      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Name</th>
              <th>Email</th>
              <th>Role</th>
              <th>Dept</th>
            </tr>
          </thead>
          <tbody>
            {users.map(u => (
              <tr key={u.id}>
                <td>{u.id}</td>
                <td style={{ fontWeight: 500 }}>{u.name}</td>
                <td>{u.email}</td>
                <td><span style={{ textTransform: 'capitalize', fontSize: 11, background: 'var(--bg-hover)', padding: '2px 6px', borderRadius: 4 }}>{u.role}</span></td>
                <td>{u.department || '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function ConfigTab() {
  const [config, setConfig] = useState(null);
  useEffect(() => {
    api.get(`/admin/cycle-config/${new Date().getFullYear()}`).then(res => setConfig(res.data)).catch(console.error);
  }, []);

  if (!config) return <div>Loading...</div>;

  return (
    <div style={{ maxWidth: 400 }}>
      <h3 style={{ fontSize: 14, fontWeight: 500, marginBottom: 16 }}>Cycle Configuration ({config.cycle_year})</h3>
      
      <div className="form-group">
        <label className="form-label">Goal Setting Open Date</label>
        <input type="date" defaultValue={config.goal_setting_open} />
      </div>
      <div className="form-group">
        <label className="form-label">Q1 Check-in Open</label>
        <input type="date" defaultValue={config.q1_open} />
      </div>
      <div className="form-group">
        <label className="form-label">Q2 Check-in Open</label>
        <input type="date" defaultValue={config.q2_open} />
      </div>
      <div className="form-group">
        <label className="form-label">Q3 Check-in Open</label>
        <input type="date" defaultValue={config.q3_open} />
      </div>
      <div className="form-group">
        <label className="form-label">Q4 Check-in Open</label>
        <input type="date" defaultValue={config.q4_open} />
      </div>

      <button className="btn-primary mt-4">Save Configuration</button>
    </div>
  );
}

function BulkImportTab() {
  const [file, setFile] = useState(null);
  const [results, setResults] = useState(null);

  const handleDownloadTemplate = async () => {
    try {
      const res = await api.get('/admin/bulk-import-template', { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'goal_import_template.csv');
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err) {
      alert('Download failed');
    }
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) return;
    const formData = new FormData();
    formData.append('file', file);
    formData.append('cycle_year', new Date().getFullYear());

    try {
      const res = await api.post('/admin/bulk-import-goals', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setResults(res.data);
    } catch (err) {
      alert(err.response?.data?.detail || 'Upload failed');
    }
  };

  return (
    <div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24, marginBottom: 32 }}>
        <div style={{ padding: 24, border: '1px dashed var(--border-strong)', borderRadius: 'var(--radius-lg)', textAlign: 'center' }}>
          <h4 style={{ fontSize: 13, fontWeight: 500, marginBottom: 8 }}>Step 1: Download Template</h4>
          <p style={{ fontSize: 12, color: 'var(--text-secondary)', marginBottom: 16 }}>Use the standard CSV structure to prepare your bulk upload.</p>
          <button onClick={handleDownloadTemplate} className="btn-ghost">↓ Download goal_import_template.csv</button>
        </div>

        <div style={{ padding: 24, border: '1px dashed var(--border-strong)', borderRadius: 'var(--radius-lg)', textAlign: 'center' }}>
          <h4 style={{ fontSize: 13, fontWeight: 500, marginBottom: 8 }}>Step 2: Upload Filled CSV</h4>
          <form onSubmit={handleUpload} className="flex-col items-center gap-3 mt-4">
            <input 
              type="file" 
              accept=".csv" 
              onChange={e => setFile(e.target.files[0])}
              style={{ width: 'auto', border: 'none', background: 'transparent' }}
            />
            <button type="submit" className="btn-primary" disabled={!file}>Upload & Import</button>
          </form>
        </div>
      </div>

      {results && (
        <div>
          <h4 style={{ fontSize: 14, fontWeight: 500, marginBottom: 12 }}>
            {results.imported} imported · {results.failed.length} failed
          </h4>
          {results.failed.length > 0 && (
            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>Row</th>
                    <th>Employee</th>
                    <th>Status</th>
                    <th>Details</th>
                  </tr>
                </thead>
                <tbody>
                  {results.failed.map((f, i) => (
                    <tr key={i}>
                      <td>{f.row}</td>
                      <td>{f.employee}</td>
                      <td style={{ color: 'var(--red)' }}>Failed</td>
                      <td style={{ color: 'var(--text-secondary)' }}>{f.reason}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function EscalationsTab() {
  const [alerts, setAlerts] = useState([]);
  const [activeSubTab, setActiveSubTab] = useState('active'); // active | resolved

  useEffect(() => {
    fetchAlerts();
  }, [activeSubTab]);

  const fetchAlerts = async () => {
    try {
      const res = await api.get(`/admin/escalations/?resolved=${activeSubTab === 'resolved'}`);
      setAlerts(res.data);
    } catch (err) {}
  };

  const handleResolve = async (alertId) => {
    try {
      await api.put(`/admin/escalations/${alertId}/resolve`);
      fetchAlerts();
    } catch (err) {
      alert('Failed to resolve alert');
    }
  };

  const runCheck = async () => {
    try {
      await api.post('/admin/escalations/run-check');
      fetchAlerts();
      alert('Check completed');
    } catch (err) {}
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <div style={{ display: 'flex', gap: 8 }}>
          <button onClick={() => setActiveSubTab('active')} className={activeSubTab === 'active' ? 'btn-primary' : 'btn-ghost'}>Active</button>
          <button onClick={() => setActiveSubTab('resolved')} className={activeSubTab === 'resolved' ? 'btn-primary' : 'btn-ghost'}>Resolved</button>
        </div>
        <button onClick={runCheck} className="btn-ghost">Run Check Now</button>
      </div>

      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>Type</th>
              <th>Employee ID</th>
              <th>Escalated To</th>
              <th>Reason</th>
              <th>Created At</th>
              {activeSubTab === 'active' && <th style={{ textAlign: 'right' }}>Action</th>}
            </tr>
          </thead>
          <tbody>
            {alerts.length === 0 ? (
              <tr><td colSpan="6" style={{ textAlign: 'center', padding: '32px' }}>No escalations found.</td></tr>
            ) : (
              alerts.map(a => (
                <tr key={a.id} style={{ opacity: activeSubTab === 'resolved' ? 0.6 : 1 }}>
                  <td><StatusPill status={a.escalation_type === 'approval_overdue' ? 'rework' : 'submitted'} /></td>
                  <td>{a.employee_id}</td>
                  <td>{a.manager_id}</td>
                  <td style={{ color: 'var(--text-secondary)' }}>{a.reason}</td>
                  <td style={{ color: 'var(--text-tertiary)' }}>{new Date(a.created_at).toLocaleDateString()}</td>
                  {activeSubTab === 'active' && (
                    <td style={{ textAlign: 'right' }}>
                      <button onClick={() => handleResolve(a.id)} className="btn-ghost" style={{ padding: '4px 8px' }}>Resolve</button>
                    </td>
                  )}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function ReportsTab() {
  const [data, setData] = useState([]);
  
  useEffect(() => {
    api.get(`/reports/completion?cycle_year=${new Date().getFullYear()}`).then(res => setData(res.data)).catch(console.error);
  }, []);

  const handleExport = async () => {
    try {
      const res = await api.get(`/reports/export?cycle_year=${new Date().getFullYear()}`, { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `completion_report_${new Date().getFullYear()}.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err) {
      alert('Export failed');
    }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h3 style={{ fontSize: 14, fontWeight: 500 }}>Completion Dashboard</h3>
        <button onClick={handleExport} className="btn-primary">↓ Export CSV</button>
      </div>

      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>Employee</th>
              <th>Status</th>
              <th>Total Weightage</th>
              <th>Q1 Progress</th>
              <th>Q2 Progress</th>
              <th>Q3 Progress</th>
              <th>Q4 Progress</th>
            </tr>
          </thead>
          <tbody>
            {data.map((row, i) => (
              <tr key={i}>
                <td style={{ fontWeight: 500 }}>{row.employee_name}</td>
                <td><StatusPill status={row.status} /></td>
                <td>{row.total_weightage}%</td>
                <td>{row.q1_progress?.toFixed(1) || 0}%</td>
                <td>{row.q2_progress?.toFixed(1) || 0}%</td>
                <td>{row.q3_progress?.toFixed(1) || 0}%</td>
                <td>{row.q4_progress?.toFixed(1) || 0}%</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
