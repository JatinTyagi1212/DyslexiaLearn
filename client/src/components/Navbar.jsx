import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import './Navbar.css';

const AVATAR_EMOJIS = ['😊', '😎', '🤓', '🦊', '🐱', '🐸', '🦁', '🐼', '🐨', '🦄'];

function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [ttsEnabled, setTtsEnabled] = useState(false);

  const avatarEmoji = AVATAR_EMOJIS[(user?.avatarId || 1) - 1] || '😊';

  const handleLogout = () => {
    window.speechSynthesis?.cancel();
    logout();
    navigate('/login');
  };

  const toggleTTS = () => {
    if (ttsEnabled) {
      window.speechSynthesis?.cancel();
    }
    setTtsEnabled(!ttsEnabled);
  };

  const toggleMenu = () => {
    setMenuOpen(!menuOpen);
  };

  return (
    <nav className="navbar">
      <div className="navbar-inner">
        {/* Logo */}
        <div className="navbar-logo" onClick={() => navigate('/')} role="button" tabIndex={0}>
          <span className="navbar-logo-icon">🧠</span>
          <span className="navbar-logo-text">DyslexiaLearn</span>
        </div>

        {/* Right side */}
        <div className={`navbar-actions ${menuOpen ? 'navbar-actions-open' : ''}`}>
          {/* TTS Toggle */}
          <button
            className={`navbar-btn tts-toggle ${ttsEnabled ? 'tts-active' : ''}`}
            onClick={toggleTTS}
            title={ttsEnabled ? 'Disable Text-to-Speech' : 'Enable Text-to-Speech'}
            aria-label={ttsEnabled ? 'Disable Text-to-Speech' : 'Enable Text-to-Speech'}
          >
            {ttsEnabled ? '🔊' : '🔇'}
          </button>

          {/* User info */}
          {user && (
            <div className="navbar-user">
              <div className="navbar-avatar">{avatarEmoji}</div>
              <span className="navbar-greeting hide-mobile">
                Hi, {user.name?.split(' ')[0] || 'Friend'}!
              </span>
            </div>
          )}

          {/* Logout */}
          <button className="navbar-btn logout-btn" onClick={handleLogout} title="Logout">
            <span>🚪</span>
            <span className="hide-mobile">Logout</span>
          </button>
        </div>

        {/* Hamburger menu (mobile) */}
        <button
          className="navbar-hamburger show-mobile-only"
          onClick={toggleMenu}
          aria-label="Toggle menu"
          aria-expanded={menuOpen}
        >
          <span className={`hamburger-line ${menuOpen ? 'open' : ''}`}></span>
          <span className={`hamburger-line ${menuOpen ? 'open' : ''}`}></span>
          <span className={`hamburger-line ${menuOpen ? 'open' : ''}`}></span>
        </button>
      </div>
    </nav>
  );
}

export default Navbar;
