import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSensory } from '../../../context/SensoryContext.jsx';
import { apiPost } from '../../../utils/api.js';

function WaterCycle() {
  const navigate = useNavigate();
  const { playSound } = useSensory();

  const [stage, setStage] = useState(0); // 0: Start, 1: Evaporation, 2: Condensation, 3: Precipitation
  const [score, setScore] = useState(0);
  
  const STAGES = [
    { title: 'The Water Cycle', desc: 'Tap the water drop to start its journey!', button: '💧 Start Journey' },
    { title: 'Evaporation', desc: 'The sun heats the ocean and water goes UP into the sky!', button: '☀️ Heat Water' },
    { title: 'Condensation', desc: 'Water cools down and forms big clouds!', button: '☁️ Make Clouds' },
    { title: 'Precipitation', desc: 'The cloud gets heavy and it rains back down!', button: '🌧️ Make it Rain' }
  ];

  const handleNext = () => {
    if (playSound) playSound('bubble_pop');
    if (stage < 3) {
      setStage(s => s + 1);
      setScore(s => s + 20);
    } else {
      submitScore(score + 20);
    }
  };

  const submitScore = async (finalScore) => {
    try {
      await apiPost('/scores', {
        gameId: 'mod-c2-science-2',
        gameTitle: 'Water Cycle',
        points: finalScore,
        accuracy: 100
      });
      navigate('/student/games');
    } catch (err) {
      console.error(err);
      navigate('/student/games');
    }
  };

  return (
    <div style={{ padding: '20px', textAlign: 'center', background: 'var(--bg-blue)', minHeight: '100vh' }}>
      <button className="btn btn-ghost" onClick={() => navigate('/student/games')}>← Back</button>
      <h1 style={{ marginTop: '40px', fontSize: '3rem', color: 'var(--accent-teal)' }}>{STAGES[stage].title}</h1>
      <p style={{ fontSize: '1.5rem', margin: '20px 0' }}>{STAGES[stage].desc}</p>
      
      <div style={{ height: '300px', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '40px 0' }}>
        {stage === 0 && <span style={{ fontSize: '100px' }} className="animate-float">💧</span>}
        {stage === 1 && <span style={{ fontSize: '100px' }} className="animate-floatUp">💨⬆️</span>}
        {stage === 2 && <span style={{ fontSize: '100px' }} className="animate-pulse">☁️</span>}
        {stage === 3 && <span style={{ fontSize: '100px' }} className="animate-fadeInDown">🌧️💧</span>}
      </div>

      <button 
        className="btn btn-lg" 
        style={{ fontSize: '24px', background: 'var(--accent-teal)', color: 'white' }}
        onClick={handleNext}
      >
        {STAGES[stage].button}
      </button>
    </div>
  );
}

export default WaterCycle;
