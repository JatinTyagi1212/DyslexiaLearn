import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiPost } from '../../../utils/api.js';
import TTSButton from '../../../components/TTSButton.jsx';
import './WordTracker.css';

const WORD_SETS = [
  { target: 'APPLE', others: ['MAPLE', 'AMPLE', 'APPLY', 'ANKLE'] },
  { target: 'BOOK', others: ['LOOK', 'COOK', 'BOOT', 'HOOK'] },
  { target: 'CLOUD', others: ['CLOWN', 'COULD', 'CLOSE', 'CLOTH'] },
  { target: 'DANCE', others: ['DINE', 'DENSE', 'DAZE', 'DARE'] },
  { target: 'EARTH', others: ['HEART', 'EARLY', 'EATEN', 'EAGLE'] },
  { target: 'FISH', others: ['WISH', 'DISH', 'FIST', 'FIVE'] },
  { target: 'GREEN', others: ['GREET', 'GREAT', 'GRAIN', 'GROWN'] },
  { target: 'HAPPY', others: ['HIPPY', 'HASTE', 'HANDY', 'HASTY'] },
  { target: 'ICE', others: ['ACE', 'IRE', 'ARC', 'AWE'] },
  { target: 'JUMP', others: ['BUMP', 'PUMP', 'DUMP', 'LUMP'] },
];

function WordTracker() {
  const navigate = useNavigate();
  const [round, setRound] = useState(0);
  const [score, setScore] = useState(0);
  const [feedback, setFeedback] = useState('');
  const [feedbackType, setFeedbackType] = useState('');
  const [completed, setCompleted] = useState(false);
  const [speed, setSpeed] = useState(12);
  const [clickedWord, setClickedWord] = useState('');
  const gameAreaRef = useRef(null);

  const currentSet = WORD_SETS[round] || WORD_SETS[0];
  const allWords = [...currentSet.others, currentSet.target].sort(() => Math.random() - 0.5);

  // Assign random vertical positions
  const [wordPositions] = useState(() =>
    allWords.map((_, i) => ({
      top: 15 + (i * 16) % 70,
      delay: Math.random() * 3,
    }))
  );

  const handleWordClick = (word) => {
    if (clickedWord) return;
    setClickedWord(word);

    if (word === currentSet.target) {
      setScore((s) => s + 10);
      setFeedback('Correct! 🎉');
      setFeedbackType('success');

      setTimeout(() => {
        if (round < WORD_SETS.length - 1) {
          setRound((r) => r + 1);
          setFeedback('');
          setClickedWord('');
        } else {
          handleGameComplete(score + 10);
        }
      }, 1200);
    } else {
      setFeedback('Not quite, look again! 👀');
      setFeedbackType('error');
      setTimeout(() => {
        setFeedback('');
        setClickedWord('');
      }, 1500);
    }
  };

  const handleGameComplete = async (finalScore) => {
    setCompleted(true);
    try {
      await apiPost('/scores', {
        gameType: 'word-tracker',
        points: finalScore,
        level: 1,
      });
    } catch (err) {
      console.log('Could not save score:', err.message);
    }
  };

  const progress = ((round + (completed ? 1 : 0)) / WORD_SETS.length) * 100;

  if (completed) {
    return (
      <div className="word-tracker-game page-enter">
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
          <span className="celebration-icon">🏆</span>
          <h1 className="celebration-title">Fantastic!</h1>
          <p className="celebration-subtitle">You tracked all the words!</p>
          <div className="celebration-score">
            <span className="celebration-score-label">Total Score</span>
            <span className="celebration-score-value">{score}</span>
          </div>
          <div className="celebration-actions">
            <button className="btn btn-teal" onClick={() => {
              setRound(0);
              setScore(0);
              setCompleted(false);
              setFeedback('');
              setClickedWord('');
            }}>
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
    <div className="word-tracker-game page-enter">
      {/* Header */}
      <div className="game-top-bar">
        <button className="btn btn-ghost btn-sm" onClick={() => navigate('/student/games')}>
          ← Back
        </button>
        <div className="game-score-display">
          ⭐ {score} pts
        </div>
      </div>

      {/* Progress */}
      <div className="game-progress-bar">
        <div className="game-progress-fill" style={{ width: `${progress}%` }}></div>
      </div>

      <div className="wt-content">
        <h2 className="wt-title">
          👁️ Find This Word!
          <TTSButton text={`Find the word ${currentSet.target}`} size={20} />
        </h2>

        {/* Target word */}
        <div className="wt-target">
          <span className="wt-target-word">{currentSet.target}</span>
          <span className="wt-round-info">Round {round + 1} of {WORD_SETS.length}</span>
        </div>

        {/* Speed slider */}
        <div className="wt-speed-control">
          <label htmlFor="speed-slider">🐢 Speed: </label>
          <input
            id="speed-slider"
            type="range"
            min="6"
            max="20"
            value={speed}
            onChange={(e) => setSpeed(Number(e.target.value))}
            className="wt-slider"
          />
          <span> 🐇</span>
        </div>

        {/* Feedback */}
        {feedback && (
          <div className={`phonics-feedback ${feedbackType}`}>
            {feedback}
          </div>
        )}

        {/* Moving words area */}
        <div className="wt-game-area" ref={gameAreaRef}>
          {allWords.map((word, idx) => (
            <button
              key={`${word}-${round}-${idx}`}
              className={`wt-floating-word ${
                clickedWord === word
                  ? word === currentSet.target
                    ? 'wt-correct'
                    : 'wt-wrong'
                  : ''
              }`}
              style={{
                top: `${wordPositions[idx]?.top || 20}%`,
                animationDuration: `${speed + wordPositions[idx]?.delay}s`,
                animationDelay: `${wordPositions[idx]?.delay}s`,
              }}
              onClick={() => handleWordClick(word)}
              disabled={!!clickedWord}
            >
              {word}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

export default WordTracker;
