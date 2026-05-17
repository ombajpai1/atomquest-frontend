import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api';
import PageHeader from '../components/PageHeader';

export default function GoalApproval() {
  const { sheetId } = useParams();
  const navigate = useNavigate();
  const [sheet, setSheet] = useState(null);
  const [loading, setLoading] = useState(true);
  
  // Rework Modal State
  const [showReworkModal, setShowReworkModal] = useState(false);
  const [remark, setRemark] = useState('');
  const [reworkLoading, setReworkLoading] = useState(false);

  useEffect(() => {
    fetchSheet();
  }, [sheetId]);

  const fetchSheet = async () => {
    try {
      const res = await api.get(`/manager/sheet/${sheetId}`);
      setSheet(res.data);
    } catch (err) {
      alert('Failed to load sheet');
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async () => {
    try {
      await api.put(`/manager/sheet/${sheetId}/approve`);
      navigate('/manager');
    } catch (err) {
      alert(err.response?.data?.detail || 'Approval failed');
    }
  };

  const handleReturn = async () => {
    if (!remark.trim()) {
      alert('Please provide a remark');
      return;
    }
    setReworkLoading(true);
    try {
      await api.put(`/manager/sheet/${sheetId}/return`, { remark });
      navigate('/manager');
    } catch (err) {
      alert(err.response?.data?.detail || 'Return failed');
      setReworkLoading(false);
    }
  };

  if (loading) return <div>Loading...</div>;
  if (!sheet) return <div>Sheet not found</div>;

  return (
    <div style={{ paddingBottom: '60px' }}>
      <button onClick={() => navigate('/manager')} className="btn-ghost" style={{ marginBottom: 16, padding: '4px 8px' }}>
        ← Back to Team Overview
      </button>

      <PageHeader 
        title={`Review Goal Sheet for Employee #${sheet.employee_id}`}
        subtitle={`Submitted at: ${sheet.submitted_at ? new Date(sheet.submitted_at).toLocaleString() : 'N/A'}`}
      />

      <div className="table-container mb-6">
        <table>
          <thead>
            <tr>
              <th>Thrust Area</th>
              <th>Goal Title</th>
              <th>Description</th>
              <th>UoM</th>
              <th>Target</th>
              <th>Weightage</th>
            </tr>
          </thead>
          <tbody>
            {sheet.goals?.map(goal => (
              <tr key={goal.id}>
                <td>{goal.thrust_area}</td>
                <td style={{ fontWeight: 500 }}>{goal.title}</td>
                <td style={{ color: 'var(--text-secondary)' }}>{goal.description}</td>
                <td><span style={{ textTransform: 'uppercase', fontSize: 11, background: 'var(--bg-hover)', padding: '2px 6px', borderRadius: 4 }}>{goal.uom_type}</span></td>
                <td>{goal.uom_type === 'timeline' ? goal.target_date : goal.target_value}</td>
                <td>{goal.weightage}%</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {sheet.status === 'submitted' && (
        <div style={{
          position: 'fixed', bottom: 0, left: 'var(--sidebar-width)', right: 0,
          background: 'var(--bg-surface)', borderTop: '1px solid var(--border)',
          padding: '12px 24px', display: 'flex', gap: 10, justifyContent: 'flex-end',
          zIndex: 40
        }}>
          <button onClick={() => setShowReworkModal(true)} className="btn-ghost" disabled={showReworkModal}>
            Return for rework
          </button>
          <button onClick={handleApprove} className="btn-primary" disabled={showReworkModal}>
            Approve sheet →
          </button>
        </div>
      )}

      {/* Inline Rework Modal Overlay */}
      {showReworkModal && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(0,0,0,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center',
          zIndex: 50
        }}>
          <div className="card" style={{ width: 400 }}>
            <h3 style={{ fontSize: 15, marginBottom: 8 }}>Return for Rework</h3>
            <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 16 }}>
              Provide constructive feedback. The employee will need to adjust and resubmit.
            </p>
            <textarea
              rows={4}
              placeholder="e.g., Please increase the target for Q3 Revenue..."
              value={remark}
              onChange={e => setRemark(e.target.value)}
              style={{ marginBottom: 16 }}
            />
            <div className="flex justify-end gap-2">
              <button onClick={() => setShowReworkModal(false)} className="btn-ghost" disabled={reworkLoading}>Cancel</button>
              <button onClick={handleReturn} className="btn-primary" disabled={reworkLoading || !remark.trim()}>
                {reworkLoading ? 'Returning...' : 'Send to Employee'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
