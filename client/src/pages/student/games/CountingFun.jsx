import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSensory } from '../../../context/SensoryContext.jsx';
import { apiPost } from '../../../utils/api.js';

function CountingFun() {
  const navigate = useNavigate();
  const { playSound } = useSensory();

  const [targetNumber, setTargetNumber] = useState(0);
  const [options, setOptions] = useState([]);
  const [score, setScore] = useState(0);
  const [round, setRound] = useState(1);
  const [isGameOver, setIsGameOver] = useState(false);
  const [emoji, setEmoji] = useState('🍎');
  const [wrongGuesses, setWrongGuesses] = useState([]);

  const EMOJIS = ['🍎', '🐶', '🚗', '🎈', '⭐', '🦖', '⚽'];

  const generateRound = () => {
    const num = Math.floor(Math.random() * 10) + 1; // 1 to 10
    setTargetNumber(num);
    setEmoji(EMOJIS[Math.floor(Math.random() * EMOJIS.length)]);
    
    // Generate 3 random options including the correct one
    let opts = [num];
    while(opts.length < 3) {
      const rand = Math.floor(Math.random() * 12) + 1;
      if (!opts.includes(rand)) opts.push(rand);
    }
    setOptions(opts.sort(() => Math.random() - 0.5));
    setWrongGuesses([]);
  };

  useEffect(() => {
    generateRound();
  }, [round]);

  const handleGuess = (guess) => {
    if (guess === targetNumber) {
      if (playSound) playSound('success_chime');
      setScore(s => s + 10);
      if (round < 5) {
        setRound(r => r + 1);
      } else {
        setIsGameOver(true);
        submitScore(score + 10);
      }
    } else {
      if (playSound) playSound('soft_click');
      if (!wrongGuesses.includes(guess)) {
        setWrongGuesses(prev => [...prev, guess]);
      }
    }
  };

  const submitScore = async (finalScore) => {
    try {
      await apiPost('/scores', {
        gameId: 'mod-c1-math-1',
        gameTitle: 'Counting Fun',
        points: finalScore,
        accuracy: 100
      });
    } catch (err) {
      console.error(err);
    }
  };

  if (isGameOver) {
    return (
      <div className="game-over-screen" style={{ textAlign: 'center', padding: '50px' }}>
        <h1>🎉 Amazing Counting! 🎉</h1>
        <h2>Score: {score}</h2>
        <button className="btn btn-lg btn-teal" onClick={() => navigate('/student/games')}>Back to Games</button>
      </div>
    );
  }

  return (
    <div className="counting-game" style={{ padding: '20px', textAlign: 'center' }}>
      <button className="btn btn-ghost" onClick={() => navigate('/student/games')}>← Back</button>
      <h2>Round {round} of 5</h2>
      <div style={{ margin: '40px 0', fontSize: '48px', display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '10px' }}>
        {Array(targetNumber).fill(0).map((_, i) => (
          <span key={i} className="animate-bounceIn">{emoji}</span>
        ))}
      </div>
      <h3>How many {emoji} are there?</h3>
      <div style={{ display: 'flex', justifyContent: 'center', gap: '20px', marginTop: '20px' }}>
        {options.map(opt => {
          const isWrong = wrongGuesses.includes(opt);
          return (
            <button 
              key={opt} 
              className="btn btn-lg" 
              style={{ 
                fontSize: '32px', 
                padding: '20px 40px', 
                background: isWrong ? '#e0e0e0' : 'var(--accent-sunshine)', 
                color: isWrong ? '#999' : '#333',
                textDecoration: isWrong ? 'line-through' : 'none',
                opacity: isWrong ? 0.6 : 1,
                cursor: isWrong ? 'not-allowed' : 'pointer',
                border: isWrong ? '2px solid #ccc' : 'none'
              }}
              onClick={() => !isWrong && handleGuess(opt)}
              disabled={isWrong}
            >
              {opt}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default CountingFun;
