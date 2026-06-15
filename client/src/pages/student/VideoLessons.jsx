import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiGet } from '../../utils/api.js';
import { useAuth } from '../../context/AuthContext.jsx';
import LoadingSpinner from '../../components/LoadingSpinner.jsx';
import './VideoLessons.css';

const CLASS_TABS = [1, 2, 3, 4, 5];

function VideoLessons() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [modules, setModules] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeClass, setActiveClass] = useState(user?.class || 1);

  useEffect(() => {
    const fetchModules = async () => {
      try {
        const data = await apiGet('/modules');
        const videoModules = (Array.isArray(data) ? data : []).filter(
          (m) => m.type === 'video'
        );
        setModules(videoModules);
      } catch (err) {
        console.log('Could not fetch modules:', err.message);
        setModules([]);
      } finally {
        setLoading(false);
      }
    };
    fetchModules();
  }, []);

  const filteredModules = modules.filter((m) => m.class === activeClass);

  const getSubjectBadge = (subject) => {
    const map = {
      reading: { class: 'badge-coral', label: '📖 Reading' },
      math: { class: 'badge-teal', label: '🧮 Math' },
      science: { class: 'badge-purple', label: '🔬 Science' },
      english: { class: 'badge-blue', label: '🔤 English' },
    };
    return map[subject?.toLowerCase()] || { class: 'badge-orange', label: `📚 ${subject || 'General'}` };
  };

  const getVideoId = (url) => {
    if (!url) return '';
    const match = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([a-zA-Z0-9_-]{11})/);
    return match ? match[1] : url;
  };

  if (loading) return <LoadingSpinner message="Loading lessons..." />;

  return (
    <div className="video-lessons page-enter">
      <div className="vl-header">
        <h1 className="vl-title">
          <span>📺</span> Video Lessons
        </h1>
        <p className="vl-subtitle">Watch fun videos and learn at your own pace!</p>
      </div>

      {/* Class tabs */}
      <div className="vl-tabs">
        {CLASS_TABS.map((cls) => (
          <button
            key={cls}
            className={`vl-tab ${activeClass === cls ? 'vl-tab-active' : ''}`}
            onClick={() => setActiveClass(cls)}
          >
            Class {cls}
          </button>
        ))}
      </div>

      {/* Video grid */}
      {filteredModules.length > 0 ? (
        <div className="vl-grid">
          {filteredModules.map((mod, idx) => {
            const videoId = getVideoId(mod.videoUrl);
            const subject = getSubjectBadge(mod.subject);

            return (
              <div
                key={mod._id || idx}
                className={`vl-card animate-fadeInUp stagger-${(idx % 6) + 1}`}
                onClick={() => navigate(`/student/lessons/${mod._id}`)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => e.key === 'Enter' && navigate(`/student/lessons/${mod._id}`)}
              >
                <div className="vl-thumbnail-wrapper">
                  <img
                    className="vl-thumbnail"
                    src={videoId ? `https://img.youtube.com/vi/${videoId}/mqdefault.jpg` : ''}
                    alt={mod.title}
                    loading="lazy"
                    onError={(e) => {
                      e.target.style.display = 'none';
                    }}
                  />
                  <div className="vl-play-overlay">
                    <span className="vl-play-icon">▶</span>
                  </div>
                </div>

                <div className="vl-card-body">
                  <h3 className="vl-card-title">{mod.title}</h3>
                  <div className="vl-card-badges">
                    <span className={`badge ${subject.class}`}>{subject.label}</span>
                    <span className="badge badge-sunshine">Class {mod.class}</span>
                  </div>
                  <button className="btn btn-sm btn-teal vl-watch-btn">
                    Watch Now ▶
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="vl-empty">
          <span className="vl-empty-icon">📭</span>
          <p>No video lessons available for Class {activeClass} yet.</p>
          <p className="vl-empty-hint">Check back soon for new content!</p>
        </div>
      )}
    </div>
  );
}

export default VideoLessons;
