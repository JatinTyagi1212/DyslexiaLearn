import { useNavigate } from 'react-router-dom';
import './GamesHub.css';

const GAMES = [
  {
    id: 'calming-breath',
    icon: '💜',
    title: 'Calming Breath',
    description: 'Breathe with the sleeping creature. Relax your mind and body.',
    gradient: 'linear-gradient(135deg, #c87028, #a85020)',
    shadow: '0 8px 32px rgba(180,80,30,0.4)',
  },
  {
    id: 'word-fruits',
    icon: '🍎',
    title: 'Word Fruits',
    description: 'Listen to the sound and pick the matching word fruit!',
    gradient: 'linear-gradient(135deg, #a8d0e6, #ff758c)',
    shadow: '0 8px 32px rgba(255, 117, 140, 0.4)',
  },
  {
    id: 'letter-formation',
    icon: '✍️',
    title: 'Letter Formation',
    description: 'Trace letters in a futuristic lab. Collect gems as you go!',
    gradient: 'linear-gradient(135deg, #111111, #1a3c34)',
    shadow: '0 8px 32px rgba(26, 60, 52, 0.4)',
  },
  {
    id: 'deep-sea-spelling',
    icon: '🌊',
    title: 'Deep Sea Spelling',
    description: 'Spell words by catching underwater letter bubbles!',
    gradient: 'linear-gradient(180deg, #0a1628 0%, #2d6a9f 100%)',
    shadow: '0 8px 32px rgba(45, 106, 159, 0.4)',
  },
  {
    id: 'counting-fun',
    icon: '🔢',
    title: 'Counting Fun',
    description: 'Count the playful items and tap the correct number!',
    gradient: 'linear-gradient(135deg, #FFE66D, #FDCB6E)',
    shadow: '0 8px 24px rgba(255, 230, 109, 0.3)',
  },
  {
    id: 'water-cycle',
    icon: '💧',
    title: 'Water Cycle',
    description: 'Follow the water drop on an amazing journey!',
    gradient: 'linear-gradient(135deg, #00f2fe, #4facfe)',
    shadow: '0 8px 24px rgba(79, 172, 254, 0.3)',
  },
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
