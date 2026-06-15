import './BadgeCard.css';

const BADGE_CONFIG = {
  'first-game': { icon: '🎮', title: 'First Game', gradient: 'linear-gradient(135deg, #FF6B6B, #ee5a24)' },
  'reading-star': { icon: '⭐', title: 'Reading Star', gradient: 'linear-gradient(135deg, #FFE66D, #f9ca24)' },
  '7-day-streak': { icon: '🔥', title: '7-Day Streak', gradient: 'linear-gradient(135deg, #fd79a8, #e84393)' },
  'math-whiz': { icon: '🧮', title: 'Math Whiz', gradient: 'linear-gradient(135deg, #4ECDC4, #00b894)' },
  'science-explorer': { icon: '🔬', title: 'Science Explorer', gradient: 'linear-gradient(135deg, #A29BFE, #6c5ce7)' },
  'perfect-score': { icon: '💯', title: 'Perfect Score', gradient: 'linear-gradient(135deg, #74b9ff, #0984e3)' },
  'speed-reader': { icon: '⚡', title: 'Speed Reader', gradient: 'linear-gradient(135deg, #FDCB6E, #e17055)' },
  'team-player': { icon: '🤝', title: 'Team Player', gradient: 'linear-gradient(135deg, #55efc4, #00cec9)' },
};

function BadgeCard({ type, earned = true }) {
  const config = BADGE_CONFIG[type] || BADGE_CONFIG['first-game'];

  return (
    <div className={`badge-card ${earned ? 'badge-earned' : 'badge-locked'}`}>
      <div
        className="badge-icon-wrapper"
        style={{ background: earned ? config.gradient : 'rgba(0,0,0,0.08)' }}
      >
        <span className="badge-icon" role="img" aria-label={config.title}>
          {earned ? config.icon : '🔒'}
        </span>
        {earned && <div className="badge-shimmer"></div>}
      </div>
      <span className="badge-title">{config.title}</span>
    </div>
  );
}

export default BadgeCard;
