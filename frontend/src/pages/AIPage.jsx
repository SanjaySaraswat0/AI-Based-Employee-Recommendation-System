import { useState, useEffect } from 'react';
import API from '../api/axios';
import AIRecommendation from '../components/AIRecommendation';
import toast from 'react-hot-toast';

export default function AIPage() {
  const [employees, setEmployees] = useState([]);
  const [selectedEmp, setSelectedEmp] = useState('');
  const [loading, setLoading] = useState(false);
  const [recommendation, setRecommendation] = useState('');
  const [isRanking, setIsRanking] = useState(false);
  const [activeEmployeeData, setActiveEmployeeData] = useState(null);

  useEffect(() => {
    API.get('/employees')
      .then(res => setEmployees(res.data.data))
      .catch(console.error);
  }, []);

  const handleGenerateIndividual = async () => {
    if (!selectedEmp) return toast.error('Please select an employee');
    
    setLoading(true);
    setRecommendation('');
    setIsRanking(false);
    
    const empData = employees.find(e => e._id === selectedEmp);
    setActiveEmployeeData(empData);

    try {
      const res = await API.post('/ai/recommend', { employeeId: selectedEmp });
      setRecommendation(res.data.recommendation);
      toast.success('AI recommendation generated!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to generate recommendation');
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateTeamRanking = async () => {
    setLoading(true);
    setRecommendation('');
    setIsRanking(true);
    setActiveEmployeeData(null);
    setSelectedEmp('');

    try {
      const res = await API.post('/ai/recommend', { allEmployees: true });
      setRecommendation(res.data.recommendation);
      toast.success('Team analysis complete!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to generate ranking');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page page-with-nav">
      <div className="section-header">
        <div>
          <h1 className="section-title">🤖 AI-Powered HR Insights</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '14px', marginTop: '4px' }}>
            Generate data-driven recommendations for promotions, training, and team rankings
          </p>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '24px' }}>
        {/* Individual Analysis Card */}
        <div className="card">
          <h2 style={{ fontSize: '18px', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            👤 Individual Analysis
          </h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '14px', marginBottom: '20px' }}>
            Select an employee to generate customized feedback, promotion readiness, and training suggestions.
          </p>
          
          <div className="form-group">
            <label>Select Employee</label>
            <select 
              className="form-control" 
              value={selectedEmp} 
              onChange={(e) => setSelectedEmp(e.target.value)}
            >
              <option value="">-- Choose an employee --</option>
              {employees.map(emp => (
                <option key={emp._id} value={emp._id}>
                  {emp.name} ({emp.department} - Score: {emp.performanceScore})
                </option>
              ))}
            </select>
          </div>
          
          <button 
            className="btn btn-primary" 
            style={{ width: '100%', justifyContent: 'center', marginTop: '12px' }}
            onClick={handleGenerateIndividual}
            disabled={loading}
          >
            {loading && !isRanking ? '⏳ Analyzing...' : '✨ Generate Insights'}
          </button>
        </div>

        {/* Team Analysis Card */}
        <div className="card">
          <h2 style={{ fontSize: '18px', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            📊 Team Ranking & Analytics
          </h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '14px', marginBottom: '20px' }}>
            Analyze the entire organization to identify top performers, skill gaps, and get team-wide recommendations.
          </p>
          
          <div style={{ padding: '16px', background: 'rgba(124,58,237,0.1)', borderRadius: '8px', border: '1px solid rgba(124,58,237,0.2)', marginBottom: '20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
              <span style={{ fontSize: '14px', color: 'var(--primary-l)' }}>Total Employees Available</span>
              <span style={{ fontWeight: 'bold' }}>{employees.length}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ fontSize: '14px', color: 'var(--primary-l)' }}>Departments</span>
              <span style={{ fontWeight: 'bold' }}>
                {[...new Set(employees.map(e => e.department))].length}
              </span>
            </div>
          </div>

          <button 
            className="btn btn-outline" 
            style={{ width: '100%', justifyContent: 'center' }}
            onClick={handleGenerateTeamRanking}
            disabled={loading || employees.length === 0}
          >
            {loading && isRanking ? '⏳ Processing Team Data...' : '🏆 Rank Entire Team'}
          </button>
        </div>
      </div>

      {loading && (
        <div style={{ textAlign: 'center', padding: '60px 20px' }}>
          <div className="spinner" style={{ margin: '0 auto 20px' }}></div>
          <p style={{ color: 'var(--primary-l)', fontWeight: 500 }}>
            {isRanking ? 'Analyzing organization performance...' : 'Generating personalized feedback...'}
          </p>
          <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginTop: '8px' }}>
            OpenRouter AI is processing the data
          </p>
        </div>
      )}

      {!loading && recommendation && (
        <AIRecommendation 
          recommendation={recommendation} 
          employee={activeEmployeeData} 
          isRanking={isRanking} 
        />
      )}
    </div>
  );
}
