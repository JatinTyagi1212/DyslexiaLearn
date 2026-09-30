import { useNavigate, useParams } from 'react-router-dom';

// Map of game IDs to their display info
const GAME_INFO = {
  'abc-adventure':        { icon: '🔡', title: 'ABC Adventure',        class: 1, tag: 'Alphabet' },
  'rhyme-time':           { icon: '🎵', title: 'Rhyme Time',            class: 1, tag: 'Phonics' },
  'shape-sorter':         { icon: '🔷', title: 'Shape Sorter',          class: 1, tag: 'Shapes' },
  'picture-words':        { icon: '🖼️', title: 'Picture Words',         class: 1, tag: 'Vocabulary' },
  'sentence-builder':     { icon: '🏗️', title: 'Sentence Builder',      class: 2, tag: 'Grammar' },
  'sight-words':          { icon: '⚡', title: 'Sight Words Flash',      class: 2, tag: 'Reading' },
  'number-bonds':         { icon: '🔗', title: 'Number Bonds',           class: 2, tag: 'Math' },
  'missing-letter':       { icon: '❓', title: 'Missing Letter',         class: 2, tag: 'Spelling' },
  'word-scramble':        { icon: '🔀', title: 'Word Scramble',          class: 3, tag: 'Spelling' },
  'comprehension-quest':  { icon: '🗺️', title: 'Comprehension Quest',   class: 3, tag: 'Reading' },
  'multiplication-magic': { icon: '✨', title: 'Multiplication Magic',   class: 3, tag: 'Math' },
  'antonym-match':        { icon: '↔️', title: 'Antonym Match',          class: 3, tag: 'Vocabulary' },
  'grammar-galaxy':       { icon: '🚀', title: 'Grammar Galaxy',         class: 4, tag: 'Grammar' },
  'fraction-fun':         { icon: '🍕', title: 'Fraction Fun',           class: 4, tag: 'Math' },
  'science-quiz':         { icon: '🔬', title: 'Science Quiz',           class: 4, tag: 'Science' },
  'story-weaver':         { icon: '📜', title: 'Story Weaver',           class: 4, tag: 'Creative' },
};

const CLASS_COLORS = {
  1: { bg: 'linear-gradient(135deg,#f9ca24,#f0932b)', glow: 'rgba(249,202,36,0.3)' },
  2: { bg: 'linear-gradient(135deg,#0984e3,#74b9ff)', glow: 'rgba(9,132,227,0.3)'  },
  3: { bg: 'linear-gradient(135deg,#00cec9,#0984e3)', glow: 'rgba(0,206,201,0.3)'  },
  4: { bg: 'linear-gradient(135deg,#6c5ce7,#a29bfe)', glow: 'rgba(108,92,231,0.3)' },
};

export default function ComingSoon() {
  const { gameId } = useParams();
  const navigate   = useNavigate();
  const info       = GAME_INFO[gameId];
  const colors     = info ? CLASS_COLORS[info.class] : { bg: 'linear-gradient(135deg,#636e72,#b2bec3)', glow: 'rgba(99,110,114,0.3)' };

  return (
    <div style={{
      minHeight: '70vh',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '40px 20px',
      textAlign: 'center',
    }}>
      {/* Big icon bubble */}
      <div style={{
        width: 130, height: 130, borderRadius: '50%',
        background: colors.bg,
        boxShadow: `0 12px 40px ${colors.glow}`,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: 64, marginBottom: 28,
        animation: 'float 4s ease-in-out infinite',
      }}>
        {info?.icon || '🎮'}
      </div>

      {/* Title */}
      <h1 style={{ fontSize: '2rem', fontWeight: 800, marginBottom: 8 }}>
        {info?.title || 'Game'}
      </h1>

      {/* Class + tag badges */}
      {info && (
        <div style={{ display: 'flex', gap: 10, justifyContent: 'center', marginBottom: 20 }}>
          <span style={{
            background: colors.bg, color: 'white',
            padding: '4px 14px', borderRadius: 20,
            fontSize: '0.82rem', fontWeight: 700,
          }}>
            Class {info.class}
          </span>
          <span style={{
            background: '#f0f0f8', color: '#666',
            padding: '4px 14px', borderRadius: 20,
            fontSize: '0.82rem', fontWeight: 600,
          }}>
            {info.tag}
          </span>
        </div>
      )}

      {/* Coming soon message */}
      <div style={{
        background: 'white',
        borderRadius: 20,
        padding: '28px 36px',
        boxShadow: '0 8px 30px rgba(0,0,0,0.08)',
        maxWidth: 420, marginBottom: 32,
      }}>
        <span style={{ fontSize: 40, display: 'block', marginBottom: 12 }}>🚧</span>
        <h2 style={{ fontSize: '1.3rem', fontWeight: 800, marginBottom: 8 }}>
          Coming Soon!
        </h2>
        <p style={{ color: '#666', fontSize: '0.95rem', lineHeight: 1.6, margin: 0 }}>
          This game is being built by our team and will be ready very soon.
          Keep checking back — it's going to be awesome! 🌟
        </p>
      </div>

      {/* Actions */}
      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', justifyContent: 'center' }}>
        <button
          onClick={() => navigate('/student/games')}
          style={{
            padding: '12px 28px', borderRadius: 14, border: 'none',
            background: colors.bg, color: 'white',
            fontWeight: 700, fontSize: '1rem', cursor: 'pointer',
            boxShadow: `0 6px 20px ${colors.glow}`,
          }}
        >
          ← Back to Games
        </button>
        <button
          onClick={() => navigate('/student/dashboard')}
          style={{
            padding: '12px 28px', borderRadius: 14,
            border: '2px solid #ddd', background: 'white',
            color: '#555', fontWeight: 700, fontSize: '1rem', cursor: 'pointer',
          }}
        >
          🏠 Dashboard
        </button>
      </div>
    </div>
  );
}
