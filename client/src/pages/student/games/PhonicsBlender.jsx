import { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiPost } from '../../../utils/api.js';
import TTSButton from '../../../components/TTSButton.jsx';
import './PhonicsBlender.css';

const WORDS = ['CAT', 'DOG', 'SUN', 'MAP', 'BIG', 'HOP'];

function shuffleArray(arr) {
  const shuffled = [...arr];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

function PhonicsBlender() {
  const navigate = useNavigate();
  const [currentWordIndex, setCurrentWordIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [placed, setPlaced] = useState([]);
  const [feedback, setFeedback] = useState('');
  const [feedbackType, setFeedbackType] = useState('');
  const [completed, setCompleted] = useState(false);
  const [draggedLetter, setDraggedLetter] = useState(null);
  const [shakeSlot, setShakeSlot] = useState(-1);

  const currentWord = WORDS[currentWordIndex] || '';
  const letters = currentWord.split('');

  // Generate available letters: correct ones + some distractors, shuffled
  const allLetters = useCallback(() => {
    const distractors = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
      .split('')
      .filter((l) => !letters.includes(l));
    const extra = shuffleArray(distractors).slice(0, 3);
    return shuffleArray([...letters, ...extra]);
  }, [currentWordIndex]);

  const [availableLetters, setAvailableLetters] = useState(() => allLetters());

  const handleDragStart = (letter, idx) => {
    setDraggedLetter({ letter, idx });
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const handleDrop = (slotIndex) => {
    if (!draggedLetter) return;
    const expected = letters[slotIndex];

    if (placed[slotIndex]) return;

    if (draggedLetter.letter === expected) {
      const newPlaced = [...placed];
      newPlaced[slotIndex] = draggedLetter.letter;
      setPlaced(newPlaced);
      setScore((s) => s + 10);
      setFeedback('Great job! 🎉');
      setFeedbackType('success');

      // Remove used letter from available
      setAvailableLetters((prev) => {
        const arr = [...prev];
        arr.splice(draggedLetter.idx, 1);
        return arr;
      });

      // Check if word is complete
      if (newPlaced.filter(Boolean).length === letters.length) {
        setTimeout(() => {
          if (currentWordIndex < WORDS.length - 1) {
            setFeedback('Word complete! Next word! 🌟');
          } else {
            handleGameComplete(score + 10);
          }
        }, 500);
      }
    } else {
      setFeedback('Try again! You got this! 💪');
      setFeedbackType('error');
      setShakeSlot(slotIndex);
      setTimeout(() => setShakeSlot(-1), 500);
    }

    setDraggedLetter(null);
    setTimeout(() => setFeedback(''), 2000);
  };

  const handleNextWord = () => {
    const nextIdx = currentWordIndex + 1;
    setCurrentWordIndex(nextIdx);
    setPlaced([]);
    setFeedback('');
    setFeedbackType('');
    // Reset available letters for next word
    const nextWord = WORDS[nextIdx];
    const nextLetters = nextWord.split('');
    const distractors = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
      .split('')
      .filter((l) => !nextLetters.includes(l));
    const extra = shuffleArray(distractors).slice(0, 3);
    setAvailableLetters(shuffleArray([...nextLetters, ...extra]));
  };

  const handleGameComplete = async (finalScore) => {
    setCompleted(true);
    try {
      await apiPost('/scores', {
        gameType: 'phonics',
        points: finalScore,
        level: 1,
      });
    } catch (err) {
      console.log('Could not save score:', err.message);
    }
  };

  const wordComplete = placed.filter(Boolean).length === letters.length;
  const progress = ((currentWordIndex + (wordComplete ? 1 : 0)) / WORDS.length) * 100;

  if (completed) {
    return (
      <div className="phonics-game page-enter">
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
          <span className="celebration-icon">🎉</span>
          <h1 className="celebration-title">Amazing Job!</h1>
          <p className="celebration-subtitle">You completed all the words!</p>
          <div className="celebration-score">
            <span className="celebration-score-label">Total Score</span>
            <span className="celebration-score-value">{score}</span>
          </div>
          <div className="celebration-actions">
            <button className="btn btn-teal" onClick={() => {
              setCurrentWordIndex(0);
              setScore(0);
              setPlaced([]);
              setCompleted(false);
              setFeedback('');
              const firstWord = WORDS[0];
              const firstLetters = firstWord.split('');
              const distractors = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').filter(l => !firstLetters.includes(l));
              const extra = shuffleArray(distractors).slice(0, 3);
              setAvailableLetters(shuffleArray([...firstLetters, ...extra]));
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
    <div className="phonics-game page-enter">
      {/* Header */}
      <div className="game-top-bar">
        <button className="btn btn-ghost btn-sm" onClick={() => navigate('/student/games')}>
          ← Back
        </button>
        <div className="game-score-display">
          ⭐ {score} pts
        </div>
      </div>

      {/* Progress bar */}
      <div className="game-progress-bar">
        <div className="game-progress-fill" style={{ width: `${progress}%` }}></div>
      </div>

      <div className="phonics-content">
        <h2 className="phonics-title">
          🔤 Spell the Word!
          <TTSButton text={`Spell the word ${currentWord}`} size={20} />
        </h2>

        {/* Word display */}
        <div className="phonics-word-display">
          <span className="phonics-target-word">{currentWord}</span>
          <span className="phonics-word-hint">
            Word {currentWordIndex + 1} of {WORDS.length}
          </span>
        </div>

        {/* Drop zones */}
        <div className="phonics-drop-zones">
          {letters.map((letter, idx) => (
            <div
              key={idx}
              className={`drop-zone ${placed[idx] ? 'drop-filled' : ''} ${shakeSlot === idx ? 'animate-shake' : ''}`}
              onDragOver={handleDragOver}
              onDrop={() => handleDrop(idx)}
            >
              {placed[idx] || '?'}
            </div>
          ))}
        </div>

        {/* Feedback */}
        {feedback && (
          <div className={`phonics-feedback ${feedbackType}`}>
            {feedback}
          </div>
        )}

        {/* Letter tiles */}
        {!wordComplete && (
          <div className="phonics-letter-grid">
            {availableLetters.map((letter, idx) => (
              <div
                key={`${letter}-${idx}`}
                className="letter-tile"
                draggable
                onDragStart={() => handleDragStart(letter, idx)}
                onClick={() => {
                  // Find first empty slot
                  const emptySlot = letters.findIndex((_, i) => !placed[i]);
                  if (emptySlot !== -1) {
                    setDraggedLetter({ letter, idx });
                    handleDrop(emptySlot);
                  }
                }}
                role="button"
                tabIndex={0}
                aria-label={`Letter ${letter}`}
              >
                {letter}
              </div>
            ))}
          </div>
        )}

        {/* Next word button */}
        {wordComplete && !completed && (
          <button className="btn btn-lg btn-teal phonics-next-btn animate-popIn" onClick={handleNextWord}>
            Next Word ➡️
          </button>
        )}
      </div>
    </div>
  );
}

export default PhonicsBlender;
