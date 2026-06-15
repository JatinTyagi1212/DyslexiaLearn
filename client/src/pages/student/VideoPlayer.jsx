import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { apiGet, apiPost } from '../../utils/api.js';
import LoadingSpinner from '../../components/LoadingSpinner.jsx';
import './VideoPlayer.css';

function VideoPlayer() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [module, setModule] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showComplete, setShowComplete] = useState(false);
  const [completed, setCompleted] = useState(false);
  const [showOverlay, setShowOverlay] = useState(true);
  const [celebration, setCelebration] = useState(false);
  const timerRef = useRef(null);

  useEffect(() => {
    const fetchModule = async () => {
      try {
        const data = await apiGet(`/modules/${id}`);
        setModule(data);
      } catch (err) {
        console.log('Could not fetch module:', err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchModule();

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [id]);

  const getVideoId = (url) => {
    if (!url) return '';
    const match = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([a-zA-Z0-9_-]{11})/);
    return match ? match[1] : url;
  };

  const handlePlay = () => {
    setShowOverlay(false);
    // Show complete button after 30 seconds
    timerRef.current = setTimeout(() => {
      setShowComplete(true);
    }, 30000);
  };

  const handleComplete = async () => {
    setCompleted(true);
    setCelebration(true);
    try {
      await apiPost('/scores', {
        gameType: 'video',
        points: 20,
        moduleId: id,
        level: module?.class || 1,
      });
    } catch (err) {
      console.log('Could not save score:', err.message);
    }

    setTimeout(() => {
      navigate('/student/lessons');
    }, 3000);
  };

  const videoId = module ? getVideoId(module.videoUrl) : '';

  const getSubjectBadge = (subject) => {
    const map = {
      reading: 'badge-coral',
      math: 'badge-teal',
      science: 'badge-purple',
      english: 'badge-blue',
    };
    return map[subject?.toLowerCase()] || 'badge-orange';
  };

  if (loading) return <LoadingSpinner message="Loading video..." />;

  if (!module) {
    return (
      <div className="vp-error page-enter">
        <span className="vp-error-icon">📭</span>
        <h2>Video not found</h2>
        <p>This lesson might have been removed or doesn't exist.</p>
        <button className="btn btn-teal" onClick={() => navigate('/student/lessons')}>
          ← Back to Lessons
        </button>
      </div>
    );
  }

  return (
    <div className="video-player page-enter">
      {/* Top bar */}
      <div className="vp-top-bar">
        <button className="btn btn-ghost btn-sm" onClick={() => navigate('/student/lessons')}>
          ← Back to Lessons
        </button>
      </div>

      {/* Module info */}
      <div className="vp-info">
        <h1 className="vp-title">{module.title}</h1>
        <div className="vp-badges">
          <span className={`badge ${getSubjectBadge(module.subject)}`}>
            {module.subject}
          </span>
          <span className="badge badge-sunshine">
            Class {module.class}
          </span>
        </div>
      </div>

      {/* Video area */}
      <div className="vp-video-container">
        {showOverlay && (
          <div className="vp-overlay" onClick={handlePlay}>
            <div className="vp-overlay-content">
              <span className="vp-big-play">▶️</span>
              <p className="vp-overlay-text">Tap to Play</p>
            </div>
          </div>
        )}

        <div className="vp-iframe-wrapper">
          <iframe
            src={videoId ? `https://www.youtube-nocookie.com/embed/${videoId}?rel=0&modestbranding=1&iv_load_policy=3&autoplay=0&enablejsapi=1` : ''}
            title={module.title}
            frameBorder="0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            className="vp-iframe"
          ></iframe>
        </div>
      </div>

      {/* Complete button */}
      {showComplete && !completed && (
        <div className="vp-complete-section animate-fadeInUp">
          <button className="btn btn-lg btn-nature vp-complete-btn" onClick={handleComplete}>
            Complete Lesson ✅
          </button>
          <p className="vp-complete-hint">Finished watching? Mark this lesson as complete!</p>
        </div>
      )}

      {/* Celebration */}
      {celebration && (
        <div className="vp-celebration animate-popIn">
          <div className="celebration-stars">
            {[...Array(8)].map((_, i) => (
              <span key={i} className="star-particle" style={{
                left: `${Math.random() * 100}%`,
                animationDelay: `${Math.random() * 2}s`,
                fontSize: `${Math.random() * 20 + 16}px`,
              }}>⭐</span>
            ))}
          </div>
          <span className="vp-celeb-icon">🎉</span>
          <h2>Lesson Complete!</h2>
          <p>+20 points earned! Redirecting to lessons...</p>
        </div>
      )}
    </div>
  );
}

export default VideoPlayer;
