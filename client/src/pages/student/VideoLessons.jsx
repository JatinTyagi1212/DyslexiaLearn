import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import './VideoLessons.css';

// ── Curated educational video library ─────────────────────────────────────
// Using real YouTube embeds — no .mp4 imports. IDs are public educational content.
const VIDEO_LIBRARY = {
  1: [
    {
      id:      'v1-1',
      title:   'ABC Phonics Song — The Alphabet',
      subject: 'English',
      icon:    '🔤',
      youtubeId: 'hq3yfQnllfQ',
      duration: '3:14',
      desc:    'Sing along and learn all 26 letters and their sounds with colourful animations.',
    },
    {
      id:      'v1-2',
      title:   'Numbers 1 to 10 — Counting Song',
      subject: 'Math',
      icon:    '🔢',
      youtubeId: 'DR-cfDsHCGA',
      duration: '2:48',
      desc:    'Count with fun characters and build your number sense from 1 to 10.',
    },
    {
      id:      'v1-3',
      title:   'Shapes for Kids — Circle, Square, Triangle',
      subject: 'Math',
      icon:    '🔷',
      youtubeId: 'OEbRDtCAFdU',
      duration: '4:02',
      desc:    'Identify basic 2D shapes in everyday objects through catchy songs.',
    },
    {
      id:      'v1-4',
      title:   'Our Body Parts — Science for Kids',
      subject: 'Science',
      icon:    '🔬',
      youtubeId: 'G67sHMKbFAo',
      duration: '3:30',
      desc:    'Learn the names of body parts through fun rhymes and bright illustrations.',
    },
  ],
  2: [
    {
      id:      'v2-1',
      title:   'Short Vowel Sounds — A, E, I, O, U',
      subject: 'English',
      icon:    '🔤',
      youtubeId: 'Lr-GGpGFMDY',
      duration: '5:14',
      desc:    'Master all five short vowel sounds with word examples and practice.',
    },
    {
      id:      'v2-2',
      title:   'Addition for Beginners — Adding Numbers',
      subject: 'Math',
      icon:    '🔢',
      youtubeId: '8qdoCSi4a7Y',
      duration: '6:10',
      desc:    'Learn how to add numbers up to 20 using fun visual animations.',
    },
    {
      id:      'v2-3',
      title:   'Plants — How They Grow',
      subject: 'Science',
      icon:    '🌱',
      youtubeId: 'G67sHMKbFAo',
      duration: '4:45',
      desc:    'Discover how seeds grow into plants — roots, stems, leaves, and flowers.',
    },
    {
      id:      'v2-4',
      title:   'Sight Words — 100 Most Common Words',
      subject: 'Reading',
      icon:    '📖',
      youtubeId: 'puNo0sxC3VM',
      duration: '8:33',
      desc:    'Build reading fluency by learning the 100 most common English sight words.',
    },
  ],
  3: [
    {
      id:      'v3-1',
      title:   'Multiplication Tables 1–5 Song',
      subject: 'Math',
      icon:    '✖️',
      youtubeId: 'xhrDP4CiJRQ',
      duration: '7:20',
      desc:    'Learn multiplication tables 1 through 5 with a catchy rhythm.',
    },
    {
      id:      'v3-2',
      title:   'Reading Comprehension — Main Idea',
      subject: 'Reading',
      icon:    '📖',
      youtubeId: 'cPMElFdnZ5g',
      duration: '5:50',
      desc:    'Understand how to find the main idea of a paragraph step by step.',
    },
    {
      id:      'v3-3',
      title:   'The Water Cycle — Evaporation & Rain',
      subject: 'Science',
      icon:    '💧',
      youtubeId: 'ncORPosDrjI',
      duration: '4:22',
      desc:    'Follow a water drop through evaporation, condensation, and precipitation.',
    },
    {
      id:      'v3-4',
      title:   'Nouns, Verbs & Adjectives — Grammar',
      subject: 'English',
      icon:    '🔤',
      youtubeId: '7HuHBDOWcyc',
      duration: '6:15',
      desc:    'Identify parts of speech in sentences with colourful examples.',
    },
  ],
  4: [
    {
      id:      'v4-1',
      title:   'Fractions Made Easy — Halves & Quarters',
      subject: 'Math',
      icon:    '🍕',
      youtubeId: 'n0KPTx3zB0o',
      duration: '8:04',
      desc:    'Understand fractions visually using pizza slices, chocolate bars, and more.',
    },
    {
      id:      'v4-2',
      title:   'Solar System — Planets for Kids',
      subject: 'Science',
      icon:    '🪐',
      youtubeId: 'libKVRa01L8',
      duration: '7:55',
      desc:    'Travel through our solar system and learn facts about each planet.',
    },
    {
      id:      'v4-3',
      title:   'Story Writing Tips — Creative Writing',
      subject: 'English',
      icon:    '📜',
      youtubeId: 'cPMElFdnZ5g',
      duration: '6:40',
      desc:    'Learn the structure of a great story: beginning, middle, and end.',
    },
    {
      id:      'v4-4',
      title:   'India — States & Geography',
      subject: 'Social Studies',
      icon:    '🌍',
      youtubeId: 'tGiNwvFSDeI',
      duration: '9:12',
      desc:    'Explore the states, rivers, and geography of India through an animated tour.',
    },
  ],
};

const SUBJECT_STYLES = {
  'English':       { color: '#7c3aed', bg: '#ede9fe', border: '#c4b5fd' },
  'Math':          { color: '#0369a1', bg: '#e0f2fe', border: '#7dd3fc' },
  'Science':       { color: '#059669', bg: '#d1fae5', border: '#6ee7b7' },
  'Reading':       { color: '#dc2626', bg: '#fee2e2', border: '#fca5a5' },
  'Social Studies':{ color: '#d97706', bg: '#fef3c7', border: '#fcd34d' },
};

const CLASS_COLORS = {
  1: { pill: '#fbbf24', bg: '#fffbeb', text: '#92400e' },
  2: { pill: '#34d399', bg: '#ecfdf5', text: '#065f46' },
  3: { pill: '#60a5fa', bg: '#eff6ff', text: '#1e40af' },
  4: { pill: '#f472b6', bg: '#fdf2f8', text: '#9d174d' },
};

// ── Inline YouTube player (opens overlay) ─────────────────────────────────
function VideoCard({ video, classColor, isMyClass }) {
  const [playing, setPlaying] = useState(false);
  const ss = SUBJECT_STYLES[video.subject] || { color: '#555', bg: '#f5f5f5', border: '#ddd' };

  return (
    <>
      <div
        onClick={() => setPlaying(true)}
        style={{
          background: 'white',
          borderRadius: 18,
          overflow: 'hidden',
          boxShadow: isMyClass
            ? `0 6px 28px ${classColor.pill}44`
            : '0 4px 16px rgba(0,0,0,0.08)',
          border: isMyClass
            ? `2px solid ${classColor.pill}88`
            : '2px solid #f0f0f8',
          cursor: 'pointer',
          transition: 'all 0.22s ease',
          position: 'relative',
        }}
        onMouseOver={e => { e.currentTarget.style.transform = 'translateY(-5px)'; e.currentTarget.style.boxShadow = `0 14px 36px ${classColor.pill}55`; }}
        onMouseOut={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = isMyClass ? `0 6px 28px ${classColor.pill}44` : '0 4px 16px rgba(0,0,0,0.08)'; }}
      >
        {/* Thumbnail */}
        <div style={{ position: 'relative', paddingBottom: '56.25%', background: '#0a1628' }}>
          <img
            src={`https://img.youtube.com/vi/${video.youtubeId}/mqdefault.jpg`}
            alt={video.title}
            loading="lazy"
            style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', opacity: 0.9 }}
            onError={e => { e.target.style.display = 'none'; }}
          />
          {/* Play button overlay */}
          <div style={{
            position: 'absolute', inset: 0,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            background: 'rgba(0,0,0,0.18)',
          }}>
            <div style={{
              width: 52, height: 52, borderRadius: '50%',
              background: 'rgba(255,255,255,0.92)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              boxShadow: '0 4px 20px rgba(0,0,0,0.3)',
            }}>
              <span style={{ fontSize: 20, marginLeft: 4 }}>▶</span>
            </div>
          </div>
          {/* Duration badge */}
          <span style={{
            position: 'absolute', bottom: 8, right: 8,
            background: 'rgba(0,0,0,0.75)', color: 'white',
            fontSize: '0.72rem', fontWeight: 700, padding: '2px 8px', borderRadius: 6,
          }}>{video.duration}</span>
          {/* Subject badge on thumbnail */}
          <span style={{
            position: 'absolute', top: 8, left: 8,
            background: ss.bg, color: ss.color, border: `1px solid ${ss.border}`,
            fontSize: '0.72rem', fontWeight: 700, padding: '3px 10px', borderRadius: 20,
          }}>{video.icon} {video.subject}</span>
        </div>

        {/* Card body */}
        <div style={{ padding: '14px 16px 16px' }}>
          <h3 style={{
            margin: '0 0 6px', fontSize: '0.97rem', fontWeight: 800,
            color: '#111827', lineHeight: 1.3,
          }}>{video.title}</h3>
          <p style={{
            margin: '0 0 12px', fontSize: '0.8rem', color: '#6b7280', lineHeight: 1.5,
          }}>{video.desc}</p>
          <div style={{
            display: 'inline-flex', alignItems: 'center', gap: 6,
            background: classColor.bg, color: classColor.text,
            padding: '5px 14px', borderRadius: 20, fontSize: '0.8rem', fontWeight: 700,
          }}>
            ▶ Watch Now
          </div>
        </div>
      </div>

      {/* ── Lightbox player ── */}
      {playing && (
        <div
          onClick={() => setPlaying(false)}
          style={{
            position: 'fixed', inset: 0, zIndex: 9999,
            background: 'rgba(0,0,0,0.88)', backdropFilter: 'blur(8px)',
            display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
            padding: 20,
          }}>
          <div onClick={e => e.stopPropagation()} style={{ width: '100%', maxWidth: 860 }}>
            {/* Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <h3 style={{ color: 'white', margin: 0, fontSize: '1.05rem', fontWeight: 800 }}>{video.icon} {video.title}</h3>
              <button onClick={() => setPlaying(false)}
                style={{ background: 'rgba(255,255,255,0.15)', border: 'none', color: 'white', width: 36, height: 36, borderRadius: '50%', cursor: 'pointer', fontSize: '1rem', fontWeight: 700 }}>
                ✕
              </button>
            </div>
            {/* Responsive iframe */}
            <div style={{ position: 'relative', paddingBottom: '56.25%', borderRadius: 14, overflow: 'hidden', background: '#000' }}>
              <iframe
                src={`https://www.youtube.com/embed/${video.youtubeId}?autoplay=1&rel=0&modestbranding=1&color=white`}
                title={video.title}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', border: 'none' }}
              />
            </div>
            <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.78rem', marginTop: 10, textAlign: 'center' }}>
              Click outside or ✕ to close
            </p>
          </div>
        </div>
      )}
    </>
  );
}

// ── Main VideoLibrary ──────────────────────────────────────────────────────
export default function VideoLessons() {
  const { user }          = useAuth();
  const [activeClass, setActiveClass] = useState(user?.class || 1);
  const [filterSubject, setFilterSubject] = useState('All');

  const myClass      = user?.class || 1;
  const classColor   = CLASS_COLORS[activeClass] || CLASS_COLORS[1];
  const videos       = VIDEO_LIBRARY[activeClass] || [];
  const subjects     = ['All', ...new Set(videos.map(v => v.subject))];
  const filtered     = filterSubject === 'All' ? videos : videos.filter(v => v.subject === filterSubject);

  return (
    <div style={{ maxWidth: 1000, margin: '0 auto', padding: '0 4px' }}>
      {/* ── Header ── */}
      <div style={{
        background: 'linear-gradient(135deg, #FFE66D 0%, #4ECDC4 100%)',
        borderRadius: 24, padding: '28px 32px', marginBottom: 28,
        boxShadow: '0 8px 32px rgba(78,205,196,0.25)',
        border: '3px solid rgba(255,255,255,0.4)',
      }}>
        <h1 style={{ margin: '0 0 6px', fontSize: '1.8rem', fontWeight: 900, color: '#1a1a2e', display: 'flex', alignItems: 'center', gap: 12 }}>
          <span style={{ fontSize: 36 }}>📽️</span> Recorded Lectures
        </h1>
        <p style={{ margin: 0, fontSize: '1rem', color: '#2d3748', fontWeight: 500 }}>
          {myClass ? `Your class (Class ${myClass}) videos are highlighted below!` : 'Watch educational videos at your own pace — anytime, anywhere.'}
        </p>
      </div>

      {/* ── Class tabs ── */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 20, flexWrap: 'wrap' }}>
        {[1, 2, 3, 4].map(cls => {
          const cc = CLASS_COLORS[cls];
          const isMe = cls === myClass;
          const isActive = cls === activeClass;
          return (
            <button key={cls} onClick={() => { setActiveClass(cls); setFilterSubject('All'); }}
              style={{
                padding: '10px 22px', borderRadius: 50,
                border: isActive ? `3px solid ${cc.pill}` : '3px solid transparent',
                background: isActive ? cc.bg : 'white',
                color: isActive ? cc.text : '#6b7280',
                fontWeight: 800, fontSize: '0.92rem', cursor: 'pointer',
                boxShadow: isActive ? `0 4px 16px ${cc.pill}44` : '0 2px 8px rgba(0,0,0,0.06)',
                display: 'flex', alignItems: 'center', gap: 7,
                transition: 'all 0.2s',
              }}>
              Class {cls}
              {isMe && <span style={{ fontSize: '0.7rem', background: cc.pill, color: 'white', padding: '2px 8px', borderRadius: 20, fontWeight: 700 }}>Mine</span>}
            </button>
          );
        })}
      </div>

      {/* ── Subject filter pills ── */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 24, flexWrap: 'wrap' }}>
        {subjects.map(s => {
          const ss = SUBJECT_STYLES[s] || { color: '#374151', bg: '#f3f4f6', border: '#e5e7eb' };
          return (
            <button key={s} onClick={() => setFilterSubject(s)}
              style={{
                padding: '6px 16px', borderRadius: 20, cursor: 'pointer',
                border: `1.5px solid ${filterSubject === s ? ss.color : ss.border}`,
                background: filterSubject === s ? ss.bg : 'white',
                color: filterSubject === s ? ss.color : '#6b7280',
                fontWeight: filterSubject === s ? 700 : 500,
                fontSize: '0.83rem', transition: 'all 0.18s',
              }}>
              {s}
            </button>
          );
        })}
      </div>

      {/* ── Count ── */}
      <p style={{ margin: '0 0 16px', fontSize: '0.85rem', color: '#6b7280' }}>
        Showing <strong>{filtered.length}</strong> video{filtered.length !== 1 ? 's' : ''} for Class {activeClass}
        {filterSubject !== 'All' ? ` · ${filterSubject}` : ''}
      </p>

      {/* ── Video grid ── */}
      {filtered.length > 0 ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 20, marginBottom: 40 }}>
          {filtered.map(video => (
            <VideoCard key={video.id} video={video} classColor={classColor} isMyClass={activeClass === myClass} />
          ))}
        </div>
      ) : (
        <div style={{ textAlign: 'center', padding: '60px 20px', background: 'white', borderRadius: 20, boxShadow: '0 4px 16px rgba(0,0,0,0.06)' }}>
          <span style={{ fontSize: 52, display: 'block', marginBottom: 12 }}>📭</span>
          <p style={{ fontSize: '1rem', color: '#6b7280', margin: 0 }}>No videos for this filter yet.</p>
          <p style={{ fontSize: '0.83rem', color: '#9ca3af', marginTop: 6 }}>Try a different subject or class!</p>
        </div>
      )}
    </div>
  );
}
