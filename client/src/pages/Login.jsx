import { useState } from 'react';
import { Link, useNavigate, Navigate } from 'react-router-dom';
import { GraduationCap } from 'lucide-react';
import { api } from '../services/api.js';
import { useApp } from '../services/AppContext.jsx';
import Button from '../components/Button.jsx';

export default function Login() {
  const { user, saveLogin, showToast } = useApp();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Already logged in? Go straight to the dashboard
  if (user) return <Navigate to="/dashboard" />;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!email || !password) return setError('Please fill all fields');

    setLoading(true);
    try {
      // Send email + password to the backend
      const data = await api('/auth/login', { method: 'POST', body: { email, password } });
      // Store the token and the logged-in user's information
      saveLogin(data.token, data.user);
      showToast('Welcome back, ' + data.user.name + '!');
      navigate('/dashboard');
    } catch (err) {
      setError(err.message);
    }
    setLoading(false);
  };

  const fillDemo = (role) => {
    setEmail(role + '@educlass.com');
    setPassword('123456');
  };

  return (
    <div className="auth-page">
      <div className="auth-side">
        <Link to="/" className="logo light"><GraduationCap size={30} /> EduClass</Link>
        <h2>Your classroom, all in one place.</h2>
        <p>Join classes, read announcements, submit assignments and track your grades.</p>
      </div>
      <div className="auth-form-wrap">
        <form className="auth-card" onSubmit={handleSubmit}>
          <h1>Login</h1>
          <p className="muted">Enter your account details to continue.</p>
          {error && <div className="error-box">{error}</div>}
          <div className="form-group">
            <label>Email</label>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
          </div>
          <div className="form-group">
            <label>Password</label>
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Your password" />
          </div>
          <Button loading={loading} loadingText="Logging in..." type="submit" className="btn btn-primary btn-block btn-lg">Login</Button>
          <div className="demo-box">
            <small>Try a demo account:</small>
            <button type="button" className="link-btn" onClick={() => fillDemo('teacher')}>Teacher</button>
            <button type="button" className="link-btn" onClick={() => fillDemo('student')}>Student</button>
          </div>
          <p className="auth-switch">Don't have an account? <Link to="/register">Register</Link></p>
        </form>
      </div>
    </div>
  );
}
