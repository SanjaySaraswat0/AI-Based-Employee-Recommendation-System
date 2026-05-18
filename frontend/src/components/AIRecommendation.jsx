export default function AIRecommendation({ recommendation, employee, isRanking }) {
  if (!recommendation) return null;

  return (
    <div style={{ marginTop: '24px' }}>
      <div className="ai-header">
        <span className="ai-badge">🤖 AI Analysis</span>
        {employee && (
          <span style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
            for <strong style={{ color: 'var(--text)' }}>{employee.name}</strong>
            {' · '}
            <span className="badge badge-purple">{employee.department}</span>
            {' · Score: '}
            <strong style={{ color: employee.performanceScore >= 75 ? 'var(--success)' : employee.performanceScore >= 50 ? 'var(--warning)' : 'var(--danger)' }}>
              {employee.performanceScore}/100
            </strong>
          </span>
        )}
        {isRanking && (
          <span style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
            📊 <strong>Full Team Analysis & Ranking</strong>
          </span>
        )}
      </div>

      <div className="ai-response">
        {recommendation}
      </div>

      <div style={{ marginTop: '12px', display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
        {recommendation.toLowerCase().includes('promot') && (
          <span className="badge badge-green">🎯 Promotion Insights</span>
        )}
        {recommendation.toLowerCase().includes('train') && (
          <span className="badge badge-yellow">📚 Training Needed</span>
        )}
        {recommendation.toLowerCase().includes('skill') && (
          <span className="badge badge-cyan">🛠️ Skill Enhancement</span>
        )}
        {recommendation.toLowerCase().includes('rank') && (
          <span className="badge badge-purple">🏆 Ranked</span>
        )}
      </div>
    </div>
  );
}
