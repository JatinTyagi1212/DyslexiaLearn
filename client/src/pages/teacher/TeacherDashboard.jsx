import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import { apiGet, apiPut } from '../../utils/api.js';
import TTSButton from '../../components/TTSButton.jsx';
import LoadingSpinner from '../../components/LoadingSpinner.jsx';
import './TeacherDashboard.css';

const AVATARS = ['😊', '😎', '🤓', '🥳', '😄', '🦊'];

function TeacherDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [students, setStudents] = useState([]);
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  async function fetchData() {
    try {
      const [studentsData, classesData] = await Promise.all([
        apiGet('/users'),
        apiGet('/liveclasses'),
      ]);
      setStudents(studentsData.filter((u) => u.role === 'student'));
      setClasses(classesData);
    } catch (err) {
      console.error('Error fetching data:', err);
    } finally {
      setLoading(false);
    }
  }

  async function handleStartClass(classId) {
    try {
      await apiPut(`/liveclasses/${classId}/status`, { status: 'live' });
      fetchData();
    } catch (err) {
      console.error('Error starting class:', err);
    }
  }

  async function handleEndClass(classId) {
    try {
      await apiPut(`/liveclasses/${classId}/status`, { status: 'ended' });
      fetchData();
    } catch (err) {
      console.error('Error ending class:', err);
    }
  }

  function getAvgScore() {
    if (students.length === 0) return 0;
    const total = students.reduce((sum, s) => sum + (s.totalPoints || 0), 0);
    return Math.round(total / students.length);
  }

  function getProgressPercent(student) {
    // Simulate progress based on points (max ~700 for demo)
    return Math.min(100, Math.round((student.totalPoints / 700) * 100));
  }

  function formatDate(dateStr) {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-IN', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  }

  if (loading) return <LoadingSpinner />;

  const scheduledClasses = classes.filter((c) => c.status === 'scheduled');
  const liveClasses = classes.filter((c) => c.status === 'live');

  return (
    <div className="teacher-dashboard">
      {/* Welcome Banner */}
      <div className="teacher-welcome">
        <span className="teacher-welcome-avatar">👩‍🏫</span>
        <div className="teacher-welcome-text">
          <h2>Welcome back, {user?.name || 'Teacher'}!</h2>
          <p>Here's how your students are doing today</p>
        </div>
        <TTSButton text={`Welcome back ${user?.name}. Here's how your students are doing today.`} />
      </div>

      {/* Stats Cards */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon students">👨‍🎓</div>
          <div className="stat-info">
            <h3>{students.length}</h3>
            <p>Total Students</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon scores">⭐</div>
          <div className="stat-info">
            <h3>{getAvgScore()}</h3>
            <p>Average Score</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon modules">📚</div>
          <div className="stat-info">
            <h3>17</h3>
            <p>Active Modules</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon classes">🎥</div>
          <div className="stat-info">
            <h3>{liveClasses.length + scheduledClasses.length}</h3>
            <p>Classes Today</p>
          </div>
        </div>
      </div>

      {/* Main Dashboard Grid */}
      <div className="dashboard-grid">
        {/* Student Progress Table */}
        <div className="progress-section">
          <div className="progress-section-header">
            <h3>👨‍🎓 Student Progress</h3>
            <button
              className="action-btn teal"
              onClick={() => navigate('/teacher/students')}
              style={{ padding: '0.4rem 1rem', fontSize: '0.8rem' }}
            >
              View All
            </button>
          </div>

          <table className="student-table">
            <thead>
              <tr>
                <th>Student</th>
                <th>Class</th>
                <th>Points</th>
                <th>Progress</th>
              </tr>
            </thead>
            <tbody>
              {students.map((student) => (
                <tr key={student.id} onClick={() => navigate(`/teacher/students/${student.id}`)}>
                  <td>
                    <div className="student-name-cell">
                      <span className="student-avatar-sm">
                        {AVATARS[(student.avatarId || 1) - 1]}
                      </span>
                      {student.name}
                    </div>
                  </td>
                  <td>
                    <span className="class-badge">Class {student.class}</span>
                  </td>
                  <td>⭐ {student.totalPoints}</td>
                  <td>
                    <div className="progress-bar-cell">
                      <div className="progress-bar-bg">
                        <div
                          className="progress-bar-fill"
                          style={{ width: `${getProgressPercent(student)}%` }}
                        />
                      </div>
                      <span className="progress-percent">{getProgressPercent(student)}%</span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Right Panel */}
        <div className="quick-actions-panel">
          {/* Quick Actions */}
          <div className="quick-action-card">
            <h4>🎥 Start Live Class</h4>
            <p>Launch a live session with your students</p>
            {liveClasses.length > 0 ? (
              <div>
                {liveClasses.map((cls) => (
                  <div key={cls.id} style={{ marginBottom: '0.5rem' }}>
                    <span style={{ fontSize: '0.9rem' }}>🔴 {cls.title} is LIVE</span>
                    <button
                      className="action-btn coral"
                      style={{ marginLeft: '0.5rem', padding: '0.3rem 0.8rem', fontSize: '0.8rem' }}
                      onClick={() => handleEndClass(cls.id)}
                    >
                      End
                    </button>
                  </div>
                ))}
              </div>
            ) : scheduledClasses.length > 0 ? (
              <button
                className="action-btn primary"
                onClick={() => handleStartClass(scheduledClasses[0].id)}
              >
                ▶ Start: {scheduledClasses[0].title}
              </button>
            ) : (
              <button
                className="action-btn primary"
                onClick={() => navigate('/teacher/schedule')}
              >
                📅 Schedule New
              </button>
            )}
          </div>

          <div className="quick-action-card">
            <h4>📝 Assign Module</h4>
            <p>Assign games and lessons to students</p>
            <button
              className="action-btn teal"
              onClick={() => navigate('/teacher/students')}
            >
              Manage Assignments
            </button>
          </div>

          {/* Upcoming Classes */}
          <div className="quick-action-card upcoming-section">
            <h4>📅 Upcoming Classes</h4>
            {scheduledClasses.length === 0 ? (
              <p>No upcoming classes scheduled</p>
            ) : (
              scheduledClasses.map((cls) => (
                <div key={cls.id} className="mini-class-card">
                  <span style={{ fontSize: '1.3rem' }}>📘</span>
                  <div>
                    <div className="class-title">{cls.title}</div>
                    <div className="class-time">{formatDate(cls.scheduledAt)}</div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default TeacherDashboard;
