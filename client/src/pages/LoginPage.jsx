import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import './LoginPage.css';

const CLASSES = [1, 2, 3, 4];
const SUBJECTS = ['Reading', 'Math', 'Science', 'English', 'Hindi', 'Social Studies'];
const STATES_IN = [
  'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh',
  'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jharkhand', 'Karnataka',
  'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram',
  'Nagaland', 'Odisha', 'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana',
  'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal',
  'Delhi', 'Jammu and Kashmir', 'Ladakh',
];

// ── Shared helpers ──────────────────────────────────────────────────────────
function Field({ label, children }) {
  return (
    <div className="form-group">
      <label className="input-label">{label}</label>
      {children}
    </div>
  );
}

// ── Login Form ──────────────────────────────────────────────────────────────
function LoginForm({ onSuccess }) {
  const { login } = useAuth();
  const navigate  = useNavigate();
  const [email,    setEmail]    = useState('');
  const [password, setPassword] = useState('');
  const [role,     setRole]     = useState('student');
  const [loading,  setLoading]  = useState(false);
  const [error,    setError]    = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!email.trim() || !password.trim()) { setError('Please fill in both fields'); return; }
    setLoading(true);
    try {
      const u = await login(email, password);
      navigate(u.role === 'teacher' ? '/teacher' : u.role === 'parent' ? '/parent' : '/student', { replace: true });
    } catch (err) {
      setError(err.message || 'Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = (em, pw, rl) => { setEmail(em); setPassword(pw); setRole(rl); };

  return (
    <div>
      {/* Role tabs */}
      <div className="role-tabs">
        {[['student','🎒','Student'],['teacher','👨‍🏫','Teacher'],['parent','👨‍👩‍👧','Parent']].map(([r,ic,lb]) => (
          <button key={r} type="button" className={`role-tab ${role===r?'role-tab-active':''}`} onClick={() => setRole(r)}>
            <span>{ic}</span> {lb}
          </button>
        ))}
      </div>

      {error && <div className="login-error animate-shake"><span>⚠️</span> {error}</div>}

      <form onSubmit={handleSubmit} className="login-form">
        <Field label="📧 Email Address">
          <input type="email" className="input-field" placeholder="Enter your email..." value={email}
            onChange={e => setEmail(e.target.value)} autoComplete="email" required />
        </Field>
        <Field label="🔑 Password">
          <input type="password" className="input-field" placeholder="Enter your password..." value={password}
            onChange={e => setPassword(e.target.value)} autoComplete="current-password" required />
        </Field>
        <button type="submit" className={`btn btn-lg login-submit-btn ${loading ? 'loading' : ''}`} disabled={loading}>
          {loading ? <><span className="btn-spinner" /> Signing in...</> : <><span>🚀</span> Sign In</>}
        </button>
      </form>

      {/* Demo accounts */}
      <div className="demo-accounts">
        <p className="demo-title">🧪 Demo Accounts (click to fill)</p>
        <div className="demo-grid">
          <div className="demo-card" onClick={() => fillDemo('aarav@dyslexialearn.com','password123','student')} style={{cursor:'pointer'}}>
            <span className="demo-role-badge badge badge-teal">Student</span>
            <p className="demo-email">aarav@dyslexialearn.com</p>
            <p className="demo-pass">password123</p>
          </div>
          <div className="demo-card" onClick={() => fillDemo('priya@dyslexialearn.com','password123','teacher')} style={{cursor:'pointer'}}>
            <span className="demo-role-badge badge badge-purple">Teacher</span>
            <p className="demo-email">priya@dyslexialearn.com</p>
            <p className="demo-pass">password123</p>
          </div>
          <div className="demo-card" onClick={() => fillDemo('sunita@dyslexialearn.com','password123','parent')} style={{cursor:'pointer'}}>
            <span className="demo-role-badge badge" style={{background:'linear-gradient(135deg,#FF6B6B,#ee5a24)',color:'white'}}>Parent</span>
            <p className="demo-email">sunita@dyslexialearn.com</p>
            <p className="demo-pass">password123</p>
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Register Form ───────────────────────────────────────────────────────────
function RegisterForm() {
  const { register } = useAuth();
  const navigate     = useNavigate();
  const [loading, setLoading]   = useState(false);
  const [error,   setError]     = useState('');
  const [step,    setStep]      = useState(1); // 1 = personal, 2 = academic, 3 = location

  const [form, setForm] = useState({
    name: '', email: '', password: '', confirmPassword: '',
    role: 'student',
    // Academic (student)
    class: '', favoriteSubjects: [], learningStyle: '',
    hasReadingDifficulty: false, hasMathDifficulty: false,
    // Location
    school: '', village: '', district: '', state: '',
    // Teacher extras
    qualification: '', experienceYears: '',
    // Parent extras
    childName: '',
  });

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));
  const toggleSubject = (s) => set('favoriteSubjects', form.favoriteSubjects.includes(s)
    ? form.favoriteSubjects.filter(x => x !== s)
    : [...form.favoriteSubjects, s]);

  const validateStep = () => {
    if (step === 1) {
      if (!form.name.trim()) return 'Full name is required';
      if (!form.email.trim()) return 'Email is required';
      if (form.password.length < 6) return 'Password must be at least 6 characters';
      if (form.password !== form.confirmPassword) return 'Passwords do not match';
    }
    if (step === 2 && form.role === 'student') {
      if (!form.class) return 'Please select your class';
    }
    if (step === 3) {
      if (!form.state) return 'Please select your state';
    }
    return null;
  };

  const next = () => {
    const err = validateStep();
    if (err) { setError(err); return; }
    setError('');
    setStep(s => s + 1);
  };
  const back = () => { setError(''); setStep(s => s - 1); };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const err = validateStep();
    if (err) { setError(err); return; }
    setLoading(true);
    setError('');
    try {
      const payload = {
        name:     form.name.trim(),
        email:    form.email.trim(),
        password: form.password,
        role:     form.role,
        class:    form.role === 'student' ? Number(form.class) : null,
        school:   form.school,
        village:  form.village,
        district: form.district,
        state:    form.state,
        avatarId: Math.floor(Math.random() * 6) + 1,
      };
      const u = await register(payload);
      navigate(u.role === 'teacher' ? '/teacher' : u.role === 'parent' ? '/parent' : '/student', { replace: true });
    } catch (err2) {
      setError(err2.message || 'Registration failed.');
      setLoading(false);
    }
  };

  const totalSteps = 3;

  return (
    <div>
      {/* Role selector */}
      <div className="role-tabs" style={{ marginBottom: 16 }}>
        {[['student','🎒','Student'],['teacher','👨‍🏫','Teacher'],['parent','👨‍👩‍👧','Parent']].map(([r,ic,lb]) => (
          <button key={r} type="button" className={`role-tab ${form.role===r?'role-tab-active':''}`}
            onClick={() => { set('role', r); setStep(1); setError(''); }}>
            <span>{ic}</span> {lb}
          </button>
        ))}
      </div>

      {/* Step indicator */}
      <div className="reg-steps">
        {Array.from({length: totalSteps}, (_,i) => (
          <div key={i} className={`reg-step-dot ${i+1 <= step ? 'active' : ''}`} />
        ))}
        <span className="reg-step-label">Step {step} of {totalSteps}</span>
      </div>

      {error && <div className="login-error animate-shake"><span>⚠️</span> {error}</div>}

      <form onSubmit={handleSubmit} className="login-form">

        {/* ── STEP 1: Personal Info ── */}
        {step === 1 && (
          <>
            <Field label="👤 Full Name">
              <input type="text" className="input-field" placeholder="e.g. Aarav Singh"
                value={form.name} onChange={e => set('name', e.target.value)} required />
            </Field>
            <Field label="📧 Email Address">
              <input type="email" className="input-field" placeholder="your@email.com"
                value={form.email} onChange={e => set('email', e.target.value)} required />
            </Field>
            <Field label="🔑 Password (min 6 characters)">
              <input type="password" className="input-field" placeholder="Create a password"
                value={form.password} onChange={e => set('password', e.target.value)} required />
            </Field>
            <Field label="🔑 Confirm Password">
              <input type="password" className="input-field" placeholder="Repeat your password"
                value={form.confirmPassword} onChange={e => set('confirmPassword', e.target.value)} required />
            </Field>
          </>
        )}

        {/* ── STEP 2: Academic / Role-specific ── */}
        {step === 2 && form.role === 'student' && (
          <>
            <Field label="🏫 Which Class are you in?">
              <select className="input-field" value={form.class} onChange={e => set('class', e.target.value)} required>
                <option value="">-- Select Class --</option>
                {CLASSES.map(c => <option key={c} value={c}>Class {c}</option>)}
              </select>
            </Field>
            <Field label="📚 Favourite Subjects (pick any)">
              <div className="checkbox-group">
                {SUBJECTS.map(s => (
                  <label key={s} className={`checkbox-chip ${form.favoriteSubjects.includes(s) ? 'selected' : ''}`}>
                    <input type="checkbox" checked={form.favoriteSubjects.includes(s)} onChange={() => toggleSubject(s)} />
                    {s}
                  </label>
                ))}
              </div>
            </Field>
            <Field label="🎯 My Learning Style">
              <select className="input-field" value={form.learningStyle} onChange={e => set('learningStyle', e.target.value)}>
                <option value="">-- Select (optional) --</option>
                <option value="visual">👁️ Visual — I learn by seeing</option>
                <option value="auditory">👂 Auditory — I learn by hearing</option>
                <option value="kinesthetic">🤸 Kinesthetic — I learn by doing</option>
                <option value="reading">📖 Reading/Writing — I learn by reading</option>
              </select>
            </Field>
            <Field label="🧩 Do you have any of these? (optional)">
              <div className="checkbox-group">
                <label className={`checkbox-chip ${form.hasReadingDifficulty ? 'selected' : ''}`}>
                  <input type="checkbox" checked={form.hasReadingDifficulty} onChange={e => set('hasReadingDifficulty', e.target.checked)} />
                  Reading difficulty
                </label>
                <label className={`checkbox-chip ${form.hasMathDifficulty ? 'selected' : ''}`}>
                  <input type="checkbox" checked={form.hasMathDifficulty} onChange={e => set('hasMathDifficulty', e.target.checked)} />
                  Math difficulty
                </label>
              </div>
            </Field>
          </>
        )}

        {step === 2 && form.role === 'teacher' && (
          <>
            <Field label="🎓 Highest Qualification">
              <select className="input-field" value={form.qualification} onChange={e => set('qualification', e.target.value)}>
                <option value="">-- Select --</option>
                <option value="B.Ed">B.Ed</option>
                <option value="M.Ed">M.Ed</option>
                <option value="B.A.">B.A.</option>
                <option value="M.A.">M.A.</option>
                <option value="Other">Other</option>
              </select>
            </Field>
            <Field label="📅 Years of Teaching Experience">
              <input type="number" className="input-field" min="0" max="50" placeholder="e.g. 5"
                value={form.experienceYears} onChange={e => set('experienceYears', e.target.value)} />
            </Field>
            <Field label="🏫 School Name">
              <input type="text" className="input-field" placeholder="Your school name"
                value={form.school} onChange={e => set('school', e.target.value)} />
            </Field>
          </>
        )}

        {step === 2 && form.role === 'parent' && (
          <>
            <Field label="👦 Child's Name">
              <input type="text" className="input-field" placeholder="Your child's name"
                value={form.childName} onChange={e => set('childName', e.target.value)} />
            </Field>
          </>
        )}

        {/* ── STEP 3: Location ── */}
        {step === 3 && (
          <>
            <Field label="🏘️ Village / Town">
              <input type="text" className="input-field" placeholder="e.g. Rampur"
                value={form.village} onChange={e => set('village', e.target.value)} />
            </Field>
            <Field label="🏙️ District">
              <input type="text" className="input-field" placeholder="e.g. Lucknow"
                value={form.district} onChange={e => set('district', e.target.value)} />
            </Field>
            <Field label="🗺️ State *">
              <select className="input-field" value={form.state} onChange={e => set('state', e.target.value)} required>
                <option value="">-- Select State --</option>
                {STATES_IN.map(st => <option key={st} value={st}>{st}</option>)}
              </select>
            </Field>
            {form.role !== 'teacher' && (
              <Field label="🏫 School / Institution Name">
                <input type="text" className="input-field" placeholder="Your school name"
                  value={form.school} onChange={e => set('school', e.target.value)} />
              </Field>
            )}
          </>
        )}

        {/* Navigation buttons */}
        <div className="reg-nav">
          {step > 1 && (
            <button type="button" className="btn btn-ghost" onClick={back} style={{ flex: 1 }}>
              ← Back
            </button>
          )}
          {step < totalSteps ? (
            <button type="button" className="btn btn-lg login-submit-btn" onClick={next} style={{ flex: 2 }}>
              Next →
            </button>
          ) : (
            <button type="submit" className={`btn btn-lg login-submit-btn ${loading ? 'loading' : ''}`}
              disabled={loading} style={{ flex: 2 }}>
              {loading ? <><span className="btn-spinner" /> Creating account...</> : <><span>🎉</span> Create Account</>}
            </button>
          )}
        </div>
      </form>
    </div>
  );
}

// ── Main Page ───────────────────────────────────────────────────────────────
function LoginPage() {
  const { isAuthenticated, user } = useAuth();
  const navigate = useNavigate();
  const [tab, setTab] = useState('login'); // 'login' | 'register'

  useEffect(() => {
    if (isAuthenticated && user) {
      navigate(user.role === 'teacher' ? '/teacher' : user.role === 'parent' ? '/parent' : '/student', { replace: true });
    }
  }, []);

  if (isAuthenticated && user) return null;

  return (
    <div className="login-page">
      {/* Floating shapes */}
      <div className="login-shapes" aria-hidden="true">
        <div className="shape shape-1" />
        <div className="shape shape-2" />
        <div className="shape shape-3" />
        <div className="shape shape-4" />
        <div className="shape shape-5" />
      </div>

      <div className="login-container">
        {/* Logo */}
        <div className="login-logo" onClick={() => navigate('/')}>
          <span className="login-logo-icon">🧠</span>
          <span className="login-logo-text">DyslexiaLearn</span>
        </div>

        {/* Card */}
        <div className="login-card">
          <h1 className="login-title">{tab === 'login' ? 'Welcome Back! 👋' : 'Join Us! 🎉'}</h1>
          <p className="login-subtitle">
            {tab === 'login' ? 'Sign in to continue your learning journey' : 'Create your free account in minutes'}
          </p>

          {/* Login / Register tab switcher */}
          <div className="auth-mode-tabs">
            <button className={`auth-mode-tab ${tab === 'login' ? 'active' : ''}`} onClick={() => setTab('login')}>
              🔐 Login
            </button>
            <button className={`auth-mode-tab ${tab === 'register' ? 'active' : ''}`} onClick={() => setTab('register')}>
              📝 Register
            </button>
          </div>

          {tab === 'login' ? <LoginForm /> : <RegisterForm />}
        </div>

        <button className="btn btn-ghost login-back" onClick={() => navigate('/')}>
          ← Back to Home
        </button>
      </div>
    </div>
  );
}

export default LoginPage;
