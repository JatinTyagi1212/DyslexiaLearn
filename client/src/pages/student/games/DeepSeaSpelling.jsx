import { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../../context/AuthContext.jsx';
import { useSensory } from '../../../context/SensoryContext.jsx';
import { apiPost } from '../../../utils/api.js';
import './DeepSeaSpelling.css';

const WORDS = ['FISH', 'STAR', 'WAVE', 'SHIP', 'CRAB', 'SAND', 'SWIM', 'REEF', 'DIVE', 'SURF'];
const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

function DeepSeaSpelling() {
  const { user } = useAuth();
  const { playSound, audioEnabled } = useSensory();
  const navigate = useNavigate();

  const [currentWordIndex, setCurrentWordIndex] = useState(0);
  const [spelledLetters, setSpelledLetters] = useState([]);
  const [bubbles, setBubbles] = useState([]);
  const [score, setScore] = useState(0);
  const [attempts, setAttempts] = useState(0);
  const [isCelebration, setIsCelebration] = useState(false);
  const [isGameOver, setIsGameOver] = useState(false);
  const [totalCorrectLetters, setTotalCorrectLetters] = useState(0);

  const targetWord = WORDS[currentWordIndex];
  const totalLetters = targetWord?.length || 0;
  const isWordComplete = spelledLetters.length === totalLetters;

  // Generate bubbles for current round
  useEffect(() => {
    if (isGameOver || isCelebration || !targetWord) return;

    const neededLetters = targetWord.split('').filter((_, i) => i >= spelledLetters.length);
    if (neededLetters.length === 0) return;

    // Distractors
    const numDistractors = 4;
    const distractorLetters = [];
    for (let i = 0; i < numDistractors; i++) {
      distractorLetters.push(ALPHABET[Math.floor(Math.random() * ALPHABET.length)]);
    }

    const allLetters = [...neededLetters, ...distractorLetters]
      .sort(() => Math.random() - 0.5)
      .map((letter, id) => ({
        id: `${currentWordIndex}-${letter}-${id}-${Date.now()}`,
        letter,
        left: 10 + Math.random() * 80, // Random X position (10% to 90%)
        delay: Math.random() * 3 // Stagger animation start
      }));

    setBubbles(allLetters);
  }, [currentWordIndex, spelledLetters, isGameOver, isCelebration, targetWord]);

  // Handle word completion
  useEffect(() => {
    if (isWordComplete && targetWord) {
      setIsCelebration(true);
      if (playSound) playSound('success_chime');
      
      const timer = setTimeout(() => {
        setIsCelebration(false);
        if (currentWordIndex < WORDS.length - 1) {
          setCurrentWordIndex(prev => prev + 1);
          setSpelledLetters([]);
        } else {
          setIsGameOver(true);
          submitScore();
        }
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [isWordComplete, currentWordIndex, targetWord, playSound]);

  const submitScore = async () => {
    try {
      const finalAccuracy = Math.round((totalCorrectLetters / (attempts || 1)) * 100);
      await apiPost('/scores', {
        gameId: 'mod-c1-reading-1-deepsea', // Unique ID for this game
        gameTitle: 'Deep Sea Spelling',
        points: score,
        accuracy: finalAccuracy
      });
      if (playSound) playSound('celebration');
    } catch (err) {
      console.error('Failed to save score:', err);
    }
  };

  const handleBubbleClick = (letter, bubbleId) => {
    setAttempts(prev => prev + 1);
    
    const nextExpectedLetter = targetWord[spelledLetters.length];
    
    if (letter === nextExpectedLetter) {
      // Correct
      if (playSound) playSound('bubble_pop');
      setSpelledLetters(prev => [...prev, letter]);
      setScore(prev => prev + 10);
      setTotalCorrectLetters(prev => prev + 1);
      
      // Remove this bubble from pool
      setBubbles(prev => prev.filter(b => b.id !== bubbleId));
    } else {
      // Incorrect
      if (playSound) playSound('water_splash');
      
      // Trigger fade out on this bubble
      setBubbles(prev => prev.map(b => 
        b.id === bubbleId ? { ...b, fading: true } : b
      ));
      
      // Remove it after fade
      setTimeout(() => {
        setBubbles(prev => prev.filter(b => b.id !== bubbleId));
      }, 500);
    }
  };

  if (isGameOver) {
    const finalAccuracy = Math.round((totalCorrectLetters / Math.max(attempts, 1)) * 100);
    return (
      <div className="deep-sea-game">
        <div className="ds-celebration">
          <div className="ds-celebration-stars">
            <div className="ds-star-particle" style={{left: '20%', animationDelay: '0.2s'}}>⭐</div>
            <div className="ds-star-particle" style={{left: '80%', animationDelay: '0.8s'}}>✨</div>
          </div>
          <span className="ds-celebration-icon">🎉</span>
          <h1 className="ds-celebration-title">Amazing Job!</h1>
          <p className="ds-celebration-subtitle">You spelled all the words!</p>
          <div className="ds-celebration-stats">
            <div className="ds-stat-box">
              <span className="ds-stat-label">Points</span>
              <span className="ds-stat-value">{score}</span>
            </div>
            <div className="ds-stat-box">
              <span className="ds-stat-label">Accuracy</span>
              <span className="ds-stat-value">{finalAccuracy}%</span>
            </div>
          </div>
          <div className="ds-celebration-actions">
            <button className="ds-btn ds-btn-teal" onClick={() => navigate('/student/games')}>
              Back to Games 🎮
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="deep-sea-game">
      {/* Header & Progress */}
      <div className="ds-top-bar">
        <button className="ds-back-btn" onClick={() => navigate('/student/games')}>
          ← Back
        </button>
        <div className="ds-score-display">Score: {score}</div>
      </div>
      <div className="ds-progress-bar">
        <div className="ds-progress-fill" style={{ width: `${(currentWordIndex / WORDS.length) * 100}%` }}></div>
      </div>

      <div className="ds-content">
        {/* Target Word */}
        <div className="ds-word-display">
          <div className="ds-target-word">{targetWord}</div>
          <div className="ds-letter-slots">
            {targetWord?.split('').map((letter, i) => (
              <div key={i} className={`ds-letter-slot ${i < spelledLetters.length ? 'ds-slot-filled' : ''}`}>
                {i < spelledLetters.length ? letter : ''}
              </div>
            ))}
          </div>
        </div>

        {/* Celebration Overlay */}
        {isCelebration && (
          <div className="ds-feedback success">
            Great spelling! 🌟
          </div>
        )}

        {/* Bubbles Pool */}
        <div className="ds-bubble-pool">
          {bubbles.map(bubble => (
            <div
              key={bubble.id}
              className={`ds-bubble ${bubble.fading ? 'ds-bubble-fading' : ''}`}
              style={{ 
                left: `${bubble.left}%`, 
                animationDelay: `${bubble.delay}s` 
              }}
              onClick={() => handleBubbleClick(bubble.letter, bubble.id)}
            >
              <span className="ds-bubble-letter">{bubble.letter}</span>
            </div>
          ))}
          
          {/* Decorative elements */}
          <div className="ds-seaweed-container">
            <div className="ds-seaweed ds-seaweed-1"></div>
            <div className="ds-seaweed ds-seaweed-2"></div>
            <div className="ds-seaweed ds-seaweed-3"></div>
            <div className="ds-coral ds-coral-1"></div>
            <div className="ds-coral ds-coral-2"></div>
            <div className="ds-sand"></div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default DeepSeaSpelling;
