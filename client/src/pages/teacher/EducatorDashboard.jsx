import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import { apiGet, apiPost, apiPut } from '../../utils/api.js';

// ── Mock data (used when API has no data yet) ──────────────────────────────
const MOCK_STUDENTS = [
  { uid: 'student1', name: 'Aarav Singh',   class: 1, readingLevel: 'Pre-Reader', gamesPlayed: 12, streak: 5,  totalPoints: 230, aiInterventionRequired: true,  interventionNote: 'b/d letter reversal detected in 3 sessions' },
  { uid: 'student2', name: 'Diya Sharma',   class: 2, readingLevel: 'Early Reader', gamesPlayed: 18, streak: 7, totalPoints: 280, aiInterventionRequired: false, interventionNote: '' },
  { uid: 'student3', name: 'Arjun Patel',   class: 1, readingLevel: 'Pre-Reader', gamesPlayed: 9,  streak: 2,  totalPoints: 420, aiInterventionRequired: true,  interventionNote: 'Consistent phonics errors; slow decoding speed' },
  { uid: 'student4', name: 'Meera Verma',   class: 3, readingLevel: 'Developing',  gamesPlayed: 22, streak: 10, totalPoints: 350, aiInterventionRequired: false, interventionNote: '' },
  { uid: 'student5', name: 'Kabir Khan',    class: 2, readingLevel: 'Early Reader', gamesPlayed: 15, streak: 4, totalPoints: 510, aiInterventionRequired: true,  interventionNote: 'Short-term memory gaps affecting spelling retention' },
  { uid: 'student6', name: 'Ananya Gupta',  class: 4, readingLevel: 'Fluent',      gamesPlayed: 31, streak: 14, totalPoints: 680, aiInterventionRequired: false, interventionNote: '' },
];

const MOCK_NGOS = [
  { _id: 'n1', organizationName: 'Dyslexia Foundation India', contactEmail: 'help@dfi.org.in', specialty: 'Phonological Therapy', description: 'Provides specialist intervention for phonological processing difficulties in children aged 5–14.', website: 'https://dyslexiaindia.org.in', city: 'Mumbai', isVerified: true },
  { _id: 'n2', organizationName: 'NIMHANS Child Guidance',    contactEmail: 'childguide@nimhans.ac.in', specialty: 'Cognitive Behavioural Therapy', description: 'Expert CBT and learning disability assessments by trained psychologists.', website: 'https://nimhans.ac.in', city: 'Bengaluru', isVerified: true },
  { _id: 'n3', organizationName: 'Vidya Saar Foundation',     contactEmail: 'contact@vidyasaar.org', specialty: 'Remedial Education', description: 'Free remedial tutoring in Hindi medium schools across rural Maharashtra and UP.', website: 'https://vidyasaar.org', city: 'Pune', isVerified: true },
  { _id: 'n4', organizationName: 'Learning Curve Society',    contactEmail: 'info@learningcurve.in', specialty: 'Dyslexia Assessment', description: 'Standardized dyslexia screening and IEP (Individual Education Plan) development.', website: 'https://learningcurve.in', city: 'Delhi', isVerified: false },
  { _id: 'n5', organizationName: 'Read India Trust',          contactEmail: 'support@readindiatrust.org', specialty: 'Literacy & Reading', description: 'Community reading programs targeting early literacy in tribal and rural districts.', website: 'https://readindiatrust.org', city: 'Jaipur', isVerified: true },
  { _id: 'n6', organizationName: 'Saksham Bharat',            contactEmail: 'edu@sakshambharat.in', specialty: 'Inclusive Education', description: 'Training teachers in inclusive classroom practices and assistive technology for SLD students.', website: 'https://sakshambharat.in', city: 'Hyderabad', isVerified: false },
];

const ALL_GAMES = [
  { id: 'word-fruits',      name: 'Word Fruits',      icon: '🍎', subject: 'Phonics'    },
  { id: 'letter-formation', name: 'Letter Formation', icon: '✍️', subject: 'Writing'    },
  { id: 'deep-sea-spelling',name: 'Deep Sea Spelling',icon: '🌊', subject: 'Spelling'   },
  { id: 'phonics-blender',  name: 'Phonics Blender',  icon: '🔤', subject: 'Phonics'    },
  { id: 'word-tracker',     name: 'Word Tracker',     icon: '👁️', subject: 'Reading'    },
  { id: 'spelling-memory',  name: 'Spelling Memory',  icon: '🧩', subject: 'Spelling'   },
  { id: 'reading-fluency',  name: 'Reading Fluency',  icon: '📖', subject: 'Reading'    },
  { id: 'counting-fun',     name: 'Counting Fun',     icon: '🔢', subject: 'Math'       },
  { id: 'water-cycle',      name: 'Water Cycle',      icon: '💧', subject: 'Science'    },
  { id: 'calming-breath',   name: 'Calming Breath',   icon: '💜', subject: 'Wellness'   },
];

// Default game assignments per class
const DEFAULT_ASSIGNMENTS = {
  1: ['word-fruits','letter-formation','phonics-blender','counting-fun','calming-breath'],
  2: ['word-fruits','phonics-blender','word-tracker','spelling-memory','counting-fun','calming-breath'],
  3: ['word-tracker','spelling-memory','reading-fluency','water-cycle','calming-breath'],
  4: ['reading-fluency','water-cycle','deep-sea-spelling','word-tracker','calming-breath'],
};

// ── Shared UI primitives ────────────────────────────────────────────────────
const C = {
  bg:       '#f3f4f6',
  white:    '#ffffff',
  text:     '#111827',
  muted:    '#6b7280',
  border:   '#e5e7eb',
  accent:   '#4f46e5',
  accentBg: '#eef2ff',
  danger:   '#dc2626',
  dangerBg: '#fef2f2',
  success:  '#059669',
  successBg:'#ecfdf5',
  warn:     '#d97706',
  warnBg:   '#fffbeb',
};

function StatCard({ icon, value, label, color = C.accent }) {
  return (
    <div style={{ background: C.white, border: `1px solid ${C.border}`, borderRadius: 12, padding: '20px 24px', display: 'flex', alignItems: 'center', gap: 16, flex: 1, minWidth: 160 }}>
      <div style={{ width: 48, height: 48, borderRadius: 10, background: `${color}18`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22 }}>{icon}</div>
      <div>
        <p style={{ fontSize: '1.6rem', fontWeight: 800, color: C.text, margin: 0, lineHeight: 1 }}>{value}</p>
        <p style={{ fontSize: '0.8rem', color: C.muted, margin: '4px 0 0', fontWeight: 500 }}>{label}</p>
      </div>
    </div>
  );
}

function Badge({ children, color = C.danger, bg }) {
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, padding: '2px 10px', borderRadius: 20, fontSize: '0.73rem', fontWeight: 700, color, background: bg || `${color}18`, border: `1px solid ${color}30` }}>
      {children}
    </span>
  );
}

function Toggle({ checked, onChange }) {
  return (
    <button onClick={() => onChange(!checked)} style={{ width: 44, height: 24, borderRadius: 12, background: checked ? C.accent : '#d1d5db', border: 'none', cursor: 'pointer', position: 'relative', transition: 'background 0.2s', flexShrink: 0 }}>
      <span style={{ position: 'absolute', top: 3, left: checked ? 23 : 3, width: 18, height: 18, borderRadius: '50%', background: 'white', transition: 'left 0.2s', boxShadow: '0 1px 4px rgba(0,0,0,0.2)' }} />
    </button>
  );
}

// ── Section: Student Analytics ─────────────────────────────────────────────
function StudentAnalytics({ students }) {
  const [search, setSearch]   = useState('');
  const [filterClass, setFilterClass] = useState('all');
  const [selectedStudent, setSelectedStudent] = useState(null);

  const filtered = students.filter(s => {
    const matchSearch = s.name.toLowerCase().includes(search.toLowerCase());
    const matchClass  = filterClass === 'all' || String(s.class) === filterClass;
    return matchSearch && matchClass;
  });

  const alerts = students.filter(s => s.aiInterventionRequired).length;

  return (
    <div>
      {/* Stats */}
      <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', marginBottom: 24 }}>
        <StatCard icon="👨‍🎓" value={students.length}  label="Total Students"    color={C.accent}  />
        <StatCard icon="⚠️"  value={alerts}            label="Need Intervention" color={C.danger}  />
        <StatCard icon="🔥"  value={Math.round(students.reduce((a,s) => a + s.streak, 0) / (students.length||1))} label="Avg Streak (days)" color={C.warn}   />
        <StatCard icon="🎮"  value={students.reduce((a,s) => a + s.gamesPlayed, 0)} label="Sessions Played"   color={C.success} />
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 16, flexWrap: 'wrap' }}>
        <input
          value={search} onChange={e => setSearch(e.target.value)}
          placeholder="🔍  Search student..."
          style={{ flex: 1, minWidth: 220, padding: '9px 14px', borderRadius: 8, border: `1px solid ${C.border}`, fontSize: '0.9rem', outline: 'none', color: C.text }}
        />
        <select value={filterClass} onChange={e => setFilterClass(e.target.value)}
          style={{ padding: '9px 14px', borderRadius: 8, border: `1px solid ${C.border}`, fontSize: '0.9rem', color: C.text, background: C.white }}>
          <option value="all">All Classes</option>
          {[1,2,3,4].map(c => <option key={c} value={c}>Class {c}</option>)}
        </select>
      </div>

      {/* Table */}
      <div style={{ background: C.white, border: `1px solid ${C.border}`, borderRadius: 12, overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.87rem' }}>
          <thead>
            <tr style={{ background: C.bg, borderBottom: `1px solid ${C.border}` }}>
              {['Student', 'Class', 'Reading Level', 'Games', 'Streak', 'Points', 'AI Alert Status'].map(h => (
                <th key={h} style={{ padding: '11px 16px', textAlign: 'left', fontWeight: 700, color: C.muted, fontSize: '0.78rem', textTransform: 'uppercase', letterSpacing: '0.04em' }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.map((s, i) => (
              <tr key={s.uid}
                onClick={() => setSelectedStudent(selectedStudent?.uid === s.uid ? null : s)}
                style={{ borderBottom: `1px solid ${C.border}`, cursor: 'pointer', background: selectedStudent?.uid === s.uid ? C.accentBg : i%2===0 ? C.white : '#fafafa', transition: 'background 0.15s' }}>
                <td style={{ padding: '12px 16px', fontWeight: 600, color: C.text }}>{s.name}</td>
                <td style={{ padding: '12px 16px', color: C.muted }}>Class {s.class}</td>
                <td style={{ padding: '12px 16px' }}>
                  <Badge color={C.accent}>{s.readingLevel}</Badge>
                </td>
                <td style={{ padding: '12px 16px', color: C.text }}>{s.gamesPlayed}</td>
                <td style={{ padding: '12px 16px' }}>
                  <span style={{ color: C.warn, fontWeight: 700 }}>🔥 {s.streak}d</span>
                </td>
                <td style={{ padding: '12px 16px', color: C.text, fontWeight: 600 }}>{s.totalPoints}</td>
                <td style={{ padding: '12px 16px' }}>
                  {s.aiInterventionRequired
                    ? <Badge color={C.danger} bg={C.dangerBg}>⚠️ Needs Attention</Badge>
                    : <Badge color={C.success} bg={C.successBg}>✅ On Track</Badge>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filtered.length === 0 && (
          <div style={{ textAlign: 'center', padding: '32px', color: C.muted }}>No students match your search.</div>
        )}
      </div>

      {/* Detail panel */}
      {selectedStudent && (
        <div style={{ marginTop: 20, background: C.white, border: `1px solid ${selectedStudent.aiInterventionRequired ? C.danger : C.border}`, borderRadius: 12, padding: '20px 24px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
            <div>
              <h3 style={{ margin: '0 0 4px', color: C.text, fontSize: '1.05rem' }}>{selectedStudent.name} — Detailed View</h3>
              <p style={{ margin: 0, color: C.muted, fontSize: '0.83rem' }}>Class {selectedStudent.class} · {selectedStudent.readingLevel}</p>
            </div>
            <button onClick={() => setSelectedStudent(null)} style={{ border: 'none', background: C.bg, borderRadius: 8, padding: '6px 12px', cursor: 'pointer', color: C.muted }}>✕ Close</button>
          </div>
          {selectedStudent.aiInterventionRequired && (
            <div style={{ background: C.dangerBg, border: `1px solid ${C.danger}30`, borderRadius: 8, padding: '12px 16px', marginBottom: 16 }}>
              <p style={{ margin: 0, color: C.danger, fontWeight: 700, fontSize: '0.88rem' }}>⚠️ AI Intervention Alert</p>
              <p style={{ margin: '4px 0 0', color: C.danger, fontSize: '0.83rem' }}>{selectedStudent.interventionNote}</p>
            </div>
          )}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px,1fr))', gap: 12 }}>
            {[
              ['🎮 Games Played', selectedStudent.gamesPlayed],
              ['🔥 Day Streak',   `${selectedStudent.streak} days`],
              ['⭐ Total Points', selectedStudent.totalPoints],
              ['📚 Reading Level', selectedStudent.readingLevel],
            ].map(([label, val]) => (
              <div key={label} style={{ background: C.bg, borderRadius: 8, padding: '12px 14px' }}>
                <p style={{ margin: 0, fontSize: '0.75rem', color: C.muted, fontWeight: 600 }}>{label}</p>
                <p style={{ margin: '4px 0 0', fontSize: '1rem', fontWeight: 700, color: C.text }}>{val}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ── Section: Live Classes ──────────────────────────────────────────────────
function LiveClassesSection({ students }) {
  const [classes, setClasses]     = useState([]);
  const [generating, setGenerating] = useState(false);
  const [generatedLink, setGeneratedLink] = useState(null);
  const [form, setForm]           = useState({ title: '', studentId: '', topic: '' });

  useEffect(() => {
    apiGet('/liveclasses').then(d => setClasses(Array.isArray(d) ? d : [])).catch(() => {});
  }, []);

  const generateLink = async () => {
    if (!form.title) return;
    setGenerating(true);
    await new Promise(r => setTimeout(r, 1200)); // simulate processing
    const mockLink = `https://meet.dyslexialearn.app/room/${Math.random().toString(36).slice(2,10)}`;
    setGeneratedLink({ ...form, link: mockLink, createdAt: new Date() });
    setGenerating(false);
  };

  const liveNow = classes.filter(c => c.status === 'live');
  const upcoming = classes.filter(c => c.status === 'scheduled');

  return (
    <div>
      {/* Stats */}
      <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', marginBottom: 24 }}>
        <StatCard icon="🔴" value={liveNow.length}  label="Live Right Now"  color={C.danger}  />
        <StatCard icon="📅" value={upcoming.length} label="Scheduled"       color={C.warn}    />
        <StatCard icon="✅" value={classes.filter(c=>c.status==='ended').length} label="Completed" color={C.success} />
      </div>

      {/* Start Intervention */}
      <div style={{ background: C.white, border: `2px solid ${C.accent}`, borderRadius: 14, padding: '24px', marginBottom: 24 }}>
        <h3 style={{ margin: '0 0 4px', color: C.text, fontSize: '1rem', fontWeight: 700 }}>🚀 Start Live Intervention Session</h3>
        <p style={{ margin: '0 0 18px', color: C.muted, fontSize: '0.85rem' }}>Generate a secure video link and invite a student for a 1-on-1 session.</p>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 16 }}>
          <div>
            <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: C.muted, marginBottom: 6 }}>SESSION TITLE</label>
            <input value={form.title} onChange={e => setForm(f => ({...f, title: e.target.value}))}
              placeholder="e.g. Phonics Support — Aarav"
              style={{ width: '100%', padding: '9px 12px', borderRadius: 8, border: `1px solid ${C.border}`, fontSize: '0.9rem', boxSizing: 'border-box' }} />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: C.muted, marginBottom: 6 }}>SELECT STUDENT</label>
            <select value={form.studentId} onChange={e => setForm(f => ({...f, studentId: e.target.value}))}
              style={{ width: '100%', padding: '9px 12px', borderRadius: 8, border: `1px solid ${C.border}`, fontSize: '0.9rem', background: C.white, boxSizing: 'border-box' }}>
              <option value="">— Choose student —</option>
              {students.map(s => <option key={s.uid} value={s.uid}>{s.name} (Class {s.class})</option>)}
            </select>
          </div>
        </div>
        <div style={{ marginBottom: 16 }}>
          <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: C.muted, marginBottom: 6 }}>FOCUS TOPIC</label>
          <input value={form.topic} onChange={e => setForm(f => ({...f, topic: e.target.value}))}
            placeholder="e.g. Letter reversal (b/d), vowel sounds..."
            style={{ width: '100%', padding: '9px 12px', borderRadius: 8, border: `1px solid ${C.border}`, fontSize: '0.9rem', boxSizing: 'border-box' }} />
        </div>
        <button onClick={generateLink} disabled={generating || !form.title}
          style={{ padding: '11px 28px', background: generating || !form.title ? '#9ca3af' : C.accent, color: 'white', border: 'none', borderRadius: 10, fontWeight: 700, fontSize: '0.95rem', cursor: generating || !form.title ? 'not-allowed' : 'pointer' }}>
          {generating ? '⏳ Generating link...' : '🎥 Generate Session Link'}
        </button>

        {generatedLink && (
          <div style={{ marginTop: 16, background: C.successBg, border: `1px solid ${C.success}40`, borderRadius: 10, padding: '14px 18px' }}>
            <p style={{ margin: '0 0 4px', fontWeight: 700, color: C.success }}>✅ Session Link Ready!</p>
            <p style={{ margin: '0 0 10px', fontSize: '0.83rem', color: C.muted }}>"{generatedLink.title}" · {generatedLink.topic}</p>
            <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
              <code style={{ background: '#d1fae5', padding: '6px 12px', borderRadius: 8, fontSize: '0.83rem', color: '#065f46', flex: 1 }}>{generatedLink.link}</code>
              <button onClick={() => navigator.clipboard?.writeText(generatedLink.link)}
                style={{ padding: '7px 16px', borderRadius: 8, border: `1px solid ${C.success}`, background: 'transparent', color: C.success, fontWeight: 700, cursor: 'pointer', fontSize: '0.83rem', whiteSpace: 'nowrap' }}>
                📋 Copy Link
              </button>
              <a href={generatedLink.link} target="_blank" rel="noreferrer"
                style={{ padding: '7px 16px', borderRadius: 8, background: C.success, color: 'white', fontWeight: 700, textDecoration: 'none', fontSize: '0.83rem', whiteSpace: 'nowrap' }}>
                Join Now →
              </a>
            </div>
          </div>
        )}
      </div>

      {/* Scheduled classes */}
      {upcoming.length > 0 && (
        <div style={{ background: C.white, border: `1px solid ${C.border}`, borderRadius: 12, padding: '20px 24px' }}>
          <h3 style={{ margin: '0 0 14px', fontSize: '0.95rem', fontWeight: 700, color: C.text }}>📅 Upcoming Classes</h3>
          {upcoming.map(c => (
            <div key={c.lid || c._id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 0', borderBottom: `1px solid ${C.border}` }}>
              <div>
                <p style={{ margin: 0, fontWeight: 600, fontSize: '0.9rem', color: C.text }}>{c.title}</p>
                <p style={{ margin: '2px 0 0', fontSize: '0.78rem', color: C.muted }}>
                  {new Date(c.scheduledAt).toLocaleString('en-IN')} · {c.studentIds?.length || 0} students
                </p>
              </div>
              <Badge color={C.warn} bg={C.warnBg}>Scheduled</Badge>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ── Section: Game Assignments ──────────────────────────────────────────────
function GameAssignments() {
  const [selectedClass, setSelectedClass] = useState(1);
  const [assignments, setAssignments]     = useState({ ...DEFAULT_ASSIGNMENTS });
  const [saved, setSaved]                 = useState(false);

  const toggleGame = (gameId) => {
    setSaved(false);
    setAssignments(prev => {
      const current = prev[selectedClass] || [];
      return {
        ...prev,
        [selectedClass]: current.includes(gameId)
          ? current.filter(g => g !== gameId)
          : [...current, gameId],
      };
    });
  };

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
    // In production: apiPut(`/api/class-games/${selectedClass}`, { games: assignments[selectedClass] })
  };

  const enabledGames = assignments[selectedClass] || [];

  return (
    <div>
      {/* Class selector */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 24, alignItems: 'center', flexWrap: 'wrap' }}>
        <span style={{ fontWeight: 700, color: C.text, fontSize: '0.92rem' }}>Select Class:</span>
        <div style={{ display: 'flex', gap: 8 }}>
          {[1,2,3,4].map(c => (
            <button key={c} onClick={() => setSelectedClass(c)}
              style={{ padding: '8px 20px', borderRadius: 10, border: `2px solid ${selectedClass===c ? C.accent : C.border}`, background: selectedClass===c ? C.accentBg : C.white, color: selectedClass===c ? C.accent : C.muted, fontWeight: 700, cursor: 'pointer', fontSize: '0.9rem' }}>
              Class {c}
            </button>
          ))}
        </div>
        <span style={{ marginLeft: 8, fontSize: '0.83rem', color: C.muted }}>{enabledGames.length}/{ALL_GAMES.length} games enabled</span>
      </div>

      {/* Game toggles */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px,1fr))', gap: 12, marginBottom: 24 }}>
        {ALL_GAMES.map(game => {
          const enabled = enabledGames.includes(game.id);
          return (
            <div key={game.id} style={{ background: C.white, border: `1.5px solid ${enabled ? C.accent : C.border}`, borderRadius: 12, padding: '14px 18px', display: 'flex', alignItems: 'center', gap: 14, transition: 'border-color 0.2s' }}>
              <span style={{ fontSize: 28, flexShrink: 0 }}>{game.icon}</span>
              <div style={{ flex: 1 }}>
                <p style={{ margin: 0, fontWeight: 700, fontSize: '0.92rem', color: C.text }}>{game.name}</p>
                <p style={{ margin: '2px 0 0', fontSize: '0.75rem', color: C.muted }}>{game.subject}</p>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
                <span style={{ fontSize: '0.75rem', color: enabled ? C.accent : C.muted, fontWeight: 600 }}>{enabled ? 'ON' : 'OFF'}</span>
                <Toggle checked={enabled} onChange={() => toggleGame(game.id)} />
              </div>
            </div>
          );
        })}
      </div>

      {/* Save button */}
      <button onClick={handleSave}
        style={{ padding: '12px 32px', background: saved ? C.success : C.accent, color: 'white', border: 'none', borderRadius: 10, fontWeight: 700, fontSize: '0.95rem', cursor: 'pointer', transition: 'background 0.3s' }}>
        {saved ? '✅ Saved!' : '💾 Save Assignments for Class ' + selectedClass}
      </button>
    </div>
  );
}

// ── Section: NGO Resource Hub ──────────────────────────────────────────────
function NGOHub() {
  const [ngos, setNgos]           = useState(MOCK_NGOS);
  const [filter, setFilter]       = useState('');
  const [copied, setCopied]       = useState(null);

  const specialties = [...new Set(MOCK_NGOS.map(n => n.specialty))];
  const filtered = ngos.filter(n => !filter || n.specialty === filter);

  const copyEmail = (email, id) => {
    navigator.clipboard?.writeText(email);
    setCopied(id);
    setTimeout(() => setCopied(null), 2000);
  };

  const SPECIALTY_COLORS = {
    'Phonological Therapy':         { color: '#7c3aed', bg: '#ede9fe' },
    'Cognitive Behavioural Therapy':{ color: '#0369a1', bg: '#e0f2fe' },
    'Remedial Education':           { color: '#065f46', bg: '#d1fae5' },
    'Dyslexia Assessment':          { color: '#92400e', bg: '#fef3c7' },
    'Literacy & Reading':           { color: '#be185d', bg: '#fce7f3' },
    'Inclusive Education':          { color: '#1e40af', bg: '#dbeafe' },
  };

  return (
    <div>
      {/* Header + filter */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 20, flexWrap: 'wrap', alignItems: 'center' }}>
        <p style={{ margin: 0, color: C.muted, fontSize: '0.88rem', flex: 1 }}>
          Connect struggling students' families with verified support organisations across India.
        </p>
        <select value={filter} onChange={e => setFilter(e.target.value)}
          style={{ padding: '9px 14px', borderRadius: 8, border: `1px solid ${C.border}`, fontSize: '0.88rem', color: C.text, background: C.white }}>
          <option value="">All Specialties</option>
          {specialties.map(s => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>

      {/* Cards grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px,1fr))', gap: 16 }}>
        {filtered.map(ngo => {
          const sc = SPECIALTY_COLORS[ngo.specialty] || { color: C.accent, bg: C.accentBg };
          return (
            <div key={ngo._id} style={{ background: C.white, border: `1px solid ${C.border}`, borderRadius: 14, padding: '20px', display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <h3 style={{ margin: 0, fontSize: '0.97rem', fontWeight: 800, color: C.text, lineHeight: 1.3 }}>{ngo.organizationName}</h3>
                {ngo.isVerified && <span style={{ fontSize: '0.7rem', fontWeight: 700, color: C.success, background: C.successBg, padding: '2px 8px', borderRadius: 20, whiteSpace: 'nowrap', marginLeft: 8 }}>✅ Verified</span>}
              </div>

              <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                <span style={{ fontSize: '0.75rem', fontWeight: 700, color: sc.color, background: sc.bg, padding: '3px 10px', borderRadius: 20 }}>{ngo.specialty}</span>
                <span style={{ fontSize: '0.75rem', color: C.muted }}>{ngo.city}</span>
              </div>

              <p style={{ margin: 0, fontSize: '0.83rem', color: C.muted, lineHeight: 1.5 }}>{ngo.description}</p>

              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 4 }}>
                <button onClick={() => copyEmail(ngo.contactEmail, ngo._id)}
                  style={{ flex: 1, padding: '8px 12px', borderRadius: 8, border: `1px solid ${C.border}`, background: copied === ngo._id ? C.successBg : C.bg, color: copied === ngo._id ? C.success : C.text, fontWeight: 600, cursor: 'pointer', fontSize: '0.8rem' }}>
                  {copied === ngo._id ? '✅ Copied!' : '📧 Copy Email'}
                </button>
                {ngo.website && (
                  <a href={ngo.website} target="_blank" rel="noreferrer"
                    style={{ flex: 1, padding: '8px 12px', borderRadius: 8, border: `1px solid ${C.accent}`, background: C.accentBg, color: C.accent, fontWeight: 600, textDecoration: 'none', fontSize: '0.8rem', textAlign: 'center' }}>
                    🌐 Visit Website
                  </a>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ── Main EducatorDashboard ─────────────────────────────────────────────────
const NAV_ITEMS = [
  { key: 'analytics',   label: 'Student Analytics',  icon: '📊' },
  { key: 'live',        label: 'Live Classes',        icon: '🎥' },
  { key: 'assignments', label: 'Game Assignments',    icon: '🎮' },
  { key: 'ngo',         label: 'NGO Resource Hub',    icon: '🏢' },
];

export default function EducatorDashboard() {
  const { user }     = useAuth();
  const navigate     = useNavigate();
  const [tab, setTab] = useState('analytics');
  const [students, setStudents] = useState([]);

  useEffect(() => {
    apiGet('/users')
      .then(data => {
        const studs = Array.isArray(data) ? data.filter(u => u.role === 'student') : [];
        // Merge with mock data for AI fields not yet in User model
        const enriched = studs.length > 0
          ? studs.map(s => ({ ...s, uid: s.uid || s.id, readingLevel: 'Developing', gamesPlayed: 0, streak: 0, aiInterventionRequired: false, interventionNote: '', ...MOCK_STUDENTS.find(m => m.uid === (s.uid||s.id)) }))
          : MOCK_STUDENTS;
        setStudents(enriched);
      })
      .catch(() => setStudents(MOCK_STUDENTS));
  }, []);

  const alertCount = students.filter(s => s.aiInterventionRequired).length;

  return (
    <div style={{ display: 'flex', height: '100%', minHeight: '80vh', background: C.bg, borderRadius: 16, overflow: 'hidden', border: `1px solid ${C.border}` }}>

      {/* ── Left Sidebar ── */}
      <aside style={{ width: 230, background: C.white, borderRight: `1px solid ${C.border}`, display: 'flex', flexDirection: 'column', flexShrink: 0 }}>
        {/* Header */}
        <div style={{ padding: '20px 18px 16px', borderBottom: `1px solid ${C.border}` }}>
          <p style={{ margin: 0, fontSize: '0.7rem', fontWeight: 700, color: C.muted, textTransform: 'uppercase', letterSpacing: '0.08em' }}>Educator Portal</p>
          <p style={{ margin: '4px 0 0', fontWeight: 800, fontSize: '1rem', color: C.text }}>{user?.name?.split(' ')[0] || 'Teacher'}</p>
        </div>

        {/* Nav */}
        <nav style={{ padding: '12px 10px', flex: 1 }}>
          {NAV_ITEMS.map(item => (
            <button key={item.key} onClick={() => setTab(item.key)}
              style={{
                width: '100%', display: 'flex', alignItems: 'center', gap: 10,
                padding: '11px 12px', borderRadius: 9, border: 'none',
                background: tab === item.key ? C.accentBg : 'transparent',
                color: tab === item.key ? C.accent : C.muted,
                fontWeight: tab === item.key ? 700 : 500,
                cursor: 'pointer', fontSize: '0.88rem', textAlign: 'left',
                marginBottom: 2, transition: 'all 0.15s',
              }}>
              <span style={{ fontSize: 17 }}>{item.icon}</span>
              {item.label}
              {item.key === 'analytics' && alertCount > 0 && (
                <span style={{ marginLeft: 'auto', background: C.danger, color: 'white', borderRadius: 20, padding: '1px 7px', fontSize: '0.7rem', fontWeight: 700 }}>{alertCount}</span>
              )}
            </button>
          ))}
        </nav>

        {/* Footer */}
        <div style={{ padding: '14px 18px', borderTop: `1px solid ${C.border}` }}>
          <button onClick={() => navigate('/teacher/dashboard')}
            style={{ width: '100%', padding: '9px', borderRadius: 8, border: `1px solid ${C.border}`, background: 'transparent', color: C.muted, cursor: 'pointer', fontSize: '0.83rem', fontWeight: 600 }}>
            ← Back to Dashboard
          </button>
        </div>
      </aside>

      {/* ── Main Content ── */}
      <main style={{ flex: 1, overflow: 'auto', padding: '28px 32px' }}>
        {/* Section header */}
        <div style={{ marginBottom: 24 }}>
          <h2 style={{ margin: 0, fontSize: '1.3rem', fontWeight: 800, color: C.text }}>
            {NAV_ITEMS.find(n => n.key === tab)?.icon} {NAV_ITEMS.find(n => n.key === tab)?.label}
          </h2>
          <p style={{ margin: '4px 0 0', fontSize: '0.85rem', color: C.muted }}>
            {tab === 'analytics'   && 'Monitor student progress and identify learners who need intervention.'}
            {tab === 'live'        && 'Manage live classes and start one-on-one intervention sessions.'}
            {tab === 'assignments' && 'Control which games are unlocked for each class level.'}
            {tab === 'ngo'         && 'Refer families to specialist NGOs for additional learning support.'}
          </p>
        </div>

        {/* Tab content */}
        {tab === 'analytics'   && <StudentAnalytics students={students} />}
        {tab === 'live'        && <LiveClassesSection students={students} />}
        {tab === 'assignments' && <GameAssignments />}
        {tab === 'ngo'         && <NGOHub />}
      </main>
    </div>
  );
}
