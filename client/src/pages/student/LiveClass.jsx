import { useState, useEffect, useRef } from 'react';
import { useAuth } from '../../context/AuthContext.jsx';
import { apiGet } from '../../utils/api.js';
import TTSButton from '../../components/TTSButton.jsx';
import LoadingSpinner from '../../components/LoadingSpinner.jsx';
import './LiveClass.css';

const AVATARS = ['😊', '😎', '🤓', '🥳', '😄', '🦊'];

const DEMO_PARTICIPANTS = [
  { name: 'Ms. Priya Sharma', avatar: '👩‍🏫', isTeacher: true },
  { name: 'You', avatar: '😊', isSelf: true },
  { name: 'Arjun', avatar: '😎' },
  { name: 'Diya', avatar: '🤓' },
];

const INITIAL_MESSAGES = [
  { sender: 'Ms. Priya', text: 'Welcome everyone! 🎉 Ready to learn?', self: false },
  { sender: 'Arjun', text: 'Yes maam! 😊', self: false },
  { sender: 'Diya', text: 'I am ready!', self: false },
];

function LiveClass() {
  const { user } = useAuth();
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [joined, setJoined] = useState(false);
  const [activeClass, setActiveClass] = useState(null);

  // Toolbar states
  const [isMuted, setIsMuted] = useState(false);
  const [isCameraOff, setIsCameraOff] = useState(false);
  const [handRaised, setHandRaised] = useState(false);

  // Chat states
  const [messages, setMessages] = useState(INITIAL_MESSAGES);
  const [chatInput, setChatInput] = useState('');
  const chatEndRef = useRef(null);

  useEffect(() => {
    fetchClasses();
  }, []);

  useEffect(() => {
    if (chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages]);

  async function fetchClasses() {
    try {
      const data = await apiGet('/liveclasses');
      setClasses(data);
      const live = data.find((c) => c.status === 'live');
      if (live) setActiveClass(live);
    } catch (err) {
      console.error('Error fetching live classes:', err);
    } finally {
      setLoading(false);
    }
  }

  function handleJoin(cls) {
    setActiveClass(cls);
    setJoined(true);
  }

  function handleLeave() {
    setJoined(false);
    setActiveClass(null);
  }

  function handleSendMessage(e) {
    e.preventDefault();
    if (!chatInput.trim()) return;
    setMessages((prev) => [...prev, { sender: 'You', text: chatInput, self: true }]);
    setChatInput('');

    // Simulate a reply after 2 seconds
    setTimeout(() => {
      const replies = [
        "That's a great question! 🌟",
        'Keep up the good work! 👏',
        'Very good! ✨',
        "Let's continue to the next topic 📚",
      ];
      const reply = replies[Math.floor(Math.random() * replies.length)];
      setMessages((prev) => [...prev, { sender: 'Ms. Priya', text: reply, self: false }]);
    }, 2000);
  }

  function handleReaction(emoji) {
    setMessages((prev) => [...prev, { sender: 'You', text: emoji, self: true }]);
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

  // If joined, show the video conference UI
  if (joined && activeClass) {
    const participants = DEMO_PARTICIPANTS.map((p) =>
      p.isSelf ? { ...p, name: user?.name || 'You', avatar: AVATARS[(user?.avatarId || 1) - 1] } : p
    );

    return (
      <div className="live-class-page">
        <div className="live-class-active">
          <div className="video-area">
            <div className="class-header">
              <h3>📚 {activeClass.title}</h3>
              <div className="live-indicator">
                <span className="live-dot"></span>
                LIVE
              </div>
            </div>

            <div className="video-grid">
              {participants.map((p, i) => (
                <div key={i} className={`video-tile ${p.isSelf ? 'self' : ''}`}>
                  <span className="video-avatar">{p.avatar}</span>
                  <span className="video-name">
                    {p.isTeacher ? '👩‍🏫 ' : ''}
                    {p.name}
                    {p.isSelf ? ' (You)' : ''}
                  </span>
                </div>
              ))}
            </div>

            <div className="video-toolbar">
              <button
                className={`toolbar-btn ${isMuted ? 'muted' : ''}`}
                onClick={() => setIsMuted(!isMuted)}
                title={isMuted ? 'Unmute' : 'Mute'}
              >
                {isMuted ? '🔇' : '🎤'}
              </button>
              <button
                className={`toolbar-btn ${isCameraOff ? 'muted' : ''}`}
                onClick={() => setIsCameraOff(!isCameraOff)}
                title={isCameraOff ? 'Turn Camera On' : 'Turn Camera Off'}
              >
                {isCameraOff ? '📵' : '📷'}
              </button>
              <button
                className={`toolbar-btn ${handRaised ? 'hand-raised' : ''}`}
                onClick={() => setHandRaised(!handRaised)}
                title={handRaised ? 'Lower Hand' : 'Raise Hand'}
              >
                {handRaised ? '🙌' : '✋'}
              </button>
              <button className="toolbar-btn leave" onClick={handleLeave} title="Leave Class">
                🚪
              </button>
            </div>
          </div>

          <div className="chat-sidebar">
            <div className="chat-header">💬 Class Chat</div>

            <div className="chat-messages">
              {messages.map((msg, i) => (
                <div key={i} className={`chat-message ${msg.self ? 'self' : ''}`}>
                  <div className="chat-sender">{msg.sender}</div>
                  <div className="chat-text">{msg.text}</div>
                </div>
              ))}
              <div ref={chatEndRef} />
            </div>

            <div className="chat-reactions">
              {['👍', '❤️', '😊', '🎉', '🤔', '👏'].map((emoji) => (
                <button key={emoji} className="reaction-btn" onClick={() => handleReaction(emoji)}>
                  {emoji}
                </button>
              ))}
            </div>

            <form className="chat-input-area" onSubmit={handleSendMessage}>
              <input
                className="chat-input"
                type="text"
                placeholder="Type a message..."
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
              />
              <button type="submit" className="chat-send-btn">
                ➤
              </button>
            </form>
          </div>
        </div>
      </div>
    );
  }

  // Default view: No active class, show upcoming schedule
  const scheduled = classes.filter((c) => c.status === 'scheduled' || c.status === 'live');
  const ended = classes.filter((c) => c.status === 'ended');

  return (
    <div className="live-class-page">
      <h2>🎥 Live Classes <TTSButton text="Live Classes" /></h2>

      <div className="no-class-container">
        <div className="no-class-illustration">📡</div>
        <h3>
          {scheduled.some((c) => c.status === 'live')
            ? 'A Live Class is Happening!'
            : 'No Live Class Right Now'}
        </h3>
        <p>
          {scheduled.some((c) => c.status === 'live')
            ? 'Your teacher is online. Join now to participate!'
            : 'Check back when your teacher starts a session. Here are your upcoming classes:'}
        </p>

        {scheduled.length > 0 && (
          <div className="upcoming-classes">
            <h4>📅 Upcoming Classes</h4>
            {scheduled.map((cls) => (
              <div key={cls.id} className="upcoming-class-card">
                <div className={`upcoming-class-icon ${cls.status}`}>
                  {cls.status === 'live' ? '🔴' : '📘'}
                </div>
                <div className="upcoming-class-info">
                  <h5>{cls.title}</h5>
                  <p>{formatDate(cls.scheduledAt)}</p>
                </div>
                {cls.status === 'live' ? (
                  <button className="join-btn" onClick={() => handleJoin(cls)}>
                    🎥 Join Now
                  </button>
                ) : (
                  <span className={`status-badge ${cls.status}`}>{cls.status}</span>
                )}
              </div>
            ))}
          </div>
        )}

        {ended.length > 0 && (
          <div className="upcoming-classes" style={{ marginTop: '2rem' }}>
            <h4>📋 Past Classes</h4>
            {ended.map((cls) => (
              <div key={cls.id} className="upcoming-class-card" style={{ opacity: 0.7 }}>
                <div className="upcoming-class-icon">📗</div>
                <div className="upcoming-class-info">
                  <h5>{cls.title}</h5>
                  <p>{formatDate(cls.scheduledAt)}</p>
                </div>
                <span className="status-badge ended">Ended</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default LiveClass;
