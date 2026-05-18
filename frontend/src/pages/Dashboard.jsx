import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import API from '../api/axios';
import { useAuth } from '../context/AuthContext';

export default function Dashboard() {
  const { user } = useAuth();
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    API.get('/employees')
      .then((res) => setEmployees(res.data.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const total = employees.length;
  const avgScore = total ? Math.round(employees.reduce((s, e) => s + e.performanceScore, 0) / total) : 0;
  const topPerformer = employees.reduce((best, e) => (!best || e.performanceScore > best.performanceScore ? e : best), null);
  const depts = [...new Set(employees.map((e) => e.department))].length;

  const byDept = employees.reduce((acc, e) => {
    acc[e.department] = (acc[e.department] || 0) + 1;
    return acc;
  }, {});

  const topEmployees = [...employees].sort((a, b) => b.performanceScore - a.performanceScore).slice(0, 5);

  const getScoreColor = (s) => s >= 75 ? 'var(--success)' : s >= 50 ? 'var(--warning)' : 'var(--danger)';
  const getScoreClass = (s) => s >= 75 ? 'score-high' : s >= 50 ? 'score-medium' : 'score-low';

  if (loading) return (
    <div className="page page-with-nav" style={{ paddingTop: '100px' }}>
      <div className="loading-screen" style={{ height: 'auto', padding: '80px' }}>
        <div className="spinner"></div>
      </div>
    </div>
  );

  return (
    <div className="page page-with-nav">
      {/* Welcome */}
      <div style={{ marginBottom: '28px' }}>
        <h1 style={{ fontSize: '26px', fontWeight: 700 }}>
          👋 Welcome back, <span style={{ color: 'var(--primary-l)' }}>{user?.name}</span>
        </h1>
        <p style={{ color: 'var(--text-muted)', marginTop: '4px' }}>
          Here's your employee performance overview
        </p>
      </div>

      {/* Stats */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon stat-icon-purple">👥</div>
          <div>
            <div className="stat-value">{total}</div>
            <div className="stat-label">Total Employees</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon stat-icon-cyan">📊</div>
          <div>
            <div className="stat-value" style={{ color: getScoreColor(avgScore) }}>{avgScore}</div>
            <div className="stat-label">Avg Performance Score</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon stat-icon-green">🏢</div>
          <div>
            <div className="stat-value">{depts}</div>
            <div className="stat-label">Departments</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon stat-icon-yellow">🏆</div>
          <div>
            <div className="stat-value" style={{ fontSize: '16px', marginTop: '2px' }}>
              {topPerformer ? topPerformer.name.split(' ')[0] : '—'}
            </div>
            <div className="stat-label">Top Performer ({topPerformer?.performanceScore || 0}/100)</div>
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', flexWrap: 'wrap' }}>
        {/* Top 5 performers */}
        <div className="card">
          <div className="section-header">
            <h2 className="section-title">🏆 Top Performers</h2>
            <Link to="/employees" style={{ color: 'var(--primary-l)', fontSize: '13px', textDecoration: 'none' }}>
              View all →
            </Link>
          </div>
          {topEmployees.length === 0 ? (
            <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '24px' }}>No data yet</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              {topEmployees.map((emp, i) => (
                <div key={emp._id} style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <span style={{
                    width: '28px', height: '28px', borderRadius: '50%', display: 'flex', alignItems: 'center',
                    justifyContent: 'center', fontSize: '12px', fontWeight: 700, flexShrink: 0,
                    background: i === 0 ? 'rgba(245,158,11,0.2)' : i === 1 ? 'rgba(148,163,184,0.2)' : 'rgba(180,120,60,0.2)',
                    color: i === 0 ? 'var(--warning)' : i === 1 ? '#94a3b8' : '#b4783c',
                  }}>
                    {i + 1}
                  </span>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                      <span style={{ fontWeight: 500, fontSize: '14px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {emp.name}
                      </span>
                      <span style={{ fontSize: '13px', fontWeight: 600, color: getScoreColor(emp.performanceScore), flexShrink: 0, marginLeft: '8px' }}>
                        {emp.performanceScore}
                      </span>
                    </div>
                    <div className="score-bar">
                      <div className={`score-fill ${getScoreClass(emp.performanceScore)}`} style={{ width: `${emp.performanceScore}%` }} />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Department distribution */}
        <div className="card">
          <div className="section-header">
            <h2 className="section-title">🏢 By Department</h2>
          </div>
          {Object.keys(byDept).length === 0 ? (
            <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '24px' }}>No data yet</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {Object.entries(byDept).sort((a, b) => b[1] - a[1]).map(([dept, count]) => (
                <div key={dept}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px', fontSize: '14px' }}>
                    <span>{dept}</span>
                    <span style={{ color: 'var(--text-muted)' }}>{count} employee{count !== 1 ? 's' : ''}</span>
                  </div>
                  <div className="score-bar">
                    <div
                      className="score-fill score-high"
                      style={{ width: `${Math.round((count / total) * 100)}%`, background: 'linear-gradient(90deg, var(--primary), var(--primary-l))' }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="card" style={{ marginTop: '20px' }}>
        <h2 className="section-title" style={{ marginBottom: '16px' }}>⚡ Quick Actions</h2>
        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
          <Link to="/employees" className="btn btn-primary">👥 Manage Employees</Link>
          <Link to="/ai" className="btn btn-outline">🤖 Get AI Recommendations</Link>
          <Link to="/ai" className="btn btn-outline">📊 Rank All Employees</Link>
        </div>
      </div>
    </div>
  );
}
