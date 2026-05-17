import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api';
import StatCard from '../components/StatCard';
import GoalRow from '../components/GoalRow';
import EmptyState from '../components/EmptyState';
import PageHeader from '../components/PageHeader';
import { Target, Plus } from 'lucide-react';

export default function EmployeeDashboard() {
  const [sheet, setSheet] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const currentYear = new Date().getFullYear();

  useEffect(() => {
    fetchSheet();
  }, []);

  const fetchSheet = async () => {
    try {
      const res = await api.get(`/goals/my-sheet?cycle_year=${currentYear}`);
      setSheet(res.data);
    } catch (err) {
      if (err.response?.status === 404) {
        setSheet(null);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async () => {
    const totalWt = sheet?.goals.reduce((acc, g) => acc + g.weightage, 0) || 0;
    if (totalWt !== 100) {
      alert(`Total weightage must be exactly 100%. Currently it is ${totalWt}%.`);
      return;
    }
    try {
      await api.put(`/goals/sheet/${sheet.id}/submit`);
      fetchSheet();
    } catch (err) {
      alert(err.response?.data?.detail || 'Submission failed');
    }
  };

  if (loading) return <div>Loading...</div>;

  const totalWt = sheet?.goals.reduce((acc, g) => acc + g.weightage, 0) || 0;
  const isDraft = !sheet || sheet.status === 'draft' || sheet.status === 'rework';

  // We need to fetch progress for Employee dashboard goals. 
  // Wait, EmployeeDashboard didn't have progress fetching originally, it just showed goals.
  // Actually, there's an endpoint: `/goals/my-sheet/progress` which gives score for each goal.
  // But let's just stick to what we know works: `/goals/my-sheet` returns the sheet with goals.

  return (
    <div>
      {sheet?.status === 'rework' && (
        <div style={{ background: 'var(--amber-bg)', border: '1px solid var(--amber)', borderRadius: 'var(--radius-lg)', padding: '12px 16px', marginBottom: 20, display: 'flex', alignItems: 'center', gap: 10 }}>
          <span style={{ fontSize: 13, color: 'var(--amber)', fontWeight: 500 }}>Sheet returned for revision</span>
          <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>Please review and resubmit your goals.</span>
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px', marginBottom: '24px' }}>
        <StatCard label="Total Goals" value={sheet?.goals?.length || 0} sub="Maximum 8 allowed" />
        <StatCard 
          label="Weightage Used" 
          value={`${totalWt}%`} 
          sub={totalWt === 100 ? 'Perfectly allocated' : `${100 - totalWt}% remaining`} 
          subColor={totalWt === 100 ? 'green' : 'amber'} 
        />
        <StatCard label="Sheet Status" value={sheet ? sheet.status.charAt(0).toUpperCase() + sheet.status.slice(1) : 'Not Started'} />
      </div>

      <PageHeader 
        title={`My Goals (${currentYear})`}
        actions={
          <>
            {isDraft && (
              <button onClick={() => navigate('/goals/new')} className="btn-ghost">
                <Plus size={16} /> Add Goal
              </button>
            )}
            {isDraft && sheet?.goals?.length > 0 && (
              <button onClick={handleSubmit} className="btn-primary">
                Submit Sheet →
              </button>
            )}
            {sheet?.status === 'approved' && (
              <button onClick={() => navigate(`/checkin/${sheet.id}`)} className="btn-primary">
                Quarterly Check-in →
              </button>
            )}
          </>
        }
      />

      {(!sheet || sheet.goals.length === 0) ? (
        <EmptyState 
          icon={Target} 
          title="No goals set yet" 
          description="Start planning your year by adding your first goal."
          actionLabel="Create First Goal"
          onAction={() => navigate('/goals/new')}
        />
      ) : (
        <div className="flex-col">
          {sheet.goals.map(goal => (
            <GoalRow key={goal.id} goal={goal} status={goal.status}>
              {isDraft && (
                <button className="btn-ghost" style={{ padding: '4px 8px' }} onClick={() => navigate(`/goals/edit/${goal.id}`)}>
                  Edit
                </button>
              )}
            </GoalRow>
          ))}
        </div>
      )}
    </div>
  );
}
