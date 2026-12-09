import { useState } from 'react';
import { Link, useNavigate, Navigate } from 'react-router-dom';
import { GraduationCap, BookOpen, Users } from 'lucide-react';
import { api } from '../services/api.js';
import { useApp } from '../services/AppContext.jsx';
import Button from '../components/Button.jsx';

export default function Register() {
  const { user, showToast } = useApp();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', confirmPassword: '', role: 'student' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (user) return <Navigate to="/dashboard" />;

  // Update one field of the form
  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    // Check the form before sending it
    if (!form.name || !form.email || !form.password || !form.confirmPassword) return setError('Please fill all fields');
    if (!/^\S+@\S+\.\S+$/.test(form.email)) return setError('Please enter a valid email address');
    if (form.password.length < 6) return setError('Password must be at least 6 characters');
    if (form.password !== form.confirmPassword) return setError('Passwords do not match');

    setLoading(true);
    try {
      await api('/auth/register', {
        method: 'POST',
        body: { name: form.name, email: form.email, password: form.password, role: form.role },
      });
      showToast('Account created! Please login.');
      navigate('/login');
    } catch (err) {
      setError(err.message);
    }
    setLoading(false);
  };

  return (
    <div className="auth-page">
      <div className="auth-side">
        <Link to="/" className="logo light"><GraduationCap size={30} /> EduClass</Link>
        <h2>Start learning and teaching today.</h2>
        <p>Create a free account as a student or a teacher. It takes less than a minute.</p>
      </div>
      <div className="auth-form-wrap">
        <form className="auth-card" onSubmit={handleSubmit}>
          <h1>Create Account</h1>
          {error && <div className="error-box">{error}</div>}
          <div className="form-group">
            <label>Full Name</label>
            <input name="name" value={form.name} onChange={handleChange} placeholder="Your full name" />
          </div>
          <div className="form-group">
            <label>Email</label>
            <input type="email" name="email" value={form.email} onChange={handleChange} placeholder="you@example.com" />
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Password</label>
              <input type="password" name="password" value={form.password} onChange={handleChange} placeholder="At least 6 characters" />
            </div>
            <div className="form-group">
              <label>Confirm Password</label>
              <input type="password" name="confirmPassword" value={form.confirmPassword} onChange={handleChange} placeholder="Repeat password" />
            </div>
          </div>
          <div className="form-group">
            <label>I am a</label>
            <div className="role-options">
              <label className={'role-card' + (form.role === 'student' ? ' selected' : '')}>
                <input type="radio" name="role" value="student" checked={form.role === 'student'} onChange={handleChange} />
                <Users size={22} /> Student
              </label>
              <label className={'role-card' + (form.role === 'teacher' ? ' selected' : '')}>
                <input type="radio" name="role" value="teacher" checked={form.role === 'teacher'} onChange={handleChange} />
                <BookOpen size={22} /> Teacher
              </label>
            </div>
          </div>
          <Button loading={loading} loadingText="Creating account..." type="submit" className="btn btn-primary btn-block btn-lg">Create Account</Button>
          <p className="auth-switch">Already have an account? <Link to="/login">Login</Link></p>
        </form>
      </div>
    </div>
  );
}
