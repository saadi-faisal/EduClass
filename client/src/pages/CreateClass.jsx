import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../services/api.js';
import { useApp } from '../services/AppContext.jsx';
import Button from '../components/Button.jsx';

export default function CreateClass() {
  const { showToast } = useApp();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', subject: '', description: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.name || !form.subject) return setError('Please fill all fields');

    setLoading(true);
    try {
      const newClass = await api('/classes', { method: 'POST', body: form });
      showToast('Class created! Share the code ' + newClass.classCode + ' with your students.');
      navigate('/class/' + newClass._id);
    } catch (err) {
      setError(err.message);
    }
    setLoading(false);
  };

  return (
    <div>
      <div className="page-head"><div><h1>Create Class</h1><p className="muted">A unique class code is made for you automatically.</p></div></div>
      <form className="form-card" onSubmit={handleSubmit}>
        {error && <div className="error-box">{error}</div>}
        <div className="form-group">
          <label>Class Name</label>
          <input name="name" value={form.name} onChange={handleChange} placeholder="e.g. Web Development" />
        </div>
        <div className="form-group">
          <label>Subject</label>
          <input name="subject" value={form.subject} onChange={handleChange} placeholder="e.g. Computer Science" />
        </div>
        <div className="form-group">
          <label>Class Description</label>
          <textarea name="description" rows="4" value={form.description} onChange={handleChange} placeholder="What will students learn in this class?" />
        </div>
        <Button loading={loading} loadingText="Creating..." type="submit">Create Class</Button>
      </form>
    </div>
  );
}
