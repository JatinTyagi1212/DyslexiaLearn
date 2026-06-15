import { useNavigate } from 'react-router-dom';
import { useEffect } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import './LandingPage.css';

const FEATURES = [
  {
    icon: '🎮',
    title: 'Fun Games',
    description: 'Interactive phonics, spelling, and reading games that make learning feel like play. Every child learns at their own pace!',
    gradient: 'linear-gradient(135deg, #FF6B6B, #ee5a24)',
  },
  {
    icon: '📺',
    title: 'Video Lessons',
    description: 'Engaging video lessons with clear visuals and dyslexia-friendly text. Learn reading, math, and science with joy!',
    gradient: 'linear-gradient(135deg, #4ECDC4, #44bd9e)',
  },
  {
    icon: '🎥',
    title: 'Live Classes',
    description: 'Join live sessions with caring teachers. Ask questions, get help, and learn together with friends in real time!',
    gradient: 'linear-gradient(135deg, #A29BFE, #6c5ce7)',
  },
];

const TESTIMONIALS = [
  {
    quote: 'My daughter finally enjoys reading! The games make her want to practice every day.',
    author: 'Priya M.',
    role: 'Parent',
    emoji: '👩',
  },
  {
    quote: 'The dyslexia-friendly fonts and colors make such a difference. My students are more confident now.',
    author: 'Rahul S.',
    role: 'Teacher',
    emoji: '👨‍🏫',
  },
  {
    quote: 'I love the spelling game! It\'s so fun and I got a perfect score badge! ⭐',
    author: 'Ananya K.',
    role: 'Student, Class 3',
    emoji: '👧',
  },
];

function LandingPage() {
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuth();

  // If already authenticated, redirect to dashboard on mount
  useEffect(() => {
    if (isAuthenticated && user) {
      const target = user.role === 'teacher' ? '/teacher' : '/student';
      navigate(target, { replace: true });
    }
  }, []); // Empty dependency - only run once on mount

  return (
    <div className="landing-page">
      {/* Floating decorations */}
      <div className="landing-decorations" aria-hidden="true">
        <span className="deco deco-1">📚</span>
        <span className="deco deco-2">🎮</span>
        <span className="deco deco-3">🌟</span>
        <span className="deco deco-4">🧠</span>
        <span className="deco deco-5">✨</span>
        <span className="deco deco-6">🎨</span>
        <span className="deco deco-7">🦋</span>
        <span className="deco deco-8">🌈</span>
      </div>

      {/* Hero */}
      <header className="landing-hero">
        <div className="landing-hero-content">
          <div className="landing-logo animate-fadeInUp">
            <span className="landing-logo-icon">🧠</span>
            <span className="landing-logo-text">DyslexiaLearn</span>
          </div>
          <h1 className="landing-title animate-fadeInUp stagger-1">
            Learning Made{' '}
            <span className="gradient-text-warm">Fun</span> &{' '}
            <span className="gradient-text-cool">Easy</span>
          </h1>
          <p className="landing-subtitle animate-fadeInUp stagger-2">
            A beautiful, dyslexia-friendly learning platform designed for every child.
            Games, videos, and live classes — all in one place!
          </p>
          <div className="landing-cta animate-fadeInUp stagger-3">
            <button
              className="btn btn-lg landing-start-btn"
              onClick={() => navigate(isAuthenticated ? (user?.role === 'teacher' ? '/teacher' : '/student') : '/login')}
            >
              <span>🚀</span> Get Started
            </button>
            <button
              className="btn btn-lg btn-outline landing-learn-btn"
              onClick={() => {
                document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' });
              }}
            >
              Learn More ↓
            </button>
          </div>
        </div>

        {/* Hero illustration */}
        <div className="landing-hero-illustration animate-fadeInUp stagger-4">
          <div className="hero-emoji-grid">
            <span className="hero-emoji he-1">📖</span>
            <span className="hero-emoji he-2">🎯</span>
            <span className="hero-emoji he-3">🏆</span>
            <span className="hero-emoji he-4">🌟</span>
            <span className="hero-emoji he-5">🎮</span>
            <span className="hero-emoji he-6">💡</span>
            <span className="hero-emoji he-7">🧩</span>
            <span className="hero-emoji he-8">🎨</span>
            <span className="hero-emoji he-9">🔬</span>
          </div>
        </div>
      </header>

      {/* Features */}
      <section className="landing-features" id="features">
        <h2 className="section-title">
          Why Kids <span className="gradient-text">Love</span> It
        </h2>
        <div className="features-grid">
          {FEATURES.map((feature, idx) => (
            <div
              key={feature.title}
              className={`feature-card animate-fadeInUp stagger-${idx + 1}`}
            >
              <div
                className="feature-icon-wrapper"
                style={{ background: feature.gradient }}
              >
                <span className="feature-icon">{feature.icon}</span>
              </div>
              <h3 className="feature-title">{feature.title}</h3>
              <p className="feature-desc">{feature.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Stats */}
      <section className="landing-stats">
        <div className="stats-grid">
          <div className="stat-item">
            <span className="stat-number">500+</span>
            <span className="stat-label">Happy Students</span>
          </div>
          <div className="stat-item">
            <span className="stat-number">50+</span>
            <span className="stat-label">Video Lessons</span>
          </div>
          <div className="stat-item">
            <span className="stat-number">4</span>
            <span className="stat-label">Fun Games</span>
          </div>
          <div className="stat-item">
            <span className="stat-number">100%</span>
            <span className="stat-label">Accessible</span>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="landing-testimonials">
        <h2 className="section-title">
          What People <span className="gradient-text-warm">Say</span>
        </h2>
        <div className="testimonials-grid">
          {TESTIMONIALS.map((t, idx) => (
            <div
              key={idx}
              className={`testimonial-card animate-fadeInUp stagger-${idx + 1}`}
            >
              <p className="testimonial-quote">"{t.quote}"</p>
              <div className="testimonial-author">
                <span className="testimonial-avatar">{t.emoji}</span>
                <div>
                  <span className="testimonial-name">{t.author}</span>
                  <span className="testimonial-role">{t.role}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="landing-bottom-cta">
        <div className="bottom-cta-content">
          <h2>Ready to Start Learning? 🎉</h2>
          <p>Join hundreds of students already having fun while learning!</p>
          <button
            className="btn btn-lg"
            style={{ background: 'white', color: '#6c5ce7' }}
            onClick={() => navigate('/login')}
          >
            <span>✨</span> Join Now — It's Free!
          </button>
        </div>
      </section>

      {/* Footer */}
      <footer className="landing-footer">
        <div className="landing-footer-inner">
          <span className="footer-logo">🧠 DyslexiaLearn</span>
          <span className="footer-text">Made with ❤️ for every learner</span>
        </div>
      </footer>
    </div>
  );
}

export default LandingPage;
