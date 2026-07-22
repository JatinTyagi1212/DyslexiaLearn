import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import { apiGet } from '../../utils/api.js';
import TTSButton from '../../components/TTSButton.jsx';
import ProgressRing from '../../components/ProgressRing.jsx';
import BadgeCard from '../../components/BadgeCard.jsx';
import LoadingSpinner from '../../components/LoadingSpinner.jsx';
import SensoryControlPanel from '../../components/SensoryControlPanel.jsx';
import './StudentDashboard.css';

const AVATAR_EMOJIS = ['😊', '😎', '🤓', '🦊', '🐱', '🐸', '🦁', '🐼', '🐨', '🦄'];

const QUICK_LINKS = [
  {
    to: '/student/games',
    icon: '🎮',
    label: 'Games',
    gradient: 'linear-gradient(135deg, #FF6B6B, #ee5a24)',
    shadow: '0 8px 24px rgba(255, 107, 107, 0.3)',
  },
  {
    to: '/student/lessons',
    icon: '📺',
    label: 'Lessons',
    gradient: 'linear-gradient(135deg, #4ECDC4, #44bd9e)',
    shadow: '0 8px 24px rgba(78, 205, 196, 0.3)',
  },
  {
    to: '/student/leaderboard',
    icon: '🏆',
    label: 'Leaderboard',
    gradient: 'linear-gradient(135deg, #FFE66D, #FDCB6E)',
    shadow: '0 8px 24px rgba(255, 230, 109, 0.3)',
  },
  {
    to: '/student/live',
    icon: '🎥',
    label: 'Live Class',
    gradient: 'linear-gradient(135deg, #A29BFE, #6c5ce7)',
    shadow: '0 8px 24px rgba(162, 155, 254, 0.3)',
    live: true,
  },
  {
    to: '/student/games/deep-sea-spelling',
    icon: '🌊',
    label: 'Deep Sea Spelling',
    gradient: 'linear-gradient(180deg, #0a1628 0%, #2d6a9f 100%)',
    shadow: '0 8px 24px rgba(45, 106, 159, 0.3)',
  },
];

const BADGE_TYPES = [
  'first-game',
  'reading-star',
  '7-day-streak',
  'math-whiz',
  'science-explorer',
  'perfect-score',
];

const Mascot = () => (
  <div 
    className="mascot animate-float" 
    style={{
      position: 'fixed',
      bottom: '40px',
      right: '40px',
      fontSize: '100px',
      zIndex: 100,
      cursor: 'pointer',
      filter: 'drop-shadow(0 15px 20px rgba(0,0,0,0.25))',
      transition: 'transform 0.2s ease'
    }}
    onMouseOver={(e) => e.target.style.transform = 'scale(1.2)'}
    onMouseOut={(e) => e.target.style.transform = 'scale(1)'}
    onClick={(e) => {
      e.target.style.animation = 'none';
      setTimeout(() => e.target.style.animation = 'wiggle 0.5s ease-in-out', 10);
      setTimeout(() => e.target.style.animation = 'float 6s ease-in-out infinite', 510);
    }}
    title="I'm here to help!"
  >
    🤖
  </div>
);

function StudentDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [scores, setScores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [streak] = useState(Math.floor(Math.random() * 14) + 1);

  const avatarEmoji = AVATAR_EMOJIS[(user?.avatarId || 1) - 1] || '😊';
  const userName = user?.name?.split(' ')[0] || 'Friend';

  // Random progress for demo
  const readingProgress = Math.floor(Math.random() * 40) + 50;
  const mathProgress = Math.floor(Math.random() * 40) + 40;
  const scienceProgress = Math.floor(Math.random() * 40) + 30;

  useEffect(() => {
    const fetchScores = async () => {
      try {
        const data = await apiGet('/scores/my');
        setScores(Array.isArray(data) ? data.slice(0, 5) : []);
      } catch (err) {
        console.log('Could not fetch scores:', err.message);
        setScores([]);
      } finally {
        setLoading(false);
      }
    };
    fetchScores();
  }, []);

  if (loading) return <LoadingSpinner message="Loading your dashboard..." />;

  return (
    <div className="student-dashboard page-enter">
      {/* Welcome banner */}
      <div className="welcome-banner">
        <div className="welcome-avatar-wrapper">
          <div className="welcome-avatar">{avatarEmoji}</div>
        </div>
        <div className="welcome-text">
          <h1 className="welcome-heading">
            Hello, {userName}!{' '}
            <TTSButton text={`Hello ${userName}! Welcome back to DyslexiaLearn!`} size={20} />
          </h1>
          <p className="welcome-sub">Ready to learn something amazing today? 🌟</p>
        </div>
        <div className="streak-counter">
          <span className="streak-icon">🔥</span>
          <span className="streak-number">{streak}</span>
          <span className="streak-label">Day Streak!</span>
        </div>
      </div>

      {/* Progress rings */}
      <section className="dashboard-section">
        <h2 className="section-heading">
          📊 Your Progress
          <TTSButton text="Your learning progress in Reading, Math, and Science" size={18} />
        </h2>
        <div className="progress-grid">
          <ProgressRing percentage={readingProgress} color="var(--accent-coral)" label="Reading" />
          <ProgressRing percentage={mathProgress} color="var(--accent-teal)" label="Math" />
          <ProgressRing percentage={scienceProgress} color="var(--accent-purple)" label="Science" />
        </div>
      </section>

      {/* Badge shelf */}
      <section className="dashboard-section">
        <h2 className="section-heading">
          🏅 Your Badges
          <TTSButton text="Your earned badges and achievements" size={18} />
        </h2>
        <div className="badge-shelf">
          {BADGE_TYPES.map((type, idx) => (
            <BadgeCard key={type} type={type} earned={idx < 3} />
          ))}
        </div>
      </section>

      {/* Quick launch grid */}
      <section className="dashboard-section">
        <h2 className="section-heading">🚀 Quick Launch</h2>
        <div className="quick-grid">
          {QUICK_LINKS.map((link, idx) => (
            <button
              key={link.to}
              className={`quick-tile animate-fadeInUp stagger-${idx + 1} animate-wiggle`}
              style={{ background: link.gradient, boxShadow: link.shadow }}
              onClick={() => navigate(link.to)}
            >
              <span className="quick-icon">{link.icon}</span>
              <span className="quick-label">{link.label}</span>
              {link.live && <span className="quick-live-dot"></span>}
            </button>
          ))}
        </div>
      </section>

      {/* Recent activity */}
      <section className="dashboard-section">
        <h2 className="section-heading">
          📝 Recent Activity
          <TTSButton text="Your recent game scores and activities" size={18} />
        </h2>
        {scores.length > 0 ? (
          <div className="activity-list">
            {scores.map((score, idx) => (
              <div key={idx} className="activity-card">
                <div className="activity-icon-wrap">
                  <span className="activity-icon">
                    {score.gameType === 'phonics' ? '🔤' :
                     score.gameType === 'word-tracker' ? '👁️' :
                     score.gameType === 'spelling' ? '🧩' :
                     score.gameType === 'reading' ? '📖' :
                     score.gameType === 'video' ? '📺' : '🎮'}
                  </span>
                </div>
                <div className="activity-info">
                  <span className="activity-name">
                    {score.gameType || 'Game'}
                  </span>
                  <span className="activity-date">
                    {score.createdAt ? new Date(score.createdAt).toLocaleDateString() : 'Recently'}
                  </span>
                </div>
                <div className="activity-score">
                  +{score.points || 0} pts
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="activity-empty">
            <span className="activity-empty-icon">🎯</span>
            <p>No activities yet! Play a game to get started.</p>
            <button className="btn btn-teal" onClick={() => navigate('/student/games')}>
              Play Now 🎮
            </button>
          </div>
        )}
      </section>
      <Mascot />
      <SensoryControlPanel />
    </div>
  );
}

export default StudentDashboard;
