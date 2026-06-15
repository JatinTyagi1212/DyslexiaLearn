import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiPost } from '../../../utils/api.js';
import './SpellingMemory.css';

const PAIRS = [
  { word: 'cat', emoji: '🐱' },
  { word: 'sun', emoji: '☀️' },
  { word: 'tree', emoji: '🌳' },
  { word: 'fish', emoji: '🐟' },
  { word: 'star', emoji: '⭐' },
  { word: 'book', emoji: '📚' },
];

function shuffleArray(arr) {
  const shuffled = [...arr];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

function createCards() {
  const cards = [];
  PAIRS.forEach((pair, idx) => {
    cards.push({ id: idx * 2, pairId: idx, content: pair.word, type: 'word' });
    cards.push({ id: idx * 2 + 1, pairId: idx, content: pair.emoji, type: 'emoji' });
  });
  return shuffleArray(cards);
}

function SpellingMemory() {
  const navigate = useNavigate();
  const [cards, setCards] = useState(() => createCards());
  const [flipped, setFlipped] = useState([]);
  const [matched, setMatched] = useState([]);
  const [moves, setMoves] = useState(0);
  const [timer, setTimer] = useState(0);
  const [gameActive, setGameActive] = useState(true);
  const [completed, setCompleted] = useState(false);
  const [canFlip, setCanFlip] = useState(true);

  // Timer
  useEffect(() => {
    if (!gameActive || completed) return;
    const interval = setInterval(() => {
      setTimer((t) => t + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [gameActive, completed]);

  const handleCardClick = (cardId) => {
    if (!canFlip) return;
    if (flipped.includes(cardId)) return;
    if (matched.includes(cardId)) return;
    if (flipped.length >= 2) return;

    const newFlipped = [...flipped, cardId];
    setFlipped(newFlipped);

    if (newFlipped.length === 2) {
      setMoves((m) => m + 1);
      setCanFlip(false);

      const [first, second] = newFlipped;
      const card1 = cards.find((c) => c.id === first);
      const card2 = cards.find((c) => c.id === second);

      if (card1.pairId === card2.pairId) {
        // Match!
        setTimeout(() => {
          setMatched((prev) => [...prev, first, second]);
          setFlipped([]);
          setCanFlip(true);

          // Check completion
          if (matched.length + 2 === cards.length) {
            handleGameComplete();
          }
        }, 600);
      } else {
        // No match
        setTimeout(() => {
          setFlipped([]);
          setCanFlip(true);
        }, 1500);
      }
    }
  };

  const handleGameComplete = async () => {
    setCompleted(true);
    setGameActive(false);
    const points = Math.max(100 - moves * 2, 30);
    try {
      await apiPost('/scores', {
        gameType: 'spelling',
        points,
        level: 1,
      });
    } catch (err) {
      console.log('Could not save score:', err.message);
    }
  };

  const formatTime = (seconds) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  const restartGame = () => {
    setCards(createCards());
    setFlipped([]);
    setMatched([]);
    setMoves(0);
    setTimer(0);
    setGameActive(true);
    setCompleted(false);
    setCanFlip(true);
  };

  const finalPoints = Math.max(100 - moves * 2, 30);

  if (completed) {
    return (
      <div className="spelling-game page-enter">
        <div className="game-celebration">
          <div className="celebration-stars">
            {[...Array(12)].map((_, i) => (
              <span key={i} className="star-particle" style={{
                left: `${Math.random() * 100}%`,
                animationDelay: `${Math.random() * 2}s`,
                fontSize: `${Math.random() * 20 + 16}px`,
              }}>⭐</span>
            ))}
          </div>
          <span className="celebration-icon">🧩</span>
          <h1 className="celebration-title">All Matched!</h1>
          <p className="celebration-subtitle">
            You found all pairs in {moves} moves and {formatTime(timer)}!
          </p>
          <div className="celebration-score">
            <span className="celebration-score-label">Score</span>
            <span className="celebration-score-value">{finalPoints}</span>
          </div>
          <div className="celebration-actions">
            <button className="btn btn-teal" onClick={restartGame}>
              🔄 Play Again
            </button>
            <button className="btn btn-coral" onClick={() => navigate('/student/games')}>
              🎮 More Games
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="spelling-game page-enter">
      {/* Header */}
      <div className="game-top-bar">
        <button className="btn btn-ghost btn-sm" onClick={() => navigate('/student/games')}>
          ← Back
        </button>
        <div className="sm-stats">
          <span className="sm-stat">🃏 Moves: {moves}</span>
          <span className="sm-stat">⏱️ {formatTime(timer)}</span>
        </div>
      </div>

      <div className="sm-content">
        <h2 className="sm-title">🧩 Match the Pairs!</h2>
        <p className="sm-subtitle">Find the word that matches each emoji</p>

        {/* Card grid */}
        <div className="sm-grid">
          {cards.map((card) => {
            const isFlipped = flipped.includes(card.id);
            const isMatched = matched.includes(card.id);
            const showFace = isFlipped || isMatched;

            return (
              <div
                key={card.id}
                className={`sm-card ${showFace ? 'sm-card-flipped' : ''} ${isMatched ? 'sm-card-matched' : ''}`}
                onClick={() => handleCardClick(card.id)}
                role="button"
                tabIndex={0}
                aria-label={showFace ? card.content : 'Hidden card'}
                onKeyDown={(e) => e.key === 'Enter' && handleCardClick(card.id)}
              >
                <div className="sm-card-inner">
                  <div className="sm-card-front">
                    <span className="sm-card-back-icon">❓</span>
                  </div>
                  <div className="sm-card-back">
                    <span className={card.type === 'emoji' ? 'sm-card-emoji' : 'sm-card-word'}>
                      {card.content}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default SpellingMemory;
