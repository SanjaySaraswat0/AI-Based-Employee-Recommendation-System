const DEPARTMENTS = ['', 'Development', 'Design', 'Marketing', 'HR', 'Finance', 'Operations', 'Sales', 'QA'];

export default function SearchFilter({ filters, onChange, onReset }) {
  const handleChange = (e) => onChange({ ...filters, [e.target.name]: e.target.value });

  return (
    <div className="search-row">
      <div className="form-group" style={{ margin: 0 }}>
        <label style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Search by Name</label>
        <input
          className="form-control"
          name="name"
          placeholder="🔍 Search name..."
          value={filters.name}
          onChange={handleChange}
        />
      </div>
      <div className="form-group" style={{ margin: 0 }}>
        <label style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Filter by Department</label>
        <select className="form-control" name="department" value={filters.department} onChange={handleChange}>
          {DEPARTMENTS.map((d) => (
            <option key={d} value={d}>{d || 'All Departments'}</option>
          ))}
        </select>
      </div>
      <div className="form-group" style={{ margin: 0 }}>
        <label style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Min Score</label>
        <input
          className="form-control"
          name="minScore"
          type="number"
          min="0"
          max="100"
          placeholder="0"
          value={filters.minScore}
          onChange={handleChange}
          style={{ width: '100px' }}
        />
      </div>
      <button className="btn btn-outline btn-sm" onClick={onReset} style={{ alignSelf: 'flex-end' }}>
        ↺ Reset
      </button>
    </div>
  );
}
