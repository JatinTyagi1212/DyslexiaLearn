import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import './LoginPage.css';

function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('student');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { login, isAuthenticated, user } = useAuth();
  const navigate = useNavigate();

  // If already authenticated, redirect (but only on initial load)
  useEffect(() => {
    if (isAuthenticated && user) {
      const target = user.role === 'teacher' ? '/teacher' : user.role === 'parent' ? '/parent' : '/student';
      navigate(target, { replace: true });
    }
  }, []); // Empty dependency array - only run once on mount

  // Don't render if already authenticated
  if (isAuthenticated && user) {
    return null;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!email.trim() || !password.trim()) {
      setError('Please fill in both email and password');
      return;
    }

    setLoading(true);
    try {
      const loggedInUser = await login(email, password);
      const target = loggedInUser.role === 'teacher' ? '/teacher' : loggedInUser.role === 'parent' ? '/parent' : '/student';
      navigate(target, { replace: true });
    } catch (err) {
      setError(err.message || 'Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      {/* Floating shapes */}
      <div className="login-shapes" aria-hidden="true">
        <div className="shape shape-1"></div>
        <div className="shape shape-2"></div>
        <div className="shape shape-3"></div>
        <div className="shape shape-4"></div>
        <div className="shape shape-5"></div>
      </div>

      <div className="login-container">
        {/* Logo */}
        <div className="login-logo" onClick={() => navigate('/')}>
          <span className="login-logo-icon">🧠</span>
          <span className="login-logo-text">DyslexiaLearn</span>
        </div>

        {/* Login card */}
        <div className="login-card">
          <h1 className="login-title">Welcome Back! 👋</h1>
          <p className="login-subtitle">Sign in to continue your learning journey</p>

          {/* Role tabs */}
          <div className="role-tabs">
            <button
              className={`role-tab ${role === 'student' ? 'role-tab-active' : ''}`}
              onClick={() => setRole('student')}
              type="button"
            >
              <span>🎒</span> Student
            </button>
            <button
              className={`role-tab ${role === 'teacher' ? 'role-tab-active' : ''}`}
              onClick={() => setRole('teacher')}
              type="button"
            >
              <span>👨‍🏫</span> Teacher
            </button>
            <button
              className={`role-tab ${role === 'parent' ? 'role-tab-active' : ''}`}
              onClick={() => setRole('parent')}
              type="button"
            >
              <span>👨‍👩‍👧</span> Parent
            </button>
          </div>

          {/* Error */}
          {error && (
            <div className="login-error animate-shake">
              <span>⚠️</span> {error}
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="login-form">
            <div className="form-group">
              <label className="input-label" htmlFor="email">
                📧 Email Address
              </label>
              <input
                id="email"
                type="email"
                className="input-field"
                placeholder="Enter your email..."
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                required
              />
            </div>

            <div className="form-group">
              <label className="input-label" htmlFor="password">
                🔑 Password
              </label>
              <input
                id="password"
                type="password"
                className="input-field"
                placeholder="Enter your password..."
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                required
              />
            </div>

            <button
              type="submit"
              className={`btn btn-lg login-submit-btn ${loading ? 'loading' : ''}`}
              disabled={loading}
            >
              {loading ? (
                <>
                  <span className="btn-spinner"></span> Signing in...
                </>
              ) : (
                <>
                  <span>🚀</span> Sign In
                </>
              )}
            </button>
          </form>

          {/* Demo accounts */}
          <div className="demo-accounts">
            <p className="demo-title">🧪 Demo Accounts</p>
            <div className="demo-grid">
              <div className="demo-card" onClick={() => { setEmail('aarav@dyslexialearn.com'); setPassword('password123'); setRole('student'); }} style={{ cursor: 'pointer' }}>
                <span className="demo-role-badge badge badge-teal">Student</span>
                <p className="demo-email">aarav@dyslexialearn.com</p>
                <p className="demo-pass">password123</p>
              </div>
              <div className="demo-card" onClick={() => { setEmail('priya@dyslexialearn.com'); setPassword('password123'); setRole('teacher'); }} style={{ cursor: 'pointer' }}>
                <span className="demo-role-badge badge badge-purple">Teacher</span>
                <p className="demo-email">priya@dyslexialearn.com</p>
                <p className="demo-pass">password123</p>
              </div>
              <div className="demo-card" onClick={() => { setEmail('sunita@dyslexialearn.com'); setPassword('password123'); setRole('parent'); }} style={{ cursor: 'pointer' }}>
                <span className="demo-role-badge badge" style={{ background: 'linear-gradient(135deg, #FF6B6B, #ee5a24)', color: 'white' }}>Parent</span>
                <p className="demo-email">sunita@dyslexialearn.com</p>
                <p className="demo-pass">password123</p>
              </div>
            </div>
          </div>
        </div>

        {/* Back link */}
        <button
          className="btn btn-ghost login-back"
          onClick={() => navigate('/')}
        >
          ← Back to Home
        </button>
      </div>
    </div>
  );
}

export default LoginPage;
