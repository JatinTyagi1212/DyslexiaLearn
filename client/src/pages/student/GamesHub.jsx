import { useNavigate } from 'react-router-dom';
import './GamesHub.css';

const GAMES = [
  {
    id: 'phonics-blender',
    icon: '🔤',
    title: 'Phonics Blender',
    description: 'Build words with letter sounds! Drag letters to spell fun words.',
    gradient: 'linear-gradient(135deg, #FF6B6B, #ee5a24)',
    shadow: '0 8px 24px rgba(255, 107, 107, 0.3)',
  },
  {
    id: 'word-tracker',
    icon: '👁️',
    title: 'Word Tracker',
    description: 'Follow the moving words! Find and tap the right word.',
    gradient: 'linear-gradient(135deg, #4ECDC4, #44bd9e)',
    shadow: '0 8px 24px rgba(78, 205, 196, 0.3)',
  },
  {
    id: 'spelling-memory',
    icon: '🧩',
    title: 'Spelling Memory',
    description: 'Match words with pictures! Flip cards and find pairs.',
    gradient: 'linear-gradient(135deg, #A29BFE, #6c5ce7)',
    shadow: '0 8px 24px rgba(162, 155, 254, 0.3)',
  },
  {
    id: 'reading-fluency',
    icon: '📖',
    title: 'Reading Fluency',
    description: 'Read along with highlights! Answer fun questions after reading.',
    gradient: 'linear-gradient(135deg, #FDCB6E, #e17055)',
    shadow: '0 8px 24px rgba(253, 203, 110, 0.3)',
  },
];

function GamesHub() {
  const navigate = useNavigate();

  return (
    <div className="games-hub page-enter">
      <div className="games-header">
        <h1 className="games-title">
          <span className="games-title-icon">🎮</span> Game Zone
        </h1>
        <p className="games-subtitle">Pick a game and start learning while having fun!</p>
      </div>

      <div className="games-grid">
        {GAMES.map((game, idx) => (
          <div
            key={game.id}
            className={`game-card animate-fadeInUp stagger-${idx + 1}`}
            style={{ background: game.gradient, boxShadow: game.shadow }}
            onClick={() => navigate(`/student/games/${game.id}`)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => e.key === 'Enter' && navigate(`/student/games/${game.id}`)}
          >
            <span className="game-card-icon">{game.icon}</span>
            <h3 className="game-card-title">{game.title}</h3>
            <p className="game-card-desc">{game.description}</p>
            <button className="game-play-btn">
              Play Now ▶
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

export default GamesHub;
