import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import { apiGet } from '../../utils/api.js';
import LoadingSpinner from '../../components/LoadingSpinner.jsx';
import './AIReport.css';

function AIReport() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchReport = async () => {
      try {
        const childIds = user?.childIds || user?.children || [];
        const childId = childIds[0];

        if (!childId) {
          setError('No child linked to your account.');
          setLoading(false);
          return;
        }

        const data = await apiGet(`/ai-reports/${childId}`);
        setReport(data);
      } catch (err) {
        console.log('Error fetching AI report:', err.message);
        setError('Could not load AI report. Please try again later.');
      } finally {
        setLoading(false);
      }
    };

    fetchReport();
  }, [user]);

  if (loading) {
    return (
      <div className="ai-report page-enter">
        <div className="air-header">
          <h1 className="air-title">🤖 AI Performance Report</h1>
          <p className="air-subtitle">Analyzing your child's learning journey...</p>
        </div>
        <div className="air-skeleton-grid">
          <div className="air-skeleton-card">
            <div className="air-skeleton-line air-skeleton-line-long" />
            <div className="air-skeleton-line air-skeleton-line-medium" />
            <div className="air-skeleton-line air-skeleton-line-short" />
          </div>
          <div className="air-skeleton-card">
            <div className="air-skeleton-line air-skeleton-line-long" />
            <div className="air-skeleton-line air-skeleton-line-short" />
            <div className="air-skeleton-line air-skeleton-line-medium" />
          </div>
          <div className="air-skeleton-card">
            <div className="air-skeleton-line air-skeleton-line-medium" />
            <div className="air-skeleton-line air-skeleton-line-long" />
            <div className="air-skeleton-line air-skeleton-line-short" />
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="ai-report page-enter">
        <div className="air-header">
          <h1 className="air-title">🤖 AI Performance Report</h1>
        </div>
        <div className="air-error-card">
          <span className="air-error-icon">⚠️</span>
          <p>{error}</p>
          <button className="btn btn-teal" onClick={() => navigate('/parent/dashboard')}>
            ← Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  const reportData = report?.report || {};
  const overallGrowth = reportData.overallGrowth || 'No data available yet.';
  const areasToFocus = reportData.areasToFocus || 'Keep practicing across all areas.';
  const homeRecs = reportData.homeRecommendations || "Continue supporting your child's learning at home.";

  const baselineAccuracy = report?.baseline?.accuracy ?? report?.baselineAccuracy ?? 0;
  const currentAccuracy = report?.current?.accuracy ?? report?.currentAccuracy ?? 0;
  const baselinePoints = report?.baseline?.points ?? report?.baselinePoints ?? 0;
  const currentPoints = report?.current?.points ?? report?.currentPoints ?? 0;
  const weakAreas = report?.weakAreas || reportData.weakAreas || [];

  return (
    <div className="ai-report page-enter">
      {/* Header */}
      <div className="air-header">
        <h1 className="air-title">🤖 AI Performance Report</h1>
        <p className="air-subtitle">Personalized insights powered by AI</p>
      </div>

      {/* Report Cards */}
      <div className="air-cards-grid">
        {/* Overall Growth */}
        <div className="air-card air-card-growth">
          <div className="air-card-header">
            <span className="air-card-icon">📈</span>
            <h2 className="air-card-title">Overall Growth</h2>
          </div>
          <p className="air-card-content">{overallGrowth}</p>
        </div>

        {/* Areas to Focus */}
        <div className="air-card air-card-focus">
          <div className="air-card-header">
            <span className="air-card-icon">🎯</span>
            <h2 className="air-card-title">Areas to Focus</h2>
          </div>
          <p className="air-card-content">{areasToFocus}</p>
        </div>

        {/* Home Recommendations */}
        <div className="air-card air-card-home">
          <div className="air-card-header">
            <span className="air-card-icon">🏠</span>
            <h2 className="air-card-title">Home Recommendations</h2>
          </div>
          <p className="air-card-content">{homeRecs}</p>
        </div>
      </div>

      {/* Stats Comparison */}
      <section className="air-comparison">
        <h2 className="air-section-title">📊 Progress Comparison</h2>
        <div className="air-comparison-grid">
          <div className="air-compare-card">
            <h3 className="air-compare-label">Baseline</h3>
            <div className="air-compare-stats">
              <div className="air-compare-stat">
                <span className="air-compare-icon">🎯</span>
                <span className="air-compare-value">{Math.round(baselineAccuracy)}%</span>
                <span className="air-compare-text">Accuracy</span>
              </div>
              <div className="air-compare-stat">
                <span className="air-compare-icon">⭐</span>
                <span className="air-compare-value">{baselinePoints}</span>
                <span className="air-compare-text">Points</span>
              </div>
            </div>
          </div>
          <div className="air-compare-arrow">→</div>
          <div className="air-compare-card air-compare-current">
            <h3 className="air-compare-label">Current</h3>
            <div className="air-compare-stats">
              <div className="air-compare-stat">
                <span className="air-compare-icon">🎯</span>
                <span className="air-compare-value">{Math.round(currentAccuracy)}%</span>
                <span className="air-compare-text">Accuracy</span>
              </div>
              <div className="air-compare-stat">
                <span className="air-compare-icon">⭐</span>
                <span className="air-compare-value">{currentPoints}</span>
                <span className="air-compare-text">Points</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Weak Areas */}
      {weakAreas.length > 0 && (
        <section className="air-weak-areas">
          <h2 className="air-section-title">🔍 Areas Needing Attention</h2>
          <div className="air-weak-list">
            {weakAreas.map((area, idx) => (
              <span key={idx} className="air-weak-badge">
                {typeof area === 'string' ? area : area.name || area.area || 'Unknown'}
              </span>
            ))}
          </div>
        </section>
      )}

      {/* Back Button */}
      <div className="air-back-cta">
        <button
          className="btn btn-outline air-back-btn"
          onClick={() => navigate('/parent/dashboard')}
        >
          ← Back to Dashboard
        </button>
      </div>
    </div>
  );
}

export default AIReport;
