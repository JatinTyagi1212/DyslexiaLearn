import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import { apiGet } from '../../utils/api.js';
import LoadingSpinner from '../../components/LoadingSpinner.jsx';
import './ParentDashboard.css';

const AVATAR_EMOJIS = ['😊', '😎', '🤓', '🦊', '🐱', '🐸', '🦁', '🐼', '🐨', '🦄'];

function ParentDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [child, setChild] = useState(null);
  const [stats, setStats] = useState(null);
  const [recentScores, setRecentScores] = useState([]);
  const [loading, setLoading] = useState(true);

  const parentName = user?.name?.split(' ')[0] || 'Parent';

  useEffect(() => {
    const fetchData = async () => {
      try {
        const childIds = user?.childIds || user?.children || [];
        const childId = childIds[0];

        if (!childId) {
          setLoading(false);
          return;
        }

        const [childData, statsData, scoresData] = await Promise.allSettled([
          apiGet(`/users/${childId}`),
          apiGet(`/scores/stats/${childId}`),
          apiGet(`/scores/user/${childId}`),
        ]);

        if (childData.status === 'fulfilled') setChild(childData.value);
        if (statsData.status === 'fulfilled') setStats(statsData.value);
        if (scoresData.status === 'fulfilled') {
          const scores = Array.isArray(scoresData.value) ? scoresData.value.slice(0, 5) : [];
          setRecentScores(scores);
        }
      } catch (err) {
        console.log('Error fetching parent dashboard data:', err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [user]);

  if (loading) return <LoadingSpinner message="Loading your dashboard..." />;

  const childAvatar = child ? (AVATAR_EMOJIS[(child.avatarId || 1) - 1] || '😊') : '👤';
  const childName = child?.name || 'Your Child';
  const childClass = child?.class || child?.grade || '—';
  const childVillage = child?.village || child?.school || '—';

  const totalPoints = stats?.totalPoints ?? 0;
  const gamesPlayed = stats?.gamesPlayed ?? 0;
  const avgAccuracy = stats?.averageAccuracy ?? stats?.avgAccuracy ?? 0;

  return (
    <div className="parent-dashboard page-enter">
      {/* Welcome Header */}
      <div className="pd-welcome">
        <h1 className="pd-welcome-title">Welcome, {parentName}! 👋</h1>
        <p className="pd-welcome-sub">Here is how your child is progressing</p>
      </div>

      {/* Child Profile Card */}
      <div className="pd-child-card">
        <div className="pd-child-avatar">{childAvatar}</div>
        <div className="pd-child-info">
          <h2 className="pd-child-name">{childName}</h2>
          <div className="pd-child-details">
            <span className="pd-child-detail">🏫 Class: <strong>{childClass}</strong></span>
            <span className="pd-child-detail">📍 Village: <strong>{childVillage}</strong></span>
          </div>
        </div>
      </div>

      {/* Stats Row */}
      <div className="pd-stats-row">
        <div className="pd-stat-card pd-stat-points">
          <span className="pd-stat-icon">⭐</span>
          <span className="pd-stat-value">{totalPoints}</span>
          <span className="pd-stat-label">Total Points</span>
        </div>
        <div className="pd-stat-card pd-stat-games">
          <span className="pd-stat-icon">🎮</span>
          <span className="pd-stat-value">{gamesPlayed}</span>
          <span className="pd-stat-label">Games Played</span>
        </div>
        <div className="pd-stat-card pd-stat-accuracy">
          <span className="pd-stat-icon">🎯</span>
          <span className="pd-stat-value">{Math.round(avgAccuracy)}%</span>
          <span className="pd-stat-label">Avg. Accuracy</span>
        </div>
      </div>

      {/* Recent Activity */}
      <section className="pd-section">
        <h2 className="pd-section-title">📝 Recent Activity</h2>
        {recentScores.length > 0 ? (
          <div className="pd-activity-list">
            {recentScores.map((score, idx) => (
              <div key={idx} className="pd-activity-item">
                <div className="pd-activity-icon-wrap">
                  <span className="pd-activity-icon">
                    {score.gameType === 'phonics' ? '🔤' :
                     score.gameType === 'word-tracker' ? '👁️' :
                     score.gameType === 'spelling' ? '🧩' :
                     score.gameType === 'reading' ? '📖' :
                     score.gameType === 'deep-sea-spelling' ? '🌊' :
                     score.gameType === 'video' ? '📺' : '🎮'}
                  </span>
                </div>
                <div className="pd-activity-info">
                  <span className="pd-activity-name">{score.gameType || 'Game'}</span>
                  <span className="pd-activity-date">
                    {score.createdAt ? new Date(score.createdAt).toLocaleDateString() : 'Recently'}
                  </span>
                </div>
                <div className="pd-activity-score">
                  +{score.points || 0} pts
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="pd-activity-empty">
            <span className="pd-activity-empty-icon">📭</span>
            <p>No recent activities yet.</p>
          </div>
        )}
      </section>

      {/* AI Report Button */}
      <div className="pd-report-cta">
        <button
          className="btn btn-lg btn-purple pd-report-btn"
          onClick={() => navigate('/parent/report')}
        >
          <span>🤖</span> View AI Report 📊
        </button>
      </div>
    </div>
  );
}

export default ParentDashboard;
