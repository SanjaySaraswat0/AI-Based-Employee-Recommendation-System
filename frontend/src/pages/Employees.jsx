import { useState, useEffect } from 'react';
import API from '../api/axios';
import EmployeeList from '../components/EmployeeList';
import EmployeeForm from '../components/EmployeeForm';
import SearchFilter from '../components/SearchFilter';

export default function Employees() {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editData, setEditData] = useState(null);
  
  const [filters, setFilters] = useState({ name: '', department: '', minScore: '' });

  const fetchEmployees = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (filters.name) params.append('name', filters.name);
      if (filters.department) params.append('department', filters.department);
      
      const res = await API.get(`/employees/search?${params.toString()}`);
      
      let data = res.data.data;
      if (filters.minScore) {
        data = data.filter(e => e.performanceScore >= Number(filters.minScore));
      }
      setEmployees(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchEmployees();
    }, 300);
    return () => clearTimeout(timer);
  }, [filters]);

  const handleAddClick = () => {
    setEditData(null);
    setShowModal(true);
  };

  const handleEditClick = (employee) => {
    setEditData(employee);
    setShowModal(true);
  };

  const handleModalClose = () => {
    setShowModal(false);
    setEditData(null);
  };

  return (
    <div className="page page-with-nav">
      <div className="section-header">
        <div>
          <h1 className="section-title">👥 Employee Directory</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '14px', marginTop: '4px' }}>
            Manage your team, track performance, and update skills
          </p>
        </div>
        <button className="btn btn-primary" onClick={handleAddClick}>
          ➕ Add Employee
        </button>
      </div>

      <div className="card" style={{ marginBottom: '24px' }}>
        <SearchFilter 
          filters={filters} 
          onChange={setFilters} 
          onReset={() => setFilters({ name: '', department: '', minScore: '' })} 
        />
      </div>

      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        {loading ? (
          <div style={{ padding: '60px', textAlign: 'center', color: 'var(--text-muted)' }}>
            <div className="spinner" style={{ margin: '0 auto 16px' }}></div>
            Loading employees...
          </div>
        ) : (
          <EmployeeList 
            employees={employees} 
            onEdit={handleEditClick} 
            onRefresh={fetchEmployees} 
          />
        )}
      </div>

      {showModal && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <h2 className="modal-title">{editData ? 'Edit Employee' : 'Add New Employee'}</h2>
              <button className="modal-close" onClick={handleModalClose}>×</button>
            </div>
            <EmployeeForm 
              onSuccess={() => { fetchEmployees(); handleModalClose(); }} 
              editData={editData} 
              onClose={handleModalClose} 
            />
          </div>
        </div>
      )}
    </div>
  );
}
