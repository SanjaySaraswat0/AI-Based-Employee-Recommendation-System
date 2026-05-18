import API from '../api/axios';
import toast from 'react-hot-toast';

const getScoreClass = (score) => {
  if (score >= 75) return 'score-high';
  if (score >= 50) return 'score-medium';
  return 'score-low';
};

const getScoreBadge = (score) => {
  if (score >= 75) return 'badge-green';
  if (score >= 50) return 'badge-yellow';
  return 'badge-red';
};

export default function EmployeeList({ employees, onEdit, onRefresh }) {
  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete ${name}? This cannot be undone.`)) return;
    try {
      await API.delete(`/employees/${id}`);
      toast.success('Employee deleted');
      onRefresh();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Delete failed');
    }
  };

  if (employees.length === 0) {
    return (
      <div className="empty-state">
        <div className="empty-icon">👥</div>
        <p>No employees found. Add your first employee!</p>
      </div>
    );
  }

  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>#</th>
            <th>Name</th>
            <th>Email</th>
            <th>Department</th>
            <th>Skills</th>
            <th>Score</th>
            <th>Exp (yrs)</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {employees.map((emp, i) => (
            <tr key={emp._id}>
              <td style={{ color: 'var(--text-muted)' }}>{i + 1}</td>
              <td style={{ fontWeight: 600 }}>{emp.name}</td>
              <td style={{ color: 'var(--text-muted)', fontSize: '13px' }}>{emp.email}</td>
              <td>
                <span className="badge badge-purple">{emp.department}</span>
              </td>
              <td>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
                  {emp.skills.slice(0, 3).map((s) => (
                    <span key={s} className="badge badge-cyan" style={{ fontSize: '11px', padding: '2px 8px' }}>{s}</span>
                  ))}
                  {emp.skills.length > 3 && (
                    <span className="badge badge-cyan" style={{ fontSize: '11px', padding: '2px 8px' }}>+{emp.skills.length - 3}</span>
                  )}
                </div>
              </td>
              <td>
                <div style={{ minWidth: '80px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                    <span className={`badge ${getScoreBadge(emp.performanceScore)}`} style={{ fontSize: '12px' }}>
                      {emp.performanceScore}
                    </span>
                  </div>
                  <div className="score-bar">
                    <div className={`score-fill ${getScoreClass(emp.performanceScore)}`} style={{ width: `${emp.performanceScore}%` }} />
                  </div>
                </div>
              </td>
              <td style={{ textAlign: 'center' }}>{emp.experience}</td>
              <td>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button className="btn btn-outline btn-sm" onClick={() => onEdit(emp)}>✏️ Edit</button>
                  <button className="btn btn-danger btn-sm" onClick={() => handleDelete(emp._id, emp.name)}>🗑️</button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
