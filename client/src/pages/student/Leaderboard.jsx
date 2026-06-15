import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext.jsx';
import { apiGet } from '../../utils/api.js';
import LoadingSpinner from '../../components/LoadingSpinner.jsx';
import './Leaderboard.css';

const AVATAR_EMOJIS = ['😊', '😎', '🤓', '🦊', '🐱', '🐸', '🦁', '🐼', '🐨', '🦄'];
const LEVEL_TABS = [
  { key: 'village', icon: '🏘️', label: 'Village' },
  { key: 'district', icon: '🏙️', label: 'District' },
  { key: 'state', icon: '🗺️', label: 'State' },
];

function Leaderboard() {
  const { user } = useAuth();
  const [level, setLevel] = useState('village');
  const [leaderboard, setLeaderboard] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchLeaderboard = async () => {
      setLoading(true);
      try {
        const value = user?.[level] || '';
        const data = await apiGet(`/leaderboard?level=${level}&value=${encodeURIComponent(value)}`);
        setLeaderboard(Array.isArray(data) ? data : []);
      } catch (err) {
        console.log('Could not fetch leaderboard:', err.message);
        setLeaderboard([]);
      } finally {
        setLoading(false);
      }
    };
    fetchLeaderboard();
  }, [level, user]);

  const getMedalStyle = (position) => {
    if (position === 0) return { bg: 'linear-gradient(135deg, #FFD700, #FFA500)', label: '🥇' };
    if (position === 1) return { bg: 'linear-gradient(135deg, #C0C0C0, #A0A0A0)', label: '🥈' };
    if (position === 2) return { bg: 'linear-gradient(135deg, #CD7F32, #B87333)', label: '🥉' };
    return { bg: 'transparent', label: `${position + 1}` };
  };

  const top3 = leaderboard.slice(0, 3);
  const rest = leaderboard.slice(3);

  // Reorder for podium display: [2nd, 1st, 3rd]
  const podiumOrder = top3.length >= 3 ? [top3[1], top3[0], top3[2]] : top3;
  const podiumPositions = top3.length >= 3 ? [1, 0, 2] : top3.map((_, i) => i);

  return (
    <div className="leaderboard page-enter">
      <div className="lb-header">
        <h1 className="lb-title">
          <span>🏆</span> Leaderboard
        </h1>
        <p className="lb-subtitle">See how you rank among your peers!</p>
      </div>

      {/* Level tabs */}
      <div className="lb-tabs">
        {LEVEL_TABS.map((tab) => (
          <button
            key={tab.key}
            className={`lb-tab ${level === tab.key ? 'lb-tab-active' : ''}`}
            onClick={() => setLevel(tab.key)}
          >
            <span>{tab.icon}</span> {tab.label}
          </button>
        ))}
      </div>

      {loading ? (
        <LoadingSpinner message="Loading rankings..." />
      ) : leaderboard.length > 0 ? (
        <>
          {/* Podium */}
          {top3.length >= 3 && (
            <div className="lb-podium">
              {podiumOrder.map((entry, idx) => {
                const actualPos = podiumPositions[idx];
                const medal = getMedalStyle(actualPos);
                const avatar = AVATAR_EMOJIS[(entry.avatarId || 1) - 1] || '😊';

                return (
                  <div
                    key={entry._id || idx}
                    className={`podium-item podium-${actualPos + 1}`}
                  >
                    <div className="podium-medal">{medal.label}</div>
                    <div
                      className="podium-avatar"
                      style={{ background: medal.bg }}
                    >
                      {avatar}
                    </div>
                    <span className="podium-name">{entry.name?.split(' ')[0]}</span>
                    <span className="podium-points">{entry.totalPoints || 0} pts</span>
                    <div
                      className="podium-bar"
                      style={{
                        height: actualPos === 0 ? '100px' : actualPos === 1 ? '72px' : '56px',
                        background: medal.bg,
                      }}
                    ></div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Rest of the list */}
          <div className="lb-list">
            {rest.map((entry, idx) => {
              const position = idx + 3;
              const avatar = AVATAR_EMOJIS[(entry.avatarId || 1) - 1] || '😊';
              const isMe = entry._id === user?._id;

              return (
                <div
                  key={entry._id || position}
                  className={`lb-row ${isMe ? 'lb-row-me' : ''}`}
                >
                  <span className="lb-position">#{position + 1}</span>
                  <div className="lb-row-avatar">{avatar}</div>
                  <div className="lb-row-info">
                    <span className="lb-row-name">
                      {entry.name || 'Student'}
                      {isMe && <span className="lb-me-tag">YOU</span>}
                    </span>
                    <span className="lb-row-class">
                      Class {entry.class || '?'}
                    </span>
                  </div>
                  <span className="lb-row-points">{entry.totalPoints || 0} pts</span>
                </div>
              );
            })}
          </div>
        </>
      ) : (
        <div className="lb-empty">
          <span className="lb-empty-icon">🏅</span>
          <p>No rankings available yet. Play games to earn points!</p>
        </div>
      )}
    </div>
  );
}

export default Leaderboard;
