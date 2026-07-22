import { useState, useRef, useEffect } from 'react';
import { useSensory } from '../context/SensoryContext.jsx';
import './SensoryControlPanel.css';

function SensoryControlPanel() {
  const { audioEnabled, visualsEnabled, toggleAudio, toggleVisuals, playSound } = useSensory();
  const [isOpen, setIsOpen] = useState(false);
  const panelRef = useRef(null);

  // Close on click outside
  useEffect(() => {
    if (!isOpen) return;
    const handleClickOutside = (e) => {
      if (panelRef.current && !panelRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen]);

  // Close on Escape key
  useEffect(() => {
    if (!isOpen) return;
    const handleEsc = (e) => {
      if (e.key === 'Escape') setIsOpen(false);
    };
    document.addEventListener('keydown', handleEsc);
    return () => document.removeEventListener('keydown', handleEsc);
  }, [isOpen]);

  const handleToggle = () => {
    setIsOpen((prev) => !prev);
    playSound('soft_click');
  };

  const handleAudioToggle = () => {
    toggleAudio();
    playSound('soft_click');
  };

  const handleVisualsToggle = () => {
    toggleVisuals();
    playSound('soft_click');
  };

  return (
    <div className="sensory-control-wrapper" ref={panelRef}>
      {/* Expanded Panel */}
      <div className={`sensory-panel ${isOpen ? 'sensory-panel-open' : ''}`}>
        <div className="sensory-panel-header">
          <span className="sensory-panel-title">🎛️ Sensory Settings</span>
          <button
            className="sensory-close-btn"
            onClick={() => setIsOpen(false)}
            aria-label="Close sensory panel"
            tabIndex={0}
          >
            ✕
          </button>
        </div>

        <div className="sensory-panel-body">
          {/* Audio Toggle */}
          <div className="sensory-toggle-row">
            <span className="sensory-toggle-label">
              {audioEnabled ? '🔊' : '🔇'} Audio
            </span>
            <button
              className={`sensory-toggle-switch ${audioEnabled ? 'sensory-toggle-on' : ''}`}
              onClick={handleAudioToggle}
              role="switch"
              aria-checked={audioEnabled}
              aria-label="Toggle audio"
              tabIndex={0}
              onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); handleAudioToggle(); } }}
            >
              <span className="sensory-toggle-thumb" />
            </button>
            <span className="sensory-toggle-status">
              {audioEnabled ? 'ON' : 'OFF'}
            </span>
          </div>

          {/* Visuals Toggle */}
          <div className="sensory-toggle-row">
            <span className="sensory-toggle-label">
              {visualsEnabled ? '✨' : '💫'} Visuals
            </span>
            <button
              className={`sensory-toggle-switch ${visualsEnabled ? 'sensory-toggle-on' : ''}`}
              onClick={handleVisualsToggle}
              role="switch"
              aria-checked={visualsEnabled}
              aria-label="Toggle visuals"
              tabIndex={0}
              onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); handleVisualsToggle(); } }}
            >
              <span className="sensory-toggle-thumb" />
            </button>
            <span className="sensory-toggle-status">
              {visualsEnabled ? 'ON' : 'OFF'}
            </span>
          </div>
        </div>
      </div>

      {/* Floating Trigger Button */}
      <button
        className={`sensory-fab ${isOpen ? 'sensory-fab-active' : ''}`}
        onClick={handleToggle}
        aria-label="Open sensory settings"
        aria-expanded={isOpen}
        tabIndex={0}
        onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); handleToggle(); } }}
      >
        <span className="sensory-fab-icon">{isOpen ? '✕' : '🎛️'}</span>
      </button>
    </div>
  );
}

export default SensoryControlPanel;
