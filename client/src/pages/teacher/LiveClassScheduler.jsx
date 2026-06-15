import { useState, useEffect } from 'react';
import { apiGet, apiPost, apiPut } from '../../utils/api.js';
import TTSButton from '../../components/TTSButton.jsx';
import LoadingSpinner from '../../components/LoadingSpinner.jsx';
import './LiveClassScheduler.css';

const AVATARS = ['😊', '😎', '🤓', '🥳', '😄', '🦊'];

function LiveClassScheduler() {
  const [students, setStudents] = useState([]);
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);

  // Form state
  const [title, setTitle] = useState('');
  const [scheduledAt, setScheduledAt] = useState('');
  const [selectedStudents, setSelectedStudents] = useState([]);
  const [formSuccess, setFormSuccess] = useState(false);
  const [formError, setFormError] = useState('');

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

  function toggleStudent(studentId) {
    setSelectedStudents((prev) =>
      prev.includes(studentId)
        ? prev.filter((id) => id !== studentId)
        : [...prev, studentId]
    );
  }

  function selectAll() {
    if (selectedStudents.length === students.length) {
      setSelectedStudents([]);
    } else {
      setSelectedStudents(students.map((s) => s.id));
    }
  }

  async function handleCreateClass(e) {
    e.preventDefault();
    setFormError('');

    if (!title.trim()) {
      setFormError('Please enter a class title');
      return;
    }
    if (!scheduledAt) {
      setFormError('Please select a date and time');
      return;
    }
    if (selectedStudents.length === 0) {
      setFormError('Please select at least one student');
      return;
    }

    try {
      await apiPost('/liveclasses', {
        title: title.trim(),
        scheduledAt: new Date(scheduledAt).toISOString(),
        studentIds: selectedStudents,
      });

      setFormSuccess(true);
      setTitle('');
      setScheduledAt('');
      setSelectedStudents([]);
      fetchData();

      setTimeout(() => setFormSuccess(false), 3000);
    } catch (err) {
      setFormError(err.message || 'Failed to create class');
    }
  }

  async function handleStatusChange(classId, newStatus) {
    try {
      await apiPut(`/liveclasses/${classId}/status`, { status: newStatus });
      fetchData();
    } catch (err) {
      console.error('Error updating class status:', err);
    }
  }

  function formatDate(dateStr) {
    return new Date(dateStr).toLocaleDateString('en-IN', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  }

  function getDefaultDateTime() {
    const now = new Date();
    now.setHours(now.getHours() + 1);
    now.setMinutes(0);
    return now.toISOString().slice(0, 16);
  }

  if (loading) return <LoadingSpinner />;

  const liveClasses = classes.filter((c) => c.status === 'live');
  const scheduledClasses = classes.filter((c) => c.status === 'scheduled');
  const endedClasses = classes.filter((c) => c.status === 'ended');

  return (
    <div className="scheduler-page">
      <h2>
        📅 Live Class Scheduler <TTSButton text="Live Class Scheduler" />
      </h2>

      <div className="scheduler-grid">
        {/* Create New Class Form */}
        <div className="create-class-card">
          <div className="create-class-header">➕ Create New Class</div>

          <form className="create-class-form" onSubmit={handleCreateClass}>
            <div className="form-group">
              <label>📝 Class Title</label>
              <input
                type="text"
                placeholder="e.g., Fun with Phonics"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label>🕐 Date & Time</label>
              <input
                type="datetime-local"
                value={scheduledAt}
                onChange={(e) => setScheduledAt(e.target.value)}
                min={getDefaultDateTime()}
              />
            </div>

            <div className="form-group">
              <label>👨‍🎓 Select Students</label>
              <button type="button" className="select-all-btn" onClick={selectAll}>
                {selectedStudents.length === students.length ? '✖ Deselect All' : '✔ Select All'}
              </button>
              <div className="student-select-group">
                {students.map((student) => (
                  <label key={student.id} className="student-checkbox">
                    <input
                      type="checkbox"
                      checked={selectedStudents.includes(student.id)}
                      onChange={() => toggleStudent(student.id)}
                    />
                    <span className="checkbox-avatar">
                      {AVATARS[(student.avatarId || 1) - 1]}
                    </span>
                    <span className="checkbox-name">{student.name}</span>
                    <span className="checkbox-class">Class {student.class}</span>
                  </label>
                ))}
              </div>
            </div>

            {formError && (
              <div style={{ color: '#e74c3c', fontSize: '0.9rem', textAlign: 'center' }}>
                ⚠️ {formError}
              </div>
            )}

            {formSuccess && (
              <div className="form-success">✅ Live class created successfully!</div>
            )}

            <button
              type="submit"
              className="create-btn"
              disabled={!title.trim() || !scheduledAt || selectedStudents.length === 0}
            >
              🎥 Create Live Class
            </button>
          </form>
        </div>

        {/* Existing Classes List */}
        <div className="classes-list-section">
          <div className="classes-list-header">
            <span>📋 All Classes</span>
            <span className="class-count-badge">{classes.length} total</span>
          </div>

          <div className="classes-list">
            {/* Live Classes */}
            {liveClasses.map((cls) => (
              <div key={cls.id} className="schedule-class-card live-card">
                <div className="class-status-indicator live">🔴</div>
                <div className="class-card-info">
                  <h4>{cls.title}</h4>
                  <div className="class-card-meta">
                    <span>🕐 {formatDate(cls.scheduledAt)}</span>
                    <span>👨‍🎓 {cls.studentIds?.length || 0} students</span>
                  </div>
                </div>
                <div className="class-card-actions">
                  <button
                    className="class-action-btn end"
                    onClick={() => handleStatusChange(cls.id, 'ended')}
                  >
                    ⏹ End Class
                  </button>
                </div>
              </div>
            ))}

            {/* Scheduled Classes */}
            {scheduledClasses.map((cls) => (
              <div key={cls.id} className="schedule-class-card">
                <div className="class-status-indicator scheduled">📘</div>
                <div className="class-card-info">
                  <h4>{cls.title}</h4>
                  <div className="class-card-meta">
                    <span>🕐 {formatDate(cls.scheduledAt)}</span>
                    <span>👨‍🎓 {cls.studentIds?.length || 0} students</span>
                  </div>
                </div>
                <div className="class-card-actions">
                  <button
                    className="class-action-btn start"
                    onClick={() => handleStatusChange(cls.id, 'live')}
                  >
                    ▶ Start
                  </button>
                </div>
              </div>
            ))}

            {/* Ended Classes */}
            {endedClasses.map((cls) => (
              <div key={cls.id} className="schedule-class-card" style={{ opacity: 0.6 }}>
                <div className="class-status-indicator ended">✅</div>
                <div className="class-card-info">
                  <h4>{cls.title}</h4>
                  <div className="class-card-meta">
                    <span>🕐 {formatDate(cls.scheduledAt)}</span>
                    <span>👨‍🎓 {cls.studentIds?.length || 0} students</span>
                  </div>
                </div>
                <div className="class-card-actions">
                  <span style={{ color: 'var(--text-light)', fontSize: '0.85rem' }}>Ended</span>
                </div>
              </div>
            ))}

            {classes.length === 0 && (
              <div className="no-classes-msg">
                <span className="empty-icon">📅</span>
                No classes scheduled yet. Create your first class!
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default LiveClassScheduler;
