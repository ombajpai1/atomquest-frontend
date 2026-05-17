import React, { useState, useEffect, useContext } from 'react';
import { useParams } from 'react-router-dom';
import api from '../api';
import { AuthContext } from '../AuthContext';
import PageHeader from '../components/PageHeader';
import ProgressBar from '../components/ProgressBar';

export default function CheckinPage() {
  const { sheetId } = useParams();
  const { user } = useContext(AuthContext);
  const [sheet, setSheet] = useState(null);
  const [activeQ, setActiveQ] = useState('Q1');
  const [achievements, setAchievements] = useState({});
  const [managerComment, setManagerComment] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchData();
  }, [sheetId]);

  const fetchData = async () => {
    try {
      const isManager = user.role === 'manager' || user.role === 'admin';
      const endpoint = isManager ? `/manager/sheet/${sheetId}` : `/goals/my-sheet?cycle_year=${new Date().getFullYear()}`;
      
      const sheetRes = await api.get(endpoint);
      setSheet(sheetRes.data);

      const allAchs = {};
      sheetRes.data.goals.forEach(g => {
        allAchs[g.id] = g.achievements || [];
      });
      setAchievements(allAchs);

      if (isManager) {
        setManagerComment(sheetRes.data.manager_comments?.[activeQ] || '');
      }

    } catch (err) {
      alert('Failed to load check-in data');
    } finally {
      setLoading(false);
    }
  };

  const isManager = user.role === 'manager' || user.role === 'admin';

  const handleSaveAchievement = async (goalId, achData) => {
    try {
      setSaving(true);
      await api.post(`/checkins/goal/${goalId}/achievements`, {
        quarter: activeQ,
        actual_value: achData.actual_value || 0,
        actual_date: achData.actual_date || null,
        status: achData.status || 'not_started'
      });
      fetchData(); // reload progress
    } catch (err) {
      alert(err.response?.data?.detail || 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveComment = async () => {
    try {
      setSaving(true);
      await api.post(`/checkins/sheet/${sheetId}/comment`, {
        quarter: activeQ,
        comment: managerComment
      });
      alert('Comment saved');
    } catch (err) {
      alert(err.response?.data?.detail || 'Failed to save comment');
    } finally {
      setSaving(false);
    }
  };

  const getAch = (goalId) => {
    return achievements[goalId]?.find(a => a.quarter === activeQ) || {};
  };

  if (loading) return <div>Loading...</div>;

  return (
    <div style={{ maxWidth: 800, margin: '0 auto' }}>
      <PageHeader 
        title={`Quarterly Check-in: Employee #${sheet?.employee_id}`}
        subtitle="Track progress and log actual achievements against goals."
      />

      {/* Pill tabs for Quarters */}
      <div style={{ display: 'flex', gap: 4, borderBottom: '1px solid var(--border)', marginBottom: 24 }}>
        {['Q1', 'Q2', 'Q3', 'Q4'].map(q => (
          <button 
            key={q}
            onClick={() => setActiveQ(q)}
            style={{
              padding: '10px 16px', fontSize: 13, border: 'none', background: 'transparent', cursor: 'pointer',
              borderBottom: activeQ === q ? '2px solid var(--accent)' : '2px solid transparent',
              color: activeQ === q ? 'var(--text-primary)' : 'var(--text-secondary)',
              fontWeight: activeQ === q ? 500 : 400
            }}
          >
            {q}
          </button>
        ))}
      </div>

      <div className="flex-col gap-4">
        {sheet?.goals?.map(goal => {
          const ach = getAch(goal.id);
          const currentActual = ach.actual_value || '';
          const currentStatus = ach.status || 'not_started';
          
          let progressScore = 0;
          if (goal.uom_type === 'min' || goal.uom_type === 'max') {
            if (goal.target_value && currentActual) {
               progressScore = (currentActual / goal.target_value) * 100;
               if (goal.uom_type === 'max') progressScore = 100 - progressScore;
            }
          }

          return (
            <div key={goal.id} className="card" style={{ padding: '16px 20px' }}>
              <div className="flex justify-between items-center mb-4">
                <div>
                  <h4 style={{ fontSize: 14, fontWeight: 500 }}>{goal.title}</h4>
                  <div style={{ fontSize: 11, color: 'var(--text-secondary)', marginTop: 4 }}>
                    Target: {goal.uom_type === 'timeline' ? goal.target_date : goal.target_value} · {goal.uom_type.toUpperCase()}
                  </div>
                </div>
                <div style={{ width: 120 }}>
                  <ProgressBar score={progressScore} />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr auto', gap: 16, alignItems: 'end' }}>
                {goal.uom_type === 'timeline' ? (
                  <>
                    <div className="form-group" style={{ marginBottom: 0 }}>
                      <label className="form-label">Status</label>
                      <select 
                        disabled={isManager}
                        value={currentStatus}
                        onChange={e => handleSaveAchievement(goal.id, { ...ach, status: e.target.value })}
                      >
                        <option value="not_started">Not Started</option>
                        <option value="on_track">On Track</option>
                        <option value="at_risk">At Risk</option>
                        <option value="completed">Completed</option>
                      </select>
                    </div>
                    <div className="form-group" style={{ marginBottom: 0 }}>
                      <label className="form-label">Actual Date</label>
                      <input 
                        type="date" 
                        disabled={isManager}
                        value={ach.actual_date || ''}
                        onChange={e => handleSaveAchievement(goal.id, { ...ach, actual_date: e.target.value, status: currentStatus })}
                      />
                    </div>
                  </>
                ) : (
                  <>
                    <div className="form-group" style={{ marginBottom: 0 }}>
                      <label className="form-label">Actual Value</label>
                      <input 
                        type="number" 
                        disabled={isManager}
                        value={currentActual}
                        onChange={e => handleSaveAchievement(goal.id, { ...ach, actual_value: parseFloat(e.target.value) || 0, status: 'on_track' })}
                      />
                    </div>
                    <div />
                  </>
                )}
                
                {!isManager && (
                  <button className="btn-primary" onClick={() => handleSaveAchievement(goal.id, ach)} disabled={saving} style={{ padding: '8px 16px' }}>
                    Save
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {isManager && (
        <div className="card mt-6">
          <h4 style={{ fontSize: 14, fontWeight: 500, marginBottom: 12 }}>Manager Check-in Comment ({activeQ})</h4>
          <textarea
            rows={3}
            placeholder="Add your observations for this quarter..."
            value={managerComment}
            onChange={e => setManagerComment(e.target.value)}
            style={{ marginBottom: 12 }}
          />
          <div className="flex justify-end">
            <button className="btn-primary" onClick={handleSaveComment} disabled={saving}>Save Comment →</button>
          </div>
        </div>
      )}
    </div>
  );
}
