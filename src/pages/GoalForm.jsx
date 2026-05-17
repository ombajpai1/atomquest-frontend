import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../api';
import PageHeader from '../components/PageHeader';

export default function GoalForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const currentYear = new Date().getFullYear();

  const [formData, setFormData] = useState({
    thrust_area: 'Revenue',
    title: '',
    description: '',
    uom_type: 'min',
    target_value: '',
    target_date: '',
    weightage: ''
  });

  const [totalWeightage, setTotalWeightage] = useState(0);

  useEffect(() => {
    fetchSheetContext();
    if (id) {
      fetchGoal();
    }
  }, [id]);

  const fetchSheetContext = async () => {
    try {
      const res = await api.get(`/goals/my-sheet?cycle_year=${currentYear}`);
      if (res.data) {
        const currentTotal = res.data.goals.reduce((acc, g) => acc + g.weightage, 0);
        setTotalWeightage(currentTotal);
      }
    } catch (err) {}
  };

  const fetchGoal = async () => {
    try {
      const res = await api.get(`/goals/my-sheet?cycle_year=${currentYear}`);
      const goal = res.data.goals.find(g => g.id === parseInt(id));
      if (goal) {
        setFormData({
          thrust_area: goal.thrust_area,
          title: goal.title,
          description: goal.description,
          uom_type: goal.uom_type,
          target_value: goal.target_value || '',
          target_date: goal.target_date || '',
          weightage: goal.weightage
        });
        // Adjust total weightage to exclude current goal
        setTotalWeightage(prev => prev - goal.weightage);
      }
    } catch (err) {}
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = { ...formData, target_value: parseFloat(formData.target_value) || 0, weightage: parseFloat(formData.weightage) || 0 };

    if (totalWeightage + payload.weightage > 100) {
      alert(`Cannot add ${payload.weightage}%. It would exceed 100%.`);
      return;
    }

    try {
      if (id) {
        await api.put(`/goals/goal/${id}`, payload);
      } else {
        await api.post(`/goals/my-sheet?cycle_year=${currentYear}`, payload);
      }
      navigate('/dashboard');
    } catch (err) {
      alert(err.response?.data?.detail || 'Failed to save goal');
    }
  };

  const handleDelete = async () => {
    if (window.confirm('Delete this goal?')) {
      try {
        await api.delete(`/goals/goal/${id}`);
        navigate('/dashboard');
      } catch (err) {
        alert('Failed to delete goal');
      }
    }
  };

  const remaining = 100 - totalWeightage;
  const projected = totalWeightage + (parseFloat(formData.weightage) || 0);

  return (
    <div style={{ maxWidth: 560, margin: '0 auto' }}>
      <PageHeader 
        title={id ? "Edit Goal" : "Create New Goal"} 
        subtitle="Define clear, measurable objectives aligned with your thrust area."
      />

      <div className="card">
        <form onSubmit={handleSubmit}>
          
          <div className="form-group">
            <label className="form-label">Thrust Area</label>
            <select 
              value={formData.thrust_area} 
              onChange={e => setFormData({...formData, thrust_area: e.target.value})}
              required
            >
              <option value="Revenue">Revenue</option>
              <option value="Operations">Operations</option>
              <option value="Customer">Customer</option>
              <option value="People">People</option>
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Goal Title</label>
            <input 
              type="text" 
              required 
              placeholder="e.g., Increase Q3 Sales"
              value={formData.title} 
              onChange={e => setFormData({...formData, title: e.target.value})} 
            />
          </div>

          <div className="form-group">
            <label className="form-label">Description</label>
            <textarea 
              rows="3" 
              placeholder="Provide more context..."
              value={formData.description} 
              onChange={e => setFormData({...formData, description: e.target.value})} 
            />
          </div>

          <div className="form-group">
            <label className="form-label">Unit of Measure (UoM)</label>
            <div style={{ display: 'flex', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', overflow: 'hidden' }}>
              {['min', 'max', 'timeline', 'zero'].map(type => (
                <button 
                  key={type} 
                  type="button"
                  onClick={() => setFormData({...formData, uom_type: type})} 
                  style={{
                    flex: 1, padding: '7px 0', fontSize: 13, border: 'none', cursor: 'pointer',
                    background: formData.uom_type === type ? 'var(--accent)' : 'transparent',
                    color: formData.uom_type === type ? '#fff' : 'var(--text-secondary)',
                    borderRight: type !== 'zero' ? '1px solid var(--border)' : 'none',
                    transition: 'background 0.15s, color 0.15s'
                  }}
                >
                  {type.charAt(0).toUpperCase() + type.slice(1)}
                </button>
              ))}
            </div>
          </div>

          {formData.uom_type === 'timeline' ? (
            <div className="form-group">
              <label className="form-label">Target Date</label>
              <input 
                type="date" 
                required 
                value={formData.target_date} 
                onChange={e => setFormData({...formData, target_date: e.target.value})} 
              />
            </div>
          ) : (
            <div className="form-group">
              <label className="form-label">Target Value</label>
              <input 
                type="number" 
                required 
                placeholder="e.g., 10000"
                value={formData.target_value} 
                onChange={e => setFormData({...formData, target_value: e.target.value})} 
              />
            </div>
          )}

          <div className="form-group">
            <label className="form-label">Weightage (%)</label>
            <input 
              type="number" 
              min="10" 
              max={remaining}
              required 
              placeholder={`Max available: ${remaining}%`}
              value={formData.weightage} 
              onChange={e => setFormData({...formData, weightage: e.target.value})} 
            />
          </div>

          {/* Weightage summary bar */}
          <div style={{ background: 'var(--bg-page)', padding: '12px', borderRadius: 'var(--radius-md)', marginBottom: 24 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: 'var(--text-secondary)', marginBottom: 4 }}>
              <span>Used: {totalWeightage}%</span>
              <span>Projected: {projected}% / 100%</span>
            </div>
            <div style={{ width: '100%', height: 4, background: 'var(--border)', borderRadius: 2, display: 'flex', overflow: 'hidden' }}>
              <div style={{ width: `${totalWeightage}%`, background: 'var(--text-tertiary)' }} />
              <div style={{ width: `${projected - totalWeightage}%`, background: projected <= 100 ? 'var(--blue)' : 'var(--red)' }} />
            </div>
          </div>

          <div className="flex justify-between items-center">
            {id ? (
              <button type="button" onClick={handleDelete} className="btn-danger">Delete</button>
            ) : <div />}
            <div className="flex gap-2">
              <button type="button" onClick={() => navigate('/dashboard')} className="btn-ghost">Cancel</button>
              <button type="submit" className="btn-primary" disabled={projected > 100}>Save Goal →</button>
            </div>
          </div>
          
        </form>
      </div>
    </div>
  );
}
