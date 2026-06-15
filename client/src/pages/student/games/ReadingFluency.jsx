import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiPost } from '../../../utils/api.js';
import TTSButton from '../../../components/TTSButton.jsx';
import './ReadingFluency.css';

const PARAGRAPHS = [
  {
    text: 'The cat sat on the mat. It was a big orange cat. The cat liked to nap in the sun. Every day it would stretch and purr.',
    question: 'What color was the cat?',
    choices: ['Black', 'Orange', 'White'],
    answer: 1,
  },
  {
    text: 'The frog jumped into the pond. The water was cool and clear. Little fish swam around the frog. The frog was happy in its home.',
    question: 'Where did the frog jump?',
    choices: ['Into a tree', 'Into a pond', 'Into a box'],
    answer: 1,
  },
  {
    text: 'Stars shine bright at night. The moon is big and round. Owls fly in the dark sky. Night time is quiet and peaceful.',
    question: 'What flies in the dark sky?',
    choices: ['Butterflies', 'Eagles', 'Owls'],
    answer: 2,
  },
];

function ReadingFluency() {
  const navigate = useNavigate();
  const [paraIndex, setParaIndex] = useState(0);
  const [phase, setPhase] = useState('reading'); // 'reading' | 'question' | 'result'
  const [highlightIndex, setHighlightIndex] = useState(-1);
  const [isReading, setIsReading] = useState(false);
  const [selectedAnswer, setSelectedAnswer] = useState(-1);
  const [score, setScore] = useState(0);
  const [completed, setCompleted] = useState(false);
  const utteranceRef = useRef(null);
  const intervalRef = useRef(null);

  const currentPara = PARAGRAPHS[paraIndex];
  const words = currentPara.text.split(' ');

  useEffect(() => {
    return () => {
      window.speechSynthesis?.cancel();
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

  const handleReadAloud = () => {
    if (isReading) {
      window.speechSynthesis.cancel();
      setIsReading(false);
      setHighlightIndex(-1);
      if (intervalRef.current) clearInterval(intervalRef.current);
      return;
    }

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(currentPara.text);
    utterance.rate = 0.75;
    utterance.pitch = 1.1;
    utteranceRef.current = utterance;

    // Interval-based word highlighting (more reliable than onboundary)
    let wordIdx = 0;
    const avgWordDuration = (currentPara.text.length / words.length) * 65;

    utterance.onstart = () => {
      setIsReading(true);
      setHighlightIndex(0);
      intervalRef.current = setInterval(() => {
        wordIdx++;
        if (wordIdx < words.length) {
          setHighlightIndex(wordIdx);
        }
      }, avgWordDuration);
    };

    utterance.onend = () => {
      setIsReading(false);
      setHighlightIndex(-1);
      if (intervalRef.current) clearInterval(intervalRef.current);
      // Move to question phase after reading
      setTimeout(() => setPhase('question'), 500);
    };

    utterance.onerror = () => {
      setIsReading(false);
      setHighlightIndex(-1);
      if (intervalRef.current) clearInterval(intervalRef.current);
    };

    window.speechSynthesis.speak(utterance);
  };

  const handleAnswerSelect = (choiceIdx) => {
    setSelectedAnswer(choiceIdx);
    setPhase('result');

    if (choiceIdx === currentPara.answer) {
      setScore((s) => s + 30);
    }
  };

  const handleNextParagraph = () => {
    if (paraIndex < PARAGRAPHS.length - 1) {
      setParaIndex((p) => p + 1);
      setPhase('reading');
      setHighlightIndex(-1);
      setSelectedAnswer(-1);
    } else {
      handleGameComplete();
    }
  };

  const handleGameComplete = async () => {
    const finalScore = score + (selectedAnswer === currentPara.answer ? 0 : 0); // already added
    setCompleted(true);
    try {
      await apiPost('/scores', {
        gameType: 'reading',
        points: score,
        level: 1,
      });
    } catch (err) {
      console.log('Could not save score:', err.message);
    }
  };

  const isCorrect = selectedAnswer === currentPara.answer;
  const progress = ((paraIndex + (phase === 'result' ? 1 : 0)) / PARAGRAPHS.length) * 100;

  if (completed) {
    return (
      <div className="reading-game page-enter">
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
          <span className="celebration-icon">📖</span>
          <h1 className="celebration-title">Great Reading!</h1>
          <p className="celebration-subtitle">You finished all the reading passages!</p>
          <div className="celebration-score">
            <span className="celebration-score-label">Total Score</span>
            <span className="celebration-score-value">{score}</span>
          </div>
          <div className="celebration-actions">
            <button className="btn btn-teal" onClick={() => {
              setParaIndex(0);
              setPhase('reading');
              setScore(0);
              setCompleted(false);
              setSelectedAnswer(-1);
              setHighlightIndex(-1);
            }}>
              🔄 Read Again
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
    <div className="reading-game page-enter">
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

      <div className="rf-content">
        <h2 className="rf-title">
          📖 Read Along!
          <TTSButton text="Read the passage and answer the question" size={18} />
        </h2>

        <span className="rf-passage-info">
          Passage {paraIndex + 1} of {PARAGRAPHS.length}
        </span>

        {/* Reading phase */}
        {phase === 'reading' && (
          <div className="rf-reading-section animate-fadeInUp">
            <div className="rf-text-card">
              <p className="rf-text">
                {words.map((word, idx) => (
                  <span
                    key={idx}
                    className={`rf-word ${highlightIndex === idx ? 'rf-word-highlight' : ''}`}
                  >
                    {word}{' '}
                  </span>
                ))}
              </p>
            </div>

            <button
              className={`btn btn-lg ${isReading ? 'btn-coral' : 'btn-teal'} rf-read-btn`}
              onClick={handleReadAloud}
            >
              {isReading ? '⏹️ Stop Reading' : '▶️ Read Along'}
            </button>

            <button
              className="btn btn-outline btn-sm"
              onClick={() => setPhase('question')}
            >
              Skip to Question →
            </button>
          </div>
        )}

        {/* Question phase */}
        {(phase === 'question' || phase === 'result') && (
          <div className="rf-question-section animate-fadeInUp">
            <div className="rf-question-card">
              <h3 className="rf-question-text">
                {currentPara.question}
                <TTSButton text={currentPara.question} size={18} />
              </h3>
              <div className="rf-choices">
                {currentPara.choices.map((choice, idx) => (
                  <button
                    key={idx}
                    className={`rf-choice ${
                      phase === 'result'
                        ? idx === currentPara.answer
                          ? 'rf-choice-correct'
                          : idx === selectedAnswer
                          ? 'rf-choice-wrong'
                          : ''
                        : ''
                    }`}
                    onClick={() => phase === 'question' && handleAnswerSelect(idx)}
                    disabled={phase === 'result'}
                  >
                    <span className="rf-choice-letter">
                      {String.fromCharCode(65 + idx)}
                    </span>
                    {choice}
                  </button>
                ))}
              </div>

              {phase === 'result' && (
                <div className={`rf-result ${isCorrect ? 'rf-result-correct' : 'rf-result-wrong'}`}>
                  {isCorrect ? '🎉 Correct! Great job!' : `Not quite! The answer was: ${currentPara.choices[currentPara.answer]}`}
                </div>
              )}
            </div>

            {phase === 'result' && (
              <button className="btn btn-lg btn-teal animate-popIn" onClick={handleNextParagraph}>
                {paraIndex < PARAGRAPHS.length - 1 ? 'Next Passage ➡️' : 'Finish! 🏆'}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default ReadingFluency;
