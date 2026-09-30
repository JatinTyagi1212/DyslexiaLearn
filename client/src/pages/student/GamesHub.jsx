import { useNavigate } from 'react-router-dom';
import './GamesHub.css';

// ── General games — available to ALL classes ───────────────────────────────
// Class-specific games live in /student/class
const GENERAL_GAMES = [
  {
    id: 'bubble-pop',
    icon: '🫧',
    title: 'Phoneme Bubble Pop',
    description: 'Float through the ocean and pop bubbles with the right letter sound!',
    gradient: 'linear-gradient(180deg, #0a1628 0%, #0e4a7a 60%, #1a6b8a 100%)',
    shadow: '0 8px 32px rgba(14,74,122,0.5)',
    subject: 'Phonics',
  },
  {
    id: 'calming-breath',
    icon: '💜',
    title: 'Calming Breath',
    description: 'Breathe with the sleeping creature and relax your mind.',
    gradient: 'linear-gradient(135deg, #c87028, #a85020)',
    shadow: '0 8px 32px rgba(180,80,30,0.4)',
    subject: 'Wellness',
  },
  {
    id: 'word-fruits',
    icon: '🍎',
    title: 'Word Fruits',
    description: 'Listen to the sound and pick the matching word fruit!',
    gradient: 'linear-gradient(135deg, #a8d0e6, #ff758c)',
    shadow: '0 8px 32px rgba(255,117,140,0.4)',
    subject: 'Phonics',
  },
  {
    id: 'letter-formation',
    icon: '✍️',
    title: 'Letter Formation',
    description: 'Trace letters in a futuristic lab. Collect gems as you go!',
    gradient: 'linear-gradient(135deg, #111111, #1a3c34)',
    shadow: '0 8px 32px rgba(26,60,52,0.4)',
    subject: 'Writing',
  },
  {
    id: 'deep-sea-spelling',
    icon: '🌊',
    title: 'Deep Sea Spelling',
    description: 'Spell words by catching underwater letter bubbles!',
    gradient: 'linear-gradient(180deg, #0a1628 0%, #2d6a9f 100%)',
    shadow: '0 8px 32px rgba(45,106,159,0.4)',
    subject: 'Spelling',
  },
  {
    id: 'counting-fun',
    icon: '🔢',
    title: 'Counting Fun',
    description: 'Count the playful items and tap the correct number!',
    gradient: 'linear-gradient(135deg, #FFE66D, #FDCB6E)',
    shadow: '0 8px 24px rgba(255,230,109,0.3)',
    subject: 'Math',
  },
  {
    id: 'water-cycle',
    icon: '💧',
    title: 'Water Cycle',
    description: 'Follow the water drop on an amazing science journey!',
    gradient: 'linear-gradient(135deg, #00f2fe, #4facfe)',
    shadow: '0 8px 24px rgba(79,172,254,0.3)',
    subject: 'Science',
  },
  {
    id: 'phonics-blender',
    icon: '🔤',
    title: 'Phonics Blender',
    description: 'Build words with letter sounds! Drag letters to spell.',
    gradient: 'linear-gradient(135deg, #FF6B6B, #ee5a24)',
    shadow: '0 8px 24px rgba(255,107,107,0.3)',
    subject: 'Phonics',
  },
  {
    id: 'word-tracker',
    icon: '👁️',
    title: 'Word Tracker',
    description: 'Follow the moving words! Find and tap the right one.',
    gradient: 'linear-gradient(135deg, #4ECDC4, #44bd9e)',
    shadow: '0 8px 24px rgba(78,205,196,0.3)',
    subject: 'Reading',
  },
  {
    id: 'spelling-memory',
    icon: '🧩',
    title: 'Spelling Memory',
    description: 'Match words with pictures! Flip cards and find pairs.',
    gradient: 'linear-gradient(135deg, #A29BFE, #6c5ce7)',
    shadow: '0 8px 24px rgba(162,155,254,0.3)',
    subject: 'Spelling',
  },
  {
    id: 'reading-fluency',
    icon: '📖',
    title: 'Reading Fluency',
    description: 'Read along with highlights! Answer fun questions after.',
    gradient: 'linear-gradient(135deg, #FDCB6E, #e17055)',
    shadow: '0 8px 24px rgba(253,203,110,0.3)',
    subject: 'Reading',
  },
  {
    id: 'recorded-lectures',
    icon: '📽️',
    title: 'Recorded Lectures',
    description: 'Watch recorded lessons from your teachers at your own pace.',
    gradient: 'linear-gradient(135deg, #2d3436, #636e72)',
    shadow: '0 8px 24px rgba(45,52,54,0.4)',
    isExternal: true,
    subject: 'Lessons',
  },
];

const SUBJECT_COLORS = {
  Phonics:  { color: '#7c3aed', bg: '#ede9fe' },
  Wellness: { color: '#059669', bg: '#d1fae5' },
  Writing:  { color: '#0369a1', bg: '#e0f2fe' },
  Spelling: { color: '#dc2626', bg: '#fee2e2' },
  Math:     { color: '#d97706', bg: '#fef3c7' },
  Science:  { color: '#0891b2', bg: '#cffafe' },
  Reading:  { color: '#db2777', bg: '#fce7f3' },
  Lessons:  { color: '#374151', bg: '#f3f4f6' },
};

function GamesHub() {
  const navigate = useNavigate();

  const goTo = (game) =>
    game.isExternal
      ? navigate('/student/lessons')
      : navigate(`/student/games/${game.id}`);

  return (
    <div className="games-hub page-enter">

      {/* ── Header ── */}
      <div className="games-header">
        <h1 className="games-title">
          <span className="games-title-icon">🌍</span> General Games
        </h1>
        <p className="games-subtitle">
          Fun learning activities for all students — play anytime!
        </p>
        <div style={{
          display: 'inline-flex', alignItems: 'center', gap: 8,
          marginTop: 8, background: 'rgba(255,255,255,0.15)',
          padding: '6px 16px', borderRadius: 20, fontSize: '0.85rem',
        }}>
          🏫 Want your class-specific games?
          <button
            onClick={() => navigate('/student/class')}
            style={{ background: 'white', border: 'none', borderRadius: 12, padding: '4px 12px', fontWeight: 700, cursor: 'pointer', fontSize: '0.82rem', color: '#6c5ce7' }}>
            Go to Class →
          </button>
        </div>
      </div>

      {/* ── Games grid ── */}
      <div className="games-grid">
        {GENERAL_GAMES.map((game, idx) => {
          const sc = SUBJECT_COLORS[game.subject] || { color: '#555', bg: '#f5f5f5' };
          return (
            <div
              key={game.id}
              className={`game-card animate-fadeInUp stagger-${(idx % 6) + 1}`}
              style={{ background: game.gradient, boxShadow: game.shadow, position: 'relative' }}
              onClick={() => goTo(game)}
              role="button"
              tabIndex={0}
              onKeyDown={e => e.key === 'Enter' && goTo(game)}
            >
              {/* Subject tag */}
              <span style={{
                position: 'absolute', top: 10, right: 10,
                background: sc.bg, color: sc.color,
                fontSize: '0.68rem', fontWeight: 700,
                padding: '2px 9px', borderRadius: 20,
              }}>
                {game.subject}
              </span>

              <span className="game-card-icon">{game.icon}</span>
              <h3 className="game-card-title">{game.title}</h3>
              <p className="game-card-desc">{game.description}</p>
              <button className="game-play-btn">
                {game.isExternal ? 'Watch ▶' : 'Play Now ▶'}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default GamesHub;
