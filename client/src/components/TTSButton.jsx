import { useState } from 'react';

function TTSButton({ text, size = 24 }) {
  const [speaking, setSpeaking] = useState(false);

  const handleSpeak = () => {
    if (!window.speechSynthesis) return;

    if (speaking) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
      return;
    }

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.85;
    utterance.pitch = 1.1;
    utterance.volume = 1;

    utterance.onstart = () => setSpeaking(true);
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);

    window.speechSynthesis.speak(utterance);
  };

  return (
    <button
      className="tts-btn"
      onClick={handleSpeak}
      title={speaking ? 'Stop reading' : 'Read aloud'}
      aria-label={speaking ? 'Stop reading' : 'Read aloud'}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: size + 16,
        height: size + 16,
        minWidth: '44px',
        minHeight: '44px',
        padding: '6px',
        background: speaking
          ? 'linear-gradient(135deg, #FF6B6B, #ee5a24)'
          : 'linear-gradient(135deg, #4ECDC4, #44bd9e)',
        border: 'none',
        borderRadius: '50%',
        cursor: 'pointer',
        transition: 'all 0.25s ease',
        boxShadow: speaking
          ? '0 0 16px rgba(255,107,107,0.4)'
          : '0 2px 8px rgba(78,205,196,0.3)',
        transform: speaking ? 'scale(1.1)' : 'scale(1)',
        fontSize: size,
        lineHeight: 1,
      }}
    >
      <span role="img" aria-hidden="true" style={{ filter: 'drop-shadow(0 1px 2px rgba(0,0,0,0.2))' }}>
        {speaking ? '🔊' : '🔈'}
      </span>
    </button>
  );
}

export default TTSButton;
