import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import { apiGet, apiPost } from '../../utils/api.js';
import TTSButton from '../../components/TTSButton.jsx';
import LoadingSpinner from '../../components/LoadingSpinner.jsx';

// ── Class-specific games (only shown inside Class page) ───────────────────
const CLASS_GAMES = {
  1: [
    { id: 'abc-adventure',  icon: '🔡', title: 'ABC Adventure',  desc: 'Fly through the sky and collect all 26 letters!',        gradient: 'linear-gradient(135deg,#f9ca24,#f0932b)', tag: 'Alphabet'  },
    { id: 'rhyme-time',     icon: '🎵', title: 'Rhyme Time',     desc: 'Find the word that rhymes. Tune your ear!',              gradient: 'linear-gradient(135deg,#e84393,#d63031)', tag: 'Phonics'   },
    { id: 'shape-sorter',   icon: '🔷', title: 'Shape Sorter',   desc: 'Drag shapes into the right holes.',                     gradient: 'linear-gradient(135deg,#6c5ce7,#fd79a8)', tag: 'Shapes'    },
    { id: 'picture-words',  icon: '🖼️', title: 'Picture Words',  desc: 'Look at a picture and spell the word!',                 gradient: 'linear-gradient(135deg,#00b894,#00cec9)', tag: 'Vocabulary' },
  ],
  2: [
    { id: 'sentence-builder', icon: '🏗️', title: 'Sentence Builder', desc: 'Drag words into the right order!',                gradient: 'linear-gradient(135deg,#0984e3,#74b9ff)', tag: 'Grammar'  },
    { id: 'sight-words',      icon: '⚡', title: 'Sight Words Flash', desc: 'Flash cards of the most common words!',            gradient: 'linear-gradient(135deg,#fdcb6e,#e17055)', tag: 'Reading'  },
    { id: 'number-bonds',     icon: '🔗', title: 'Number Bonds',     desc: 'Find pairs of numbers that add up to 10!',          gradient: 'linear-gradient(135deg,#55efc4,#00b894)', tag: 'Math'     },
    { id: 'missing-letter',   icon: '❓', title: 'Missing Letter',   desc: 'A word has a missing letter — can you find it?',    gradient: 'linear-gradient(135deg,#a29bfe,#6c5ce7)', tag: 'Spelling' },
  ],
  3: [
    { id: 'word-scramble',        icon: '🔀', title: 'Word Scramble',        desc: 'Unscramble the jumbled letters!',           gradient: 'linear-gradient(135deg,#e17055,#d63031)', tag: 'Spelling'   },
    { id: 'comprehension-quest',  icon: '🗺️', title: 'Comprehension Quest',  desc: 'Read a short story then answer questions!', gradient: 'linear-gradient(135deg,#00cec9,#0984e3)', tag: 'Reading'    },
    { id: 'multiplication-magic', icon: '✨', title: 'Multiplication Magic', desc: 'Solve multiplication to cast spells!',       gradient: 'linear-gradient(135deg,#6c5ce7,#a29bfe)', tag: 'Math'       },
    { id: 'antonym-match',        icon: '↔️', title: 'Antonym Match',        desc: 'Match words with their opposites!',         gradient: 'linear-gradient(135deg,#fd79a8,#e84393)', tag: 'Vocabulary' },
  ],
  4: [
    { id: 'grammar-galaxy', icon: '🚀', title: 'Grammar Galaxy', desc: 'Fix grammar errors to power your rocket!',            gradient: 'linear-gradient(135deg,#0a1628,#6c5ce7)', tag: 'Grammar'  },
    { id: 'fraction-fun',   icon: '🍕', title: 'Fraction Fun',   desc: 'Slice the pizza! Learn fractions visually.',          gradient: 'linear-gradient(135deg,#e17055,#fdcb6e)', tag: 'Math'     },
    { id: 'science-quiz',   icon: '🔬', title: 'Science Quiz',   desc: 'Test your knowledge of plants, animals & earth!',    gradient: 'linear-gradient(135deg,#00b894,#55efc4)', tag: 'Science'  },
    { id: 'story-weaver',   icon: '📜', title: 'Story Weaver',   desc: 'Choose what happens next in the story!',             gradient: 'linear-gradient(135deg,#fdcb6e,#e84393)', tag: 'Creative' },
  ],
};

// ── Class games section component ─────────────────────────────────────────
function ClassGamesSection({ classLevel }) {
  const navigate = useNavigate();
  const games    = CLASS_GAMES[classLevel] || [];

  if (!classLevel || games.length === 0) return null;

  return (
    <section style={{ marginBottom: 28 }}>
      <h2 style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: '1.15rem', fontWeight: 800, marginBottom: 16 }}>
        🎮 Class {classLevel} Games
        <span style={{ fontSize: '0.75rem', background: '#6c5ce7', color: 'white', padding: '3px 12px', borderRadius: 20, fontWeight: 700 }}>
          Your Level
        </span>
      </h2>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px,1fr))', gap: 14 }}>
        {games.map((game, idx) => (
          <div
            key={game.id}
            onClick={() => navigate(`/student/games/${game.id}`)}
            style={{
              background: game.gradient,
              borderRadius: 18, padding: '20px 16px',
              cursor: 'pointer', display: 'flex',
              flexDirection: 'column', alignItems: 'center',
              gap: 10, minHeight: 150,
              border: '3px solid rgba(255,255,255,0.18)',
              boxShadow: '0 6px 24px rgba(0,0,0,0.18)',
              transition: 'transform 0.2s, box-shadow 0.2s',
              position: 'relative',
            }}
            onMouseOver={e => { e.currentTarget.style.transform = 'translateY(-5px)'; e.currentTarget.style.boxShadow = '0 14px 32px rgba(0,0,0,0.25)'; }}
            onMouseOut={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 6px 24px rgba(0,0,0,0.18)'; }}
          >
            {/* Subject tag */}
            <span style={{
              position: 'absolute', top: 10, right: 10,
              background: 'rgba(255,255,255,0.22)', color: 'white',
              fontSize: '0.65rem', fontWeight: 700,
              padding: '2px 8px', borderRadius: 20,
              backdropFilter: 'blur(4px)',
            }}>{game.tag}</span>

            <span style={{ fontSize: 36 }}>{game.icon}</span>
            <span style={{ fontSize: '0.9rem', fontWeight: 800, color: 'white', textAlign: 'center', textShadow: '0 1px 4px rgba(0,0,0,0.3)', lineHeight: 1.3 }}>{game.title}</span>
            <span style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.85)', textAlign: 'center' }}>{game.desc}</span>
            <button style={{ marginTop: 4, padding: '5px 18px', borderRadius: 20, border: '2px solid rgba(255,255,255,0.5)', background: 'rgba(255,255,255,0.15)', color: 'white', fontWeight: 700, fontSize: '0.8rem', cursor: 'pointer' }}>
              Play ▶
            </button>
          </div>
        ))}
      </div>
    </section>
  );
}

const SUBJECT_META = {
  Reading:          { icon: '📖', color: '#FF6B6B', bg: '#fff0f0', games: ['/student/games/reading-fluency','/student/games/word-tracker'] },
  Math:             { icon: '🔢', color: '#4ECDC4', bg: '#f0fffe', games: ['/student/games/counting-fun'] },
  Science:          { icon: '🔬', color: '#A29BFE', bg: '#f5f0ff', games: ['/student/games/water-cycle'] },
  English:          { icon: '🔤', color: '#FDCB6E', bg: '#fffdf0', games: ['/student/games/phonics-blender','/student/games/spelling-memory'] },
  Hindi:            { icon: '🇮🇳', color: '#00b09b', bg: '#f0fff9', games: [] },
  'Social Studies': { icon: '🌍', color: '#fd79a8', bg: '#fff0f7', games: [] },
};

function daysLeft(dueDate) {
  if (!dueDate) return null;
  const diff = Math.ceil((new Date(dueDate) - new Date()) / (1000 * 60 * 60 * 24));
  if (diff < 0) return { label: 'Overdue', color: '#e17055' };
  if (diff === 0) return { label: 'Due today!', color: '#e17055' };
  if (diff === 1) return { label: 'Due tomorrow', color: '#e67e22' };
  return { label: `${diff} days left`, color: '#00b09b' };
}

export default function MyClass() {
  const { user }  = useAuth();
  const navigate  = useNavigate();
  const [tab, setTab]           = useState('overview'); // overview | assignments
  const [activeSubject, setActiveSubject] = useState(null);
  const [assignments, setAssignments]     = useState([]);
  const [loading, setLoading]             = useState(true);
  const [submitting, setSubmitting]       = useState(null);
  const [submitNote, setSubmitNote]       = useState('');
  const [submitted, setSubmitted]         = useState({});

  const classLevel = user?.class;

  useEffect(() => {
    apiGet('/assignments')
      .then(data => {
        const arr = Array.isArray(data) ? data : [];
        setAssignments(arr);
        // Pre-compute which ones this student submitted
        const sub = {};
        arr.forEach(a => {
          const s = a.submissions?.find(s => s.studentId === (user?.uid || user?.id));
          if (s) sub[a._id] = s;
        });
        setSubmitted(sub);
      })
      .catch(() => setAssignments([]))
      .finally(() => setLoading(false));
  }, []);

  const handleSubmit = async (assignmentId) => {
    try {
      await apiPost(`/assignments/${assignmentId}/submit`, { note: submitNote });
      setSubmitted(prev => ({ ...prev, [assignmentId]: { status: 'submitted', note: submitNote } }));
      setSubmitting(null);
      setSubmitNote('');
    } catch (err) {
      alert(err.message || 'Submission failed');
    }
  };

  const subjects = Object.entries(SUBJECT_META);

  if (loading) return <LoadingSpinner message="Loading your class..." />;

  return (
    <div className="student-dashboard page-enter">
      {/* Header */}
      <div className="welcome-banner" style={{ marginBottom: 24 }}>
        <div className="welcome-avatar-wrapper">
          <div className="welcome-avatar">🏫</div>
        </div>
        <div className="welcome-text">
          <h1 className="welcome-heading">
            My Class {classLevel ? `— Class ${classLevel}` : ''}
            <TTSButton text={`My class page for class ${classLevel}`} size={20} />
          </h1>
          <p className="welcome-sub">Your subjects, lessons, and assignments — all in one place.</p>
        </div>
      </div>

      {/* ── Class-specific games (only for this student's class) ── */}
      <ClassGamesSection classLevel={classLevel} />

      {/* Tab switcher */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 24 }}>
        {[['overview','📚 Subjects'],['assignments','📋 Assignments']].map(([key, label]) => (
          <button key={key}
            onClick={() => setTab(key)}
            style={{
              padding: '10px 22px', borderRadius: 12, border: 'none', cursor: 'pointer',
              fontWeight: 700, fontSize: '0.95rem',
              background: tab === key ? 'var(--accent-purple,#6c5ce7)' : 'var(--bg-card)',
              color: tab === key ? 'white' : 'var(--text-secondary)',
              boxShadow: tab === key ? '0 4px 14px rgba(108,92,231,0.3)' : 'var(--shadow-sm)',
            }}>
            {label}
          </button>
        ))}
      </div>

      {/* ── OVERVIEW TAB ── */}
      {tab === 'overview' && (
        <div>
          {/* Subject cards grid */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px,1fr))', gap: 16, marginBottom: 28 }}>
            {subjects.map(([name, meta]) => {
              const subAssignments = assignments.filter(a => a.subject === name);
              const pending = subAssignments.filter(a => !submitted[a._id]).length;
              return (
                <div key={name}
                  onClick={() => setActiveSubject(activeSubject === name ? null : name)}
                  style={{
                    background: meta.bg, border: `2px solid ${meta.color}44`,
                    borderRadius: 16, padding: '18px 20px', cursor: 'pointer',
                    boxShadow: activeSubject === name ? `0 4px 20px ${meta.color}33` : 'var(--shadow-sm)',
                    transform: activeSubject === name ? 'translateY(-3px)' : 'none',
                    transition: 'all 0.2s ease',
                  }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
                    <span style={{ fontSize: 36 }}>{meta.icon}</span>
                    <div>
                      <h3 style={{ margin: 0, color: meta.color, fontSize: '1.05rem' }}>{name}</h3>
                      <p style={{ margin: 0, fontSize: '0.78rem', color: '#666' }}>
                        {subAssignments.length} assignment{subAssignments.length !== 1 ? 's' : ''}
                        {pending > 0 && <span style={{ color: '#e17055', marginLeft: 6, fontWeight: 700 }}>• {pending} pending</span>}
                      </p>
                    </div>
                  </div>

                  {/* Practice games for this subject */}
                  {meta.games.length > 0 && (
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                      {meta.games.map(g => (
                        <button key={g}
                          onClick={e => { e.stopPropagation(); navigate(g); }}
                          style={{
                            padding: '4px 12px', borderRadius: 20, border: `1.5px solid ${meta.color}`,
                            background: 'transparent', color: meta.color, fontSize: '0.78rem',
                            fontWeight: 600, cursor: 'pointer',
                          }}>
                          ▶ {g.split('/').pop().replace(/-/g,' ')}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Expanded subject view */}
          {activeSubject && (() => {
            const meta = SUBJECT_META[activeSubject];
            const subAssignments = assignments.filter(a => a.subject === activeSubject);
            return (
              <div style={{ background: meta.bg, border: `2px solid ${meta.color}55`, borderRadius: 16, padding: 24, marginBottom: 24 }}>
                <h3 style={{ color: meta.color, marginTop: 0, display: 'flex', alignItems: 'center', gap: 8 }}>
                  {meta.icon} {activeSubject} — Assignments
                </h3>
                {subAssignments.length === 0 ? (
                  <p style={{ color: '#888', fontStyle: 'italic' }}>No assignments for {activeSubject} yet.</p>
                ) : (
                  subAssignments.map(a => <AssignmentCard key={a._id} a={a} submitted={submitted} submitting={submitting}
                    submitNote={submitNote} setSubmitNote={setSubmitNote} setSubmitting={setSubmitting} handleSubmit={handleSubmit} />)
                )}
              </div>
            );
          })()}
        </div>
      )}

      {/* ── ASSIGNMENTS TAB ── */}
      {tab === 'assignments' && (
        <div>
          {assignments.length === 0 ? (
            <div className="activity-empty">
              <span className="activity-empty-icon">📭</span>
              <p>No assignments yet. Your teacher hasn't posted any.</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {assignments.map(a => (
                <AssignmentCard key={a._id} a={a} submitted={submitted} submitting={submitting}
                  submitNote={submitNote} setSubmitNote={setSubmitNote} setSubmitting={setSubmitting} handleSubmit={handleSubmit} />
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ── Assignment Card component ───────────────────────────────────────────────
function AssignmentCard({ a, submitted, submitting, submitNote, setSubmitNote, setSubmitting, handleSubmit }) {
  const meta = SUBJECT_META[a.subject] || { icon: '📚', color: '#999', bg: '#f9f9f9' };
  const dl   = daysLeft(a.dueDate);
  const isSubmitted = !!submitted[a._id];
  const isSubmitting = submitting === a._id;

  return (
    <div style={{
      background: 'var(--bg-card)', borderRadius: 14, padding: '16px 20px',
      border: `1.5px solid ${meta.color}33`, boxShadow: 'var(--shadow-sm)',
    }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 14 }}>
        <span style={{ fontSize: 28, flexShrink: 0 }}>{meta.icon}</span>
        <div style={{ flex: 1 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
            <h4 style={{ margin: 0, fontSize: '1rem' }}>{a.title}</h4>
            {dl && (
              <span style={{
                fontSize: '0.75rem', fontWeight: 700, color: 'white', background: dl.color,
                padding: '3px 10px', borderRadius: 20, whiteSpace: 'nowrap',
              }}>{dl.label}</span>
            )}
          </div>
          <p style={{ margin: '4px 0 6px', fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
            {a.subject} · Assigned by {a.teacherName}
            {a.dueDate && <> · Due: {new Date(a.dueDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</>}
          </p>
          {a.description && <p style={{ margin: '6px 0 10px', fontSize: '0.88rem', color: 'var(--text-primary)' }}>{a.description}</p>}

          {isSubmitted ? (
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, background: '#00b09b20', color: '#00b09b', padding: '5px 14px', borderRadius: 20, fontSize: '0.82rem', fontWeight: 700 }}>
              ✅ Submitted
            </div>
          ) : isSubmitting ? (
            <div style={{ marginTop: 8 }}>
              <textarea
                value={submitNote}
                onChange={e => setSubmitNote(e.target.value)}
                placeholder="Add a note for your teacher (optional)..."
                style={{ width: '100%', borderRadius: 8, border: '1.5px solid #ddd', padding: '8px', fontSize: '0.88rem', resize: 'vertical', minHeight: 70, boxSizing: 'border-box' }}
              />
              <div style={{ display: 'flex', gap: 8, marginTop: 6 }}>
                <button onClick={() => handleSubmit(a._id)}
                  style={{ padding: '7px 18px', borderRadius: 8, border: 'none', background: meta.color, color: 'white', fontWeight: 700, cursor: 'pointer', fontSize: '0.88rem' }}>
                  ✅ Submit
                </button>
                <button onClick={() => setSubmitting(null)}
                  style={{ padding: '7px 14px', borderRadius: 8, border: '1.5px solid #ddd', background: 'white', cursor: 'pointer', fontSize: '0.88rem' }}>
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <button onClick={() => { setSubmitting(a._id); setSubmitNote(''); }}
              style={{ padding: '7px 18px', borderRadius: 8, border: `1.5px solid ${meta.color}`, background: 'transparent', color: meta.color, fontWeight: 700, cursor: 'pointer', fontSize: '0.88rem', marginTop: 4 }}>
              📤 Mark as Done
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
