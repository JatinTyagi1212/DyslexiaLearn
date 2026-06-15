import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { apiGet, apiPost } from '../../utils/api.js';
import TTSButton from '../../components/TTSButton.jsx';
import LoadingSpinner from '../../components/LoadingSpinner.jsx';
import './StudentManager.css';

const AVATARS = ['😊', '😎', '🤓', '🥳', '😄', '🦊'];
const BADGE_MAP = {
  'first-game': '🎮',
  'reading-star': '⭐',
  '7-day-streak': '🔥',
  'math-whiz': '🧮',
  'science-explorer': '🔬',
  'perfect-score': '💯',
};

const BAR_COLORS = [
  'var(--accent-coral)',
  'var(--accent-teal)',
  'var(--accent-sunshine)',
  'var(--accent-purple)',
  'var(--accent-pink)',
  'var(--accent-orange)',
];

function StudentManager() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [students, setStudents] = useState([]);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [scores, setScores] = useState([]);
  const [modules, setModules] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedModule, setSelectedModule] = useState('');
  const [assignSuccess, setAssignSuccess] = useState(false);

  useEffect(() => {
    fetchStudents();
  }, []);

  useEffect(() => {
    if (id) {
      fetchStudentDetail(id);
    } else {
      setSelectedStudent(null);
    }
  }, [id]);

  async function fetchStudents() {
    try {
      const data = await apiGet('/users');
      setStudents(data.filter((u) => u.role === 'student'));
    } catch (err) {
      console.error('Error fetching students:', err);
    } finally {
      setLoading(false);
    }
  }

  async function fetchStudentDetail(studentId) {
    try {
      setLoading(true);
      const [studentData, scoresData, modulesData] = await Promise.all([
        apiGet(`/users/${studentId}`),
        apiGet(`/scores/user/${studentId}`),
        apiGet('/modules'),
      ]);
      setSelectedStudent(studentData);
      setScores(scoresData);
      setModules(modulesData.filter((m) => m.class === studentData.class));
    } catch (err) {
      console.error('Error fetching student detail:', err);
    } finally {
      setLoading(false);
    }
  }

  function handleStudentClick(studentId) {
    navigate(`/teacher/students/${studentId}`);
  }

  function handleBack() {
    navigate('/teacher/students');
  }

  function handleAssign() {
    if (!selectedModule) return;
    setAssignSuccess(true);
    setSelectedModule('');
    setTimeout(() => setAssignSuccess(false), 3000);
  }

  function getAccuracyClass(accuracy) {
    if (accuracy >= 80) return 'high';
    if (accuracy >= 50) return 'medium';
    return 'low';
  }

  function formatDate(dateStr) {
    return new Date(dateStr).toLocaleDateString('en-IN', {
      month: 'short',
      day: 'numeric',
    });
  }

  if (loading) return <LoadingSpinner />;

  // Detail View
  if (selectedStudent) {
    const maxScore = Math.max(...scores.map((s) => s.points), 1);
    const recentScores = scores.slice(0, 8);

    return (
      <div className="student-manager">
        <button className="back-btn" onClick={handleBack}>
          ← Back to Students
        </button>

        <div className="student-detail">
          {/* Profile Card */}
          <div className="profile-card">
            <div className="profile-avatar-xl">
              {AVATARS[(selectedStudent.avatarId || 1) - 1]}
            </div>
            <h3>{selectedStudent.name}</h3>
            <div className="profile-details">
              <p>📚 Class {selectedStudent.class}</p>
              <p>📍 {selectedStudent.village}, {selectedStudent.district}</p>
              <p>🗺️ {selectedStudent.state}</p>
            </div>

            <div className="profile-stats-row">
              <div className="profile-stat-item">
                <div className="big-number">{selectedStudent.totalPoints}</div>
                <div className="stat-label">Total Points</div>
              </div>
              <div className="profile-stat-item">
                <div className="big-number">{scores.length}</div>
                <div className="stat-label">Games Played</div>
              </div>
              <div className="profile-stat-item">
                <div className="big-number">
                  {scores.length > 0
                    ? Math.round(scores.reduce((s, sc) => s + sc.accuracy, 0) / scores.length)
                    : 0}%
                </div>
                <div className="stat-label">Avg Accuracy</div>
              </div>
            </div>

            {/* Badges */}
            <div className="student-badges-row" style={{ justifyContent: 'center', marginTop: '1rem' }}>
              {(selectedStudent.badges || []).map((badge) => (
                <span key={badge} className="mini-badge" title={badge}>
                  {BADGE_MAP[badge] || '🏅'}
                </span>
              ))}
            </div>
          </div>

          {/* Score Chart */}
          <div className="score-chart-section">
            <h4>📊 Score History</h4>
            <div className="bar-chart">
              {recentScores.map((score, i) => (
                <div
                  key={score.id}
                  className="chart-bar"
                  style={{
                    height: `${(score.points / maxScore) * 100}%`,
                    background: BAR_COLORS[i % BAR_COLORS.length],
                  }}
                >
                  <div className="bar-tooltip">
                    {score.gameTitle}: {score.points} pts ({score.accuracy}%)
                  </div>
                </div>
              ))}
            </div>
            <div className="chart-labels">
              {recentScores.map((score) => (
                <span key={score.id}>{formatDate(score.completedAt)}</span>
              ))}
            </div>
          </div>

          {/* Score Table */}
          <div className="score-table-section">
            <h4>📝 Recent Scores</h4>
            <table className="score-table">
              <thead>
                <tr>
                  <th>Game</th>
                  <th>Points</th>
                  <th>Accuracy</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {scores.slice(0, 6).map((score) => (
                  <tr key={score.id}>
                    <td>{score.gameTitle}</td>
                    <td>⭐ {score.points}</td>
                    <td>
                      <span className={`accuracy-badge ${getAccuracyClass(score.accuracy)}`}>
                        {score.accuracy}%
                      </span>
                    </td>
                    <td>{formatDate(score.completedAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Assignment Panel */}
          <div className="assignment-panel">
            <h4>📋 Assign Module</h4>
            <div className="assignment-form">
              <select
                value={selectedModule}
                onChange={(e) => setSelectedModule(e.target.value)}
              >
                <option value="">Select a module...</option>
                {modules.map((mod) => (
                  <option key={mod.id} value={mod.id}>
                    {mod.type === 'game' ? '🎮' : mod.type === 'video' ? '📺' : '📖'}{' '}
                    {mod.title} ({mod.subject})
                  </option>
                ))}
              </select>
              <button className="assign-btn" onClick={handleAssign} disabled={!selectedModule}>
                ✅ Assign to {selectedStudent.name}
              </button>
              {assignSuccess && (
                <div className="assign-success">
                  ✅ Module assigned successfully!
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Grid View of all students
  return (
    <div className="student-manager">
      <h2>
        👨‍🎓 My Students <TTSButton text="My Students" />
      </h2>

      <div className="students-grid">
        {students.map((student, index) => (
          <div
            key={student.id}
            className="student-card"
            onClick={() => handleStudentClick(student.id)}
            style={{ animationDelay: `${index * 0.1}s` }}
          >
            <div className="student-card-header">
              <span className="student-avatar-lg">
                {AVATARS[(student.avatarId || 1) - 1]}
              </span>
              <div className="student-card-info">
                <h3>{student.name}</h3>
                <p>Class {student.class} • {student.village}</p>
              </div>
            </div>

            <div className="student-card-stats">
              <div className="mini-stat">
                <div className="value">⭐ {student.totalPoints}</div>
                <div className="label">Points</div>
              </div>
              <div className="mini-stat">
                <div className="value">{Math.min(100, Math.round((student.totalPoints / 700) * 100))}%</div>
                <div className="label">Progress</div>
              </div>
            </div>

            <div className="student-badges-row">
              {(student.badges || []).slice(0, 4).map((badge) => (
                <span key={badge} className="mini-badge" title={badge}>
                  {BADGE_MAP[badge] || '🏅'}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default StudentManager;
