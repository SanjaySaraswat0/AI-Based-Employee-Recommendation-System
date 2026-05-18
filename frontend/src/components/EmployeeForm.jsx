import { useState } from 'react';
import API from '../api/axios';
import toast from 'react-hot-toast';

const DEPARTMENTS = ['Development', 'Design', 'Marketing', 'HR', 'Finance', 'Operations', 'Sales', 'QA'];

export default function EmployeeForm({ onSuccess, editData, onClose }) {
  const isEdit = !!editData;

  const [form, setForm] = useState({
    name: editData?.name || '',
    email: editData?.email || '',
    department: editData?.department || '',
    performanceScore: editData?.performanceScore ?? '',
    experience: editData?.experience ?? '',
  });
  const [skills, setSkills] = useState(editData?.skills || []);
  const [skillInput, setSkillInput] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const addSkill = () => {
    const s = skillInput.trim();
    if (s && !skills.includes(s)) {
      setSkills([...skills, s]);
    }
    setSkillInput('');
  };

  const removeSkill = (s) => setSkills(skills.filter((x) => x !== s));

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') { e.preventDefault(); addSkill(); }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.department || form.performanceScore === '' || form.experience === '') {
      return toast.error('Please fill in all required fields');
    }
    setLoading(true);
    try {
      const payload = {
        ...form,
        skills,
        performanceScore: Number(form.performanceScore),
        experience: Number(form.experience),
      };
      if (isEdit) {
        await API.put(`/employees/${editData._id}`, payload);
        toast.success('Employee updated!');
      } else {
        await API.post('/employees', payload);
        toast.success('Employee added!');
      }
      onSuccess();
      if (onClose) onClose();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="form-row">
        <div className="form-group">
          <label>Full Name *</label>
          <input className="form-control" name="name" placeholder="Aman Verma" value={form.name} onChange={handleChange} />
        </div>
        <div className="form-group">
          <label>Email *</label>
          <input className="form-control" name="email" type="email" placeholder="aman@gmail.com" value={form.email} onChange={handleChange} />
        </div>
      </div>

      <div className="form-row">
        <div className="form-group">
          <label>Department *</label>
          <select className="form-control" name="department" value={form.department} onChange={handleChange}>
            <option value="">Select department</option>
            {DEPARTMENTS.map((d) => <option key={d}>{d}</option>)}
          </select>
        </div>
        <div className="form-group">
          <label>Performance Score (0–100) *</label>
          <input className="form-control" name="performanceScore" type="number" min="0" max="100" placeholder="85" value={form.performanceScore} onChange={handleChange} />
        </div>
      </div>

      <div className="form-group">
        <label>Years of Experience *</label>
        <input className="form-control" name="experience" type="number" min="0" placeholder="3" value={form.experience} onChange={handleChange} />
      </div>

      <div className="form-group">
        <label>Skills</label>
        <div className="skill-input-row">
          <input className="form-control" placeholder="e.g. React" value={skillInput} onChange={(e) => setSkillInput(e.target.value)} onKeyDown={handleKeyDown} />
          <button type="button" className="btn btn-outline btn-sm" onClick={addSkill}>Add</button>
        </div>
        <div className="skills-list">
          {skills.map((s) => (
            <span key={s} className="skill-tag">
              {s}
              <span className="skill-remove" onClick={() => removeSkill(s)}>×</span>
            </span>
          ))}
        </div>
      </div>

      <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '8px' }}>
        {onClose && <button type="button" className="btn btn-outline" onClick={onClose}>Cancel</button>}
        <button type="submit" className="btn btn-primary" disabled={loading}>
          {loading ? 'Saving...' : isEdit ? 'Update Employee' : 'Add Employee'}
        </button>
      </div>
    </form>
  );
}
