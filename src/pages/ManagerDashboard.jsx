import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';
import StatCard from '../components/StatCard';
import StatusPill from '../components/StatusPill';
import PageHeader from '../components/PageHeader';
import { Users } from 'lucide-react';

export default function ManagerDashboard() {
  const [sheets, setSheets] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const currentYear = new Date().getFullYear();

  useEffect(() => {
    fetchSheets();
  }, []);

  const fetchSheets = async () => {
    try {
      const res = await api.get(`/manager/team-sheets?cycle_year=${currentYear}`);
      setSheets(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div>Loading...</div>;

  const pendingApprovals = sheets.filter(s => s.status === 'submitted').length;
  const totalReports = sheets.length;

  return (
    <div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px', marginBottom: '24px' }}>
        <StatCard label="Total Reports" value={totalReports} />
        <StatCard 
          label="Pending Approvals" 
          value={pendingApprovals} 
          sub={pendingApprovals > 0 ? 'Requires action' : 'All caught up'} 
          subColor={pendingApprovals > 0 ? 'amber' : 'green'} 
        />
        <StatCard label="Team Avg Progress" value="-" sub="Data not available" />
      </div>

      <PageHeader title="Team Goal Sheets" />

      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>Employee ID</th>
              <th>Goals</th>
              <th>Sheet Status</th>
              <th>Submitted At</th>
              <th style={{ textAlign: 'right' }}>Action</th>
            </tr>
          </thead>
          <tbody>
            {sheets.length === 0 ? (
              <tr>
                <td colSpan="5" style={{ textAlign: 'center', padding: '32px 14px', color: 'var(--text-tertiary)' }}>No team sheets found for this year.</td>
              </tr>
            ) : (
              sheets.map(sheet => (
                <tr key={sheet.id}>
                  <td>Emp #{sheet.employee_id}</td>
                  <td>{sheet.goals?.length || 0} goals</td>
                  <td>
                    <StatusPill status={sheet.status} />
                  </td>
                  <td style={{ color: 'var(--text-secondary)' }}>
                    {sheet.submitted_at ? new Date(sheet.submitted_at).toLocaleDateString() : '—'}
                  </td>
                  <td style={{ textAlign: 'right' }}>
                    <button 
                      onClick={() => navigate(`/manager/sheet/${sheet.id}`)} 
                      className="btn-ghost" 
                      style={{ padding: '4px 8px' }}
                    >
                      Review →
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
