import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import { apiGet } from '../../utils/api.js';
import TTSButton from '../../components/TTSButton.jsx';
import ProgressRing from '../../components/ProgressRing.jsx';
import BadgeCard from '../../components/BadgeCard.jsx';
import LoadingSpinner from '../../components/LoadingSpinner.jsx';
import SensoryControlPanel from '../../components/SensoryControlPanel.jsx';
import './StudentDashboard.css';

// ── Avatar & constants ─────────────────────────────────────────────────────
const AVATAR_EMOJIS = ['😊','😎','🤓','🦊','🐱','🐸','🦁','🐼','🐨','🦄'];
const BADGE_TYPES   = ['first-game','reading-star','7-day-streak','math-whiz','science-explorer','perfect-score'];

// ── General games preview shown on dashboard (first 6) ────────────────────
// Full list: /student/games  |  Class-specific games: /student/class
const GENERAL_GAMES_PREVIEW = [
  { id: 'bubble-pop',        icon: '🫧', title: 'Phoneme Bubble Pop', gradient: 'linear-gradient(180deg,#0a1628,#1a6b8a)', shadow: '0 6px 20px rgba(14,74,122,0.4)',    subject: 'Phonics'  },
  { id: 'calming-breath',    icon: '💜', title: 'Calming Breath',     gradient: 'linear-gradient(135deg,#c87028,#a85020)', shadow: '0 6px 20px rgba(180,80,30,0.35)',  subject: 'Wellness' },
  { id: 'word-fruits',       icon: '🍎', title: 'Word Fruits',        gradient: 'linear-gradient(135deg,#a8d0e6,#ff758c)', shadow: '0 6px 20px rgba(255,117,140,0.35)',subject: 'Phonics'  },
  { id: 'deep-sea-spelling', icon: '🌊', title: 'Deep Sea Spelling',  gradient: 'linear-gradient(180deg,#0a1628,#2d6a9f)', shadow: '0 6px 20px rgba(45,106,159,0.35)', subject: 'Spelling' },
  { id: 'word-tracker',      icon: '👁️', title: 'Word Tracker',       gradient: 'linear-gradient(135deg,#4ECDC4,#44bd9e)', shadow: '0 6px 20px rgba(78,205,196,0.3)',  subject: 'Reading'  },
  { id: 'counting-fun',      icon: '🔢', title: 'Counting Fun',       gradient: 'linear-gradient(135deg,#FFE66D,#FDCB6E)', shadow: '0 6px 20px rgba(255,230,109,0.3)', subject: 'Math'     },
];

const SUBJECT_META = {
  Reading:        { icon: '📖', color: '#FF6B6B' },
  Math:           { icon: '🔢', color: '#4ECDC4' },
  Science:        { icon: '🔬', color: '#A29BFE' },
  English:        { icon: '🔤', color: '#FDCB6E' },
  Hindi:          { icon: '🇮🇳', color: '#00b09b' },
  'Social Studies': { icon: '🌍', color: '#fd79a8' },
};

// ── Quick launch tiles ─────────────────────────────────────────────────────
const QUICK_LINKS = [
  { to: '/student/games',       icon: '🎮', label: 'Games',             gradient: 'linear-gradient(135deg,#FF6B6B,#ee5a24)',  shadow: '0 8px 24px rgba(255,107,107,0.3)' },
  { to: '/student/class',       icon: '🏫', label: 'My Class',          gradient: 'linear-gradient(135deg,#6c5ce7,#a29bfe)',  shadow: '0 8px 24px rgba(108,92,231,0.3)'  },
  { to: '/student/live',        icon: '🎥', label: 'Live Class',        gradient: 'linear-gradient(135deg,#A29BFE,#6c5ce7)',  shadow: '0 8px 24px rgba(162,155,254,0.3)', live: true },
  { to: '/student/lessons',     icon: '📽️', label: 'Recorded Lectures', gradient: 'linear-gradient(135deg,#4ECDC4,#44bd9e)',  shadow: '0 8px 24px rgba(78,205,196,0.3)'  },
  { to: '/student/leaderboard', icon: '🏆', label: 'Leaderboard',       gradient: 'linear-gradient(135deg,#FFE66D,#FDCB6E)',  shadow: '0 8px 24px rgba(255,230,109,0.3)' },
];

// ── Floating mascot ────────────────────────────────────────────────────────
const Mascot = () => (
  <div className="mascot animate-float"
    style={{ position:'fixed', bottom:40, right:40, fontSize:90, zIndex:100, cursor:'pointer',
      filter:'drop-shadow(0 15px 20px rgba(0,0,0,0.25))', transition:'transform 0.2s ease' }}
    onMouseOver={e => e.target.style.transform='scale(1.2)'}
    onMouseOut={e => e.target.style.transform='scale(1)'}
    title="I'm here to help!" >🤖</div>
);

// ── My Class preview section ───────────────────────────────────────────────
function MyClassPreview({ classLevel }) {
  const navigate = useNavigate();
  const [assignments, setAssignments] = useState([]);
  const [loadingA, setLoadingA]       = useState(true);

  useEffect(() => {
    apiGet('/assignments')
      .then(data => setAssignments(Array.isArray(data) ? data.slice(0,3) : []))
      .catch(() => setAssignments([]))
      .finally(() => setLoadingA(false));
  }, []);

  function daysLeft(dueDate) {
    if (!dueDate) return null;
    const diff = Math.ceil((new Date(dueDate) - new Date()) / 86400000);
    if (diff < 0)  return { label: 'Overdue',      color: '#e17055' };
    if (diff === 0) return { label: 'Due today!',   color: '#e17055' };
    if (diff === 1) return { label: 'Due tomorrow', color: '#e67e22' };
    return { label: `${diff} days left`, color: '#00b09b' };
  }

  return (
    <section className="dashboard-section">
      <h2 className="section-heading">
        🏫 My Class {classLevel ? `— Class ${classLevel}` : ''}
        <TTSButton text={`My class section for class ${classLevel}`} size={18} />
        <button onClick={() => navigate('/student/class')}
          style={{ marginLeft:'auto', padding:'5px 14px', borderRadius:20, border:'2px solid #6c5ce7', background:'transparent', color:'#6c5ce7', fontWeight:700, fontSize:'0.82rem', cursor:'pointer' }}>
          View All →
        </button>
      </h2>

      {/* Subject chips */}
      <div style={{ background:'white', borderRadius:18, padding:'18px 20px 14px', boxShadow:'var(--shadow-sm)', marginBottom:14 }}>
        <p style={{ fontWeight:700, fontSize:'0.78rem', color:'var(--text-secondary)', marginBottom:10, textTransform:'uppercase', letterSpacing:'0.05em' }}>📚 SUBJECTS</p>
        <div style={{ display:'flex', flexWrap:'wrap', gap:10 }}>
          {Object.entries(SUBJECT_META).map(([name, meta]) => (
            <div key={name} onClick={() => navigate('/student/class')}
              style={{ display:'flex', alignItems:'center', gap:6, padding:'7px 16px', borderRadius:22, background:`${meta.color}10`, border:`2px solid ${meta.color}44`, fontSize:'0.86rem', fontWeight:700, color:meta.color, cursor:'pointer', transition:'transform 0.18s' }}
              onMouseOver={e => e.currentTarget.style.transform='translateY(-2px)'}
              onMouseOut={e => e.currentTarget.style.transform='translateY(0)'}>
              {meta.icon} {name}
            </div>
          ))}
        </div>
      </div>

      {/* Assignments */}
      <div style={{ background:'white', borderRadius:18, padding:'18px 20px', boxShadow:'var(--shadow-sm)' }}>
        <p style={{ fontWeight:700, fontSize:'0.78rem', color:'var(--text-secondary)', marginBottom:12, textTransform:'uppercase', letterSpacing:'0.05em' }}>📋 ASSIGNMENTS</p>
        {loadingA ? <p style={{ color:'var(--text-secondary)', fontSize:'0.88rem' }}>Loading…</p>
          : assignments.length === 0
            ? <div style={{ textAlign:'center', padding:'16px 0', color:'var(--text-secondary)' }}><span style={{ fontSize:30, display:'block', marginBottom:6 }}>📭</span><p style={{ margin:0, fontSize:'0.86rem' }}>No assignments yet!</p></div>
            : assignments.map(a => {
                const sm = SUBJECT_META[a.subject] || { icon:'📚', color:'#999' };
                const dl = daysLeft(a.dueDate);
                return (
                  <div key={a._id} onClick={() => navigate('/student/class')}
                    style={{ display:'flex', alignItems:'center', gap:12, padding:'11px 14px', borderRadius:12, background:`${sm.color}0d`, border:`1.5px solid ${sm.color}33`, marginBottom:8, cursor:'pointer' }}>
                    <span style={{ fontSize:24, flexShrink:0 }}>{sm.icon}</span>
                    <div style={{ flex:1, minWidth:0 }}>
                      <p style={{ margin:0, fontWeight:700, fontSize:'0.9rem', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{a.title}</p>
                      <p style={{ margin:'2px 0 0', fontSize:'0.75rem', color:'var(--text-secondary)' }}>{a.subject} · {a.teacherName}</p>
                    </div>
                    {dl && <span style={{ flexShrink:0, fontSize:'0.7rem', fontWeight:700, color:'white', background:dl.color, padding:'3px 9px', borderRadius:20 }}>{dl.label}</span>}
                  </div>
                );
              })
        }
        <button onClick={() => navigate('/student/class')}
          style={{ marginTop:10, width:'100%', padding:'9px', borderRadius:12, border:'2px dashed #6c5ce755', background:'transparent', color:'#6c5ce7', fontWeight:700, fontSize:'0.86rem', cursor:'pointer' }}>
          📝 See all assignments & submit →
        </button>
      </div>
    </section>
  );
}

// ── General Games preview on dashboard ────────────────────────────────────
function GameGrid() {
  const navigate = useNavigate();
  return (
    <section className="dashboard-section">
      <h2 className="section-heading">
        🌍 General Games
        <TTSButton text="General games for all students" size={18} />
        <button onClick={() => navigate('/student/games')}
          style={{ marginLeft: 'auto', padding: '5px 14px', borderRadius: 20, border: '2px solid #4ECDC4', background: 'transparent', color: '#4ECDC4', fontWeight: 700, fontSize: '0.82rem', cursor: 'pointer' }}>
          See All →
        </button>
      </h2>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px,1fr))', gap: 12, marginBottom: 12 }}>
        {GENERAL_GAMES_PREVIEW.map((game, idx) => (
          <div key={game.id}
            onClick={() => navigate(`/student/games/${game.id}`)}
            style={{
              background: game.gradient, boxShadow: game.shadow,
              borderRadius: 16, padding: '18px 12px', cursor: 'pointer',
              display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8,
              border: '2px solid rgba(255,255,255,0.15)',
              transition: 'transform 0.2s',
              minHeight: 120,
            }}
            onMouseOver={e => { e.currentTarget.style.transform = 'translateY(-5px)'; }}
            onMouseOut={e => { e.currentTarget.style.transform = 'translateY(0)'; }}>
            <span style={{ fontSize: 32 }}>{game.icon}</span>
            <span style={{ fontSize: '0.82rem', fontWeight: 800, color: 'white', textAlign: 'center', textShadow: '0 1px 3px rgba(0,0,0,0.3)', lineHeight: 1.25 }}>{game.title}</span>
            <span style={{ fontSize: '0.68rem', background: 'rgba(255,255,255,0.2)', color: 'white', padding: '2px 9px', borderRadius: 20, fontWeight: 600 }}>{game.subject}</span>
          </div>
        ))}
      </div>

      {/* Class games nudge */}
      <div style={{ background: 'linear-gradient(135deg,#eef2ff,#f5f3ff)', border: '2px solid #c4b5fd', borderRadius: 14, padding: '12px 18px', display: 'flex', alignItems: 'center', gap: 14 }}>
        <span style={{ fontSize: 28 }}>🏫</span>
        <div style={{ flex: 1 }}>
          <p style={{ margin: 0, fontWeight: 700, fontSize: '0.9rem', color: '#4c1d95' }}>Your Class Games</p>
          <p style={{ margin: '2px 0 0', fontSize: '0.78rem', color: '#7c3aed' }}>Games made just for your class level are in the Class section!</p>
        </div>
        <button onClick={() => navigate('/student/class')}
          style={{ padding: '8px 18px', borderRadius: 20, border: 'none', background: '#6c5ce7', color: 'white', fontWeight: 700, fontSize: '0.82rem', cursor: 'pointer', whiteSpace: 'nowrap' }}>
          Go to Class →
        </button>
      </div>
    </section>
  );
}

// ── Main StudentDashboard ──────────────────────────────────────────────────
function StudentDashboard() {
  const { user }  = useAuth();
  const navigate  = useNavigate();
  const [scores, setScores]   = useState([]);
  const [loading, setLoading] = useState(true);
  const [streak]              = useState(Math.floor(Math.random() * 14) + 1);

  const avatarEmoji = AVATAR_EMOJIS[(user?.avatarId || 1) - 1] || '😊';
  const userName    = user?.name?.split(' ')[0] || 'Friend';
  const classLevel  = user?.class || null;

  const readingProgress = Math.floor(Math.random() * 40) + 50;
  const mathProgress    = Math.floor(Math.random() * 40) + 40;
  const scienceProgress = Math.floor(Math.random() * 40) + 30;

  useEffect(() => {
    apiGet(`/scores/user/${user?.uid || user?.id}`)
      .then(data => setScores(Array.isArray(data) ? data.slice(0,5) : []))
      .catch(() => setScores([]))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner message="Loading your dashboard…" />;

  return (
    <div className="student-dashboard page-enter">

      {/* ── Welcome banner ── */}
      <div className="welcome-banner">
        <div className="welcome-avatar-wrapper">
          <div className="welcome-avatar">{avatarEmoji}</div>
        </div>
        <div className="welcome-text">
          <h1 className="welcome-heading">
            Hello, {userName}! {' '}
            <TTSButton text={`Hello ${userName}! Welcome back to DyslexiaLearn!`} size={20} />
          </h1>
          <p className="welcome-sub">
            {classLevel ? `Class ${classLevel} · ` : ''}Ready to learn something amazing today! 🌟
          </p>
        </div>
        <div className="streak-counter">
          <span className="streak-icon">🔥</span>
          <span className="streak-number">{streak}</span>
          <span className="streak-label">Day Streak!</span>
        </div>
      </div>

      {/* ── Progress rings ── */}
      <section className="dashboard-section">
        <h2 className="section-heading">
          📊 Your Progress
          <TTSButton text="Your learning progress in Reading, Math, and Science" size={18} />
        </h2>
        <div className="progress-grid">
          <ProgressRing percentage={readingProgress} color="var(--accent-coral)"  label="Reading" />
          <ProgressRing percentage={mathProgress}    color="var(--accent-teal)"   label="Math"    />
          <ProgressRing percentage={scienceProgress} color="var(--accent-purple)" label="Science" />
        </div>
      </section>

      {/* ── My Class section ── */}
      <MyClassPreview classLevel={classLevel} />

      {/* ── Game grid with class filtering ── */}
      <GameGrid classLevel={classLevel} />

      {/* ── Badge shelf ── */}
      <section className="dashboard-section">
        <h2 className="section-heading">
          🏅 Your Badges
          <TTSButton text="Your earned badges and achievements" size={18} />
        </h2>
        <div className="badge-shelf">
          {BADGE_TYPES.map((type, idx) => <BadgeCard key={type} type={type} earned={idx < 3} />)}
        </div>
      </section>

      {/* ── Quick launch ── */}
      <section className="dashboard-section">
        <h2 className="section-heading">🚀 Quick Launch</h2>
        <div className="quick-grid">
          {QUICK_LINKS.map((link, idx) => (
            <button key={link.to}
              className={`quick-tile animate-fadeInUp stagger-${idx + 1}`}
              style={{ background: link.gradient, boxShadow: link.shadow }}
              onClick={() => navigate(link.to)}>
              <span className="quick-icon">{link.icon}</span>
              <span className="quick-label">{link.label}</span>
              {link.live && <span className="quick-live-dot" />}
            </button>
          ))}
        </div>
      </section>

      {/* ── Recent activity ── */}
      <section className="dashboard-section">
        <h2 className="section-heading">
          📝 Recent Activity
          <TTSButton text="Your recent game scores and activities" size={18} />
        </h2>
        {scores.length > 0 ? (
          <div className="activity-list">
            {scores.map((score, idx) => (
              <div key={idx} className="activity-card">
                <div className="activity-icon-wrap">
                  <span className="activity-icon">🎮</span>
                </div>
                <div className="activity-info">
                  <span className="activity-name">{score.gameTitle || 'Game'}</span>
                  <span className="activity-date">
                    {score.completedAt ? new Date(score.completedAt).toLocaleDateString('en-IN') : 'Recently'}
                  </span>
                </div>
                <div className="activity-score">+{score.points || 0} pts</div>
              </div>
            ))}
          </div>
        ) : (
          <div className="activity-empty">
            <span className="activity-empty-icon">🎯</span>
            <p>No activity yet! Play a game to get started.</p>
            <button className="btn btn-teal" onClick={() => navigate('/student/games')}>
              Play Now 🎮
            </button>
          </div>
        )}
      </section>

      <Mascot />
      <SensoryControlPanel />
    </div>
  );
}

export default StudentDashboard;
