import { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../../context/AuthContext.jsx';
import { useTelemetry } from '../../../hooks/useTelemetry.js';

// ── Game level data — target vs dyslexia-confusable distractors ────────────
const LEVELS = [
  { target: 'B', distractors: ['D', 'P', 'Q', 'R'], instruction: 'Find all the letter B!',   color: '#3b82f6' },
  { target: 'D', distractors: ['B', 'P', 'Q', 'G'], instruction: 'Find all the letter D!',   color: '#8b5cf6' },
  { target: 'P', distractors: ['B', 'D', 'Q', 'F'], instruction: 'Find all the letter P!',   color: '#ec4899' },
  { target: 'S', distractors: ['C', 'Z', 'G', 'O'], instruction: 'Find all the letter S!',   color: '#10b981' },
  { target: 'M', distractors: ['N', 'W', 'U', 'H'], instruction: 'Find all the letter M!',   color: '#f59e0b' },
  { target: 'R', distractors: ['N', 'K', 'P', 'F'], instruction: 'Find all the letter R!',   color: '#ef4444' },
];

const NUM_BUBBLES    = 7;
const NUM_TARGETS    = 3;   // how many bubbles hold the target letter

// ── Web Audio API sound generator (no audio files needed) ─────────────────
function useAudio() {
  const ctxRef = useRef(null);

  const getCtx = () => {
    if (!ctxRef.current) {
      ctxRef.current = new (window.AudioContext || window.webkitAudioContext)();
    }
    // Resume if suspended (browser autoplay policy)
    if (ctxRef.current.state === 'suspended') ctxRef.current.resume();
    return ctxRef.current;
  };

  // Satisfying, gentle pop — no harsh buzzer
  const playPop = useCallback(() => {
    try {
      const ctx  = getCtx();
      const osc  = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.type = 'sine';
      osc.frequency.setValueAtTime(900, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(200, ctx.currentTime + 0.18);
      gain.gain.setValueAtTime(0.28, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.18);
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 0.2);
    } catch (_) {}
  }, []);

  // Soft underwater bloop — gentle, not punishing
  const playBloop = useCallback(() => {
    try {
      const ctx  = getCtx();
      const osc  = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.frequency.setValueAtTime(220, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(110, ctx.currentTime + 0.35);
      gain.gain.setValueAtTime(0.12, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.35);
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 0.38);
    } catch (_) {}
  }, []);

  // Cheerful win jingle
  const playWin = useCallback(() => {
    try {
      const ctx = getCtx();
      const notes = [523, 659, 784, 1047]; // C5 E5 G5 C6
      notes.forEach((freq, i) => {
        const osc  = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.type = 'sine';
        const t = ctx.currentTime + i * 0.12;
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(0.22, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
        osc.start(t);
        osc.stop(t + 0.2);
      });
    } catch (_) {}
  }, []);

  // Text-to-speech instruction (slower speed for processing ease)
  const speak = useCallback((text) => {
    try {
      window.speechSynthesis.cancel();
      const utt  = new SpeechSynthesisUtterance(text);
      utt.rate   = 0.82;
      utt.pitch  = 1.05;
      utt.volume = 0.9;
      window.speechSynthesis.speak(utt);
    } catch (_) {}
  }, []);

  return { playPop, playBloop, playWin, speak };
}

// ── Generate bubbles for a round ──────────────────────────────────────────
function generateBubbles(level) {
  const { target, distractors } = LEVELS[level];
  const letters = [
    ...Array(NUM_TARGETS).fill(target),
    ...distractors.sort(() => Math.random() - 0.5).slice(0, NUM_BUBBLES - NUM_TARGETS),
  ].sort(() => Math.random() - 0.5);

  return letters.map((letter, i) => ({
    id:       `bubble-${i}-${Date.now()}`,
    letter,
    isTarget: letter === target,
    // Spread bubbles horizontally, avoiding edges
    x:        12 + Math.random() * 76,            // 12–88% from left
    size:     62 + Math.random() * 30,            // 62–92px — large for accessibility
    speed:    10 + Math.random() * 8,             // 10–18s per upward trip — SLOW
    delay:    Math.random() * 5,                  // stagger start
    drift:    (Math.random() - 0.5) * 40,         // horizontal drift amplitude
    driftDur: 4 + Math.random() * 3,              // drift period
    errFlash: false,
  }));
}


// ── Underwater seaweed SVG — gently swaying decoration ───────────────────
function Seaweed({ x, height, hue }) {
  return (
    <motion.div
      style={{ position: 'absolute', bottom: 0, left: `${x}%`, transformOrigin: 'bottom center' }}
      animate={{ rotate: [-6, 6, -6] }}
      transition={{ duration: 3 + Math.random() * 2, repeat: Infinity, ease: 'easeInOut' }}>
      <svg width="24" height={height} viewBox={`0 0 24 ${height}`}>
        <path d={`M12,${height} C6,${height*0.7} 18,${height*0.5} 12,${height*0.3} C6,${height*0.1} 18,0 12,0`}
          stroke={`hsl(${hue},60%,40%)`} strokeWidth="4" fill="none" strokeLinecap="round" />
      </svg>
    </motion.div>
  );
}

// ── Single Bubble component ───────────────────────────────────────────────
function Bubble({ bubble, onPop, disabled }) {
  const [clicked, setClicked] = useState(false);
  const [flashErr, setFlashErr] = useState(false);

  const handleClick = () => {
    if (disabled || clicked) return;
    if (bubble.isTarget) {
      setClicked(true);
      onPop(bubble.id, true);
    } else {
      setFlashErr(true);
      onPop(bubble.id, false);
      setTimeout(() => setFlashErr(false), 600);
    }
  };

  const bubbleGradient = flashErr
    ? 'radial-gradient(circle at 35% 30%, rgba(255,120,120,0.95), rgba(200,50,50,0.85))'
    : `radial-gradient(circle at 35% 30%, rgba(200,240,255,0.95), rgba(80,160,220,0.80))`;

  return (
    <AnimatePresence>
      {!clicked && (
        <motion.div
          key={bubble.id}
          style={{
            position: 'absolute',
            left:     `${bubble.x}%`,
            bottom:   '-120px',
            width:    bubble.size,
            height:   bubble.size,
            cursor:   'pointer',
            userSelect: 'none',
            zIndex: 10,
          }}
          initial={{ y: 0, opacity: 0.7 }}
          animate={{
            y:       [0, -(window.innerHeight + 160)],
            x:       [0, bubble.drift, -bubble.drift * 0.5, bubble.drift * 0.3, 0],
            opacity: [0.75, 0.9, 0.9, 0.85, 0.75],
          }}
          transition={{
            y: {
              duration: bubble.speed,
              delay:    bubble.delay,
              repeat:   Infinity,
              ease:     'linear',
            },
            x: {
              duration: bubble.driftDur,
              delay:    bubble.delay,
              repeat:   Infinity,
              ease:     'easeInOut',
            },
            opacity: {
              duration: bubble.speed,
              delay:    bubble.delay,
              repeat:   Infinity,
            },
          }}
          exit={{
            scale:   [1, 1.6, 0],
            opacity: [1, 0.8, 0],
            transition: { duration: 0.35, ease: 'easeOut' },
          }}
          whileHover={{ scale: 1.1, transition: { duration: 0.15 } }}
          whileTap={{  scale: 0.9 }}
          onClick={handleClick}>

          {/* Bubble shell */}
          <div style={{
            width: '100%', height: '100%',
            borderRadius: '50%',
            background: bubbleGradient,
            border: `2px solid rgba(255,255,255,${flashErr ? 0.4 : 0.7})`,
            boxShadow: flashErr
              ? '0 0 18px rgba(255,80,80,0.6), inset 0 2px 8px rgba(255,255,255,0.3)'
              : '0 4px 20px rgba(30,100,180,0.3), inset 0 2px 8px rgba(255,255,255,0.5)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            position: 'relative',
            transition: 'background 0.2s',
          }}>
            {/* Glossy highlight */}
            <div style={{
              position: 'absolute', top: '14%', left: '20%',
              width: '28%', height: '18%',
              borderRadius: '50%',
              background: 'rgba(255,255,255,0.65)',
              filter: 'blur(2px)',
            }} />

            {/* Letter — large, high contrast, dyslexia-friendly */}
            <span style={{
              fontFamily: '"OpenDyslexic", "Comic Sans MS", "Arial Rounded MT Bold", sans-serif',
              fontSize:   bubble.size * 0.42,
              fontWeight: 900,
              color:      flashErr ? '#fff' : '#0d2d5e',
              textShadow: '0 1px 3px rgba(255,255,255,0.8)',
              lineHeight: 1,
              letterSpacing: '-0.02em',
            }}>
              {bubble.letter}
            </span>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

// ── Main BubbleGame ───────────────────────────────────────────────────────
export default function BubbleGame() {
  const { user }    = useNavigate ? { user: null } : {};
  const navigate    = useNavigate();
  const { user: authUser } = useAuth();
  const { playPop, playBloop, playWin, speak } = useAudio();
  const { sendTelemetry } = useTelemetry();

  const [level,     setLevel]     = useState(0);
  const [bubbles,   setBubbles]   = useState([]);
  const [popped,    setPopped]    = useState(new Set());
  const [errors,    setErrors]    = useState(0);
  const [score,     setScore]     = useState(0);
  const [roundWon,  setRoundWon]  = useState(false);
  const [gameOver,  setGameOver]  = useState(false);
  const [paused,    setPaused]    = useState(false);
  const [showHelp,  setShowHelp]  = useState(false);
  const startTimeRef = useRef(Date.now());

  const currentLevel = LEVELS[level];

  // ── Init / advance level ──────────────────────────────────────────────
  useEffect(() => {
    const newBubbles = generateBubbles(level);
    setBubbles(newBubbles);
    setPopped(new Set());
    setRoundWon(false);
    startTimeRef.current = Date.now();

    // Speak instruction slightly after mount so TTS engine is ready
    const timer = setTimeout(() => speak(currentLevel.instruction), 600);
    return () => clearTimeout(timer);
  }, [level]);

  // ── Handle bubble click ───────────────────────────────────────────────
  const handlePop = useCallback((id, isCorrect) => {
    if (roundWon || paused) return;

    if (isCorrect) {
      playPop();
      setPopped(prev => {
        const next = new Set(prev);
        next.add(id);
        return next;
      });
      setScore(s => s + 10);
    } else {
      playBloop();
      setErrors(e => e + 1);
    }
  }, [roundWon, paused, playPop, playBloop]);

  // ── Check win condition ───────────────────────────────────────────────
  useEffect(() => {
    if (bubbles.length === 0) return;
    const targetBubbles = bubbles.filter(b => b.isTarget);
    const allPopped = targetBubbles.every(b => popped.has(b.id));
    if (allPopped && !roundWon) {
      setRoundWon(true);
      playWin();

      const timeSpent = Math.round((Date.now() - startTimeRef.current) / 1000);
      sendTelemetry({
        studentId: authUser?.uid || authUser?.id || 'guest',
        gameModule: 'BubblePop',
        errorPattern: errors > 0 ? [`${errors} incorrect tap${errors > 1 ? 's' : ''}`, `Level: ${LEVELS[level].target}`] : [],
        timeToCompletion: timeSpent
      });
    }
  }, [popped, bubbles, roundWon, sendTelemetry, authUser, errors, level]);

  const advanceLevel = () => {
    if (level < LEVELS.length - 1) {
      setLevel(l => l + 1);
      setErrors(0);
    } else {
      setGameOver(true);
    }
  };

  const restart = () => {
    setLevel(0);
    setErrors(0);
    setScore(0);
    setRoundWon(false);
    setGameOver(false);
  };

  const targetLeft = bubbles.filter(b => b.isTarget && !popped.has(b.id)).length;
  const totalTargets = NUM_TARGETS;

  // ── Background coral decorations ────────────────────────────────────
  const seaweeds = [
    { x: 5,  height: 90,  hue: 140 },
    { x: 12, height: 60,  hue: 150 },
    { x: 22, height: 110, hue: 135 },
    { x: 72, height: 80,  hue: 145 },
    { x: 83, height: 100, hue: 138 },
    { x: 92, height: 65,  hue: 152 },
  ];

  return (
    <div style={{
      position: 'relative',
      width: '100%',
      minHeight: '100vh',
      overflow: 'hidden',
      background: 'linear-gradient(180deg, #0a1628 0%, #0d2d5e 30%, #0e4a7a 65%, #1a6b8a 100%)',
      fontFamily: '"OpenDyslexic", "Comic Sans MS", Arial, sans-serif',
    }}>

      {/* ── Ambient background particles ── */}
      {Array.from({ length: 12 }, (_, i) => (
        <motion.div key={i} style={{
          position: 'absolute',
          left: `${8 + i * 8}%`,
          bottom: `${Math.random() * 100}%`,
          width: 6 + (i % 4) * 3,
          height: 6 + (i % 4) * 3,
          borderRadius: '50%',
          background: 'rgba(150,220,255,0.15)',
          border: '1px solid rgba(150,220,255,0.25)',
        }}
          animate={{ y: [0, -(600 + i * 60)], opacity: [0.1, 0.3, 0.1] }}
          transition={{ duration: 14 + i * 1.5, repeat: Infinity, delay: i * 1.2, ease: 'linear' }} />
      ))}

      {/* ── Sandy ocean floor ── */}
      <div style={{
        position: 'absolute', bottom: 0, left: 0, right: 0, height: 80,
        background: 'linear-gradient(180deg, transparent, #1a4a3a 60%, #0d3020)',
        zIndex: 5,
      }}>
        {/* Coral bumps */}
        {[8, 25, 45, 60, 78, 90].map((x, i) => (
          <div key={i} style={{
            position: 'absolute', bottom: 12, left: `${x}%`,
            width: 18 + i * 4, height: 18 + i * 3,
            borderRadius: '50% 50% 40% 40%',
            background: `hsl(${340 + i * 12}, 60%, 45%)`,
            opacity: 0.75,
          }} />
        ))}
      </div>

      {/* ── Seaweed ── */}
      {seaweeds.map((s, i) => <Seaweed key={i} {...s} />)}

      {/* ── HUD ── */}
      <div style={{
        position: 'absolute', top: 0, left: 0, right: 0,
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        padding: '14px 20px', zIndex: 20,
        background: 'linear-gradient(180deg, rgba(10,22,40,0.85) 0%, transparent 100%)',
      }}>
        {/* Left: Back + Pause */}
        <div style={{ display: 'flex', gap: 10 }}>
          <button onClick={() => navigate('/student/games')} style={hexBtn('#334155')}>←</button>
          <button onClick={() => setPaused(p => !p)}          style={hexBtn('#334155')}>{paused ? '▶' : '⏸'}</button>
        </div>

        {/* Centre: Level info */}
        <div style={{ textAlign: 'center' }}>
          <p style={{ margin: 0, fontSize: '0.75rem', color: 'rgba(150,200,255,0.7)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em' }}>
            Level {level + 1} / {LEVELS.length}
          </p>
          <p style={{ margin: 0, fontSize: '1rem', fontWeight: 800, color: '#e0f0ff' }}>
            🎯 Target: <span style={{ color: currentLevel.color, fontSize: '1.2rem' }}>{currentLevel.target}</span>
          </p>
        </div>

        {/* Right: Score + Help */}
        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          <div style={{ textAlign: 'center' }}>
            <p style={{ margin: 0, fontSize: '0.7rem', color: 'rgba(150,200,255,0.7)' }}>SCORE</p>
            <p style={{ margin: 0, fontSize: '1.1rem', fontWeight: 800, color: '#fbbf24' }}>⭐ {score}</p>
          </div>
          <button onClick={() => setShowHelp(h => !h)} style={hexBtn('#0e4a7a')}>?</button>
        </div>
      </div>

      {/* ── Instruction banner ── */}
      <div style={{
        position: 'absolute', top: 70, left: '50%', transform: 'translateX(-50%)',
        background: 'rgba(10,22,40,0.75)', backdropFilter: 'blur(8px)',
        borderRadius: 50, padding: '10px 28px', zIndex: 20,
        border: `2px solid ${currentLevel.color}55`,
        display: 'flex', alignItems: 'center', gap: 12,
      }}>
        <button onClick={() => speak(currentLevel.instruction)}
          style={{ border: 'none', background: 'transparent', fontSize: 22, cursor: 'pointer', lineHeight: 1 }}
          title="Hear instruction again">🔊</button>
        <span style={{ fontSize: '1.05rem', fontWeight: 700, color: '#e0f0ff', whiteSpace: 'nowrap' }}>
          {currentLevel.instruction}
        </span>
      </div>

      {/* ── Progress bar ── */}
      <div style={{
        position: 'absolute', bottom: 90, left: '50%', transform: 'translateX(-50%)',
        width: 200, zIndex: 20,
      }}>
        <p style={{ margin: '0 0 6px', textAlign: 'center', fontSize: '0.78rem', color: 'rgba(180,220,255,0.8)', fontWeight: 600 }}>
          {totalTargets - targetLeft}/{totalTargets} bubbles popped
        </p>
        <div style={{ height: 8, background: 'rgba(255,255,255,0.15)', borderRadius: 10 }}>
          <motion.div style={{ height: '100%', borderRadius: 10, background: currentLevel.color }}
            animate={{ width: `${((totalTargets - targetLeft) / totalTargets) * 100}%` }}
            transition={{ type: 'spring', stiffness: 120 }} />
        </div>
        {errors > 0 && (
          <p style={{ margin: '6px 0 0', textAlign: 'center', fontSize: '0.75rem', color: 'rgba(255,180,180,0.8)' }}>
            ❌ {errors} miss{errors > 1 ? 'es' : ''}
          </p>
        )}
      </div>

      {/* ── Floating Bubbles ── */}
      {!paused && bubbles.map(bubble => (
        <Bubble
          key={bubble.id}
          bubble={bubble}
          onPop={handlePop}
          disabled={roundWon || paused}
        />
      ))}

      {/* ── Round Won overlay ── */}
      <AnimatePresence>
        {roundWon && !gameOver && (
          <motion.div
            initial={{ opacity: 0, scale: 0.7 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            style={overlayStyle}>
            <motion.div
              animate={{ y: [0, -12, 0] }}
              transition={{ duration: 1.8, repeat: Infinity }}
              style={{ fontSize: 80, marginBottom: 8 }}>🎉</motion.div>
            <h2 style={{ color: '#fff', fontSize: '2rem', fontWeight: 900, margin: '0 0 6px', textShadow: '0 2px 12px rgba(0,0,0,0.5)' }}>
              Amazing!
            </h2>
            <p style={{ color: 'rgba(200,230,255,0.9)', fontSize: '1.05rem', margin: '0 0 10px' }}>
              You found all the <span style={{ color: currentLevel.color, fontWeight: 800, fontSize: '1.3rem' }}>{currentLevel.target}</span> bubbles!
            </p>
            <p style={{ color: 'rgba(200,230,255,0.6)', fontSize: '0.88rem', margin: '0 0 24px' }}>
              Errors: {errors} · +{Math.max(0,100-errors*10)} bonus pts
            </p>
            <button onClick={advanceLevel} style={bigBtn(currentLevel.color)}>
              Next Level →
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Game Over overlay ── */}
      <AnimatePresence>
        {gameOver && (
          <motion.div
            initial={{ opacity: 0, scale: 0.7 }}
            animate={{ opacity: 1, scale: 1 }}
            style={overlayStyle}>
            <div style={{ fontSize: 80, marginBottom: 8 }}>🏆</div>
            <h2 style={{ color: '#fff', fontSize: '2rem', fontWeight: 900, margin: '0 0 6px' }}>
              You're a Phonics Star!
            </h2>
            <p style={{ color: 'rgba(200,230,255,0.85)', fontSize: '1.05rem', margin: '0 0 24px' }}>
              Total Score: <span style={{ color: '#fbbf24', fontWeight: 900, fontSize: '1.4rem' }}>⭐ {score}</span>
            </p>
            <div style={{ display: 'flex', gap: 12 }}>
              <button onClick={restart} style={bigBtn('#4f46e5')}>🔁 Play Again</button>
              <button onClick={() => navigate('/student/games')} style={bigBtn('#334155')}>← Games</button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Paused overlay ── */}
      <AnimatePresence>
        {paused && !roundWon && !gameOver && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            style={{ ...overlayStyle, background: 'rgba(10,22,40,0.88)' }}>
            <div style={{ fontSize: 64, marginBottom: 16 }}>⏸</div>
            <h2 style={{ color: '#fff', margin: '0 0 24px', fontSize: '1.6rem', fontWeight: 800 }}>Game Paused</h2>
            <button onClick={() => setPaused(false)} style={bigBtn(currentLevel.color)}>▶ Continue</button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Help modal ── */}
      <AnimatePresence>
        {showHelp && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={() => setShowHelp(false)}
            style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', zIndex: 50, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
            <motion.div
              initial={{ scale: 0.8 }} animate={{ scale: 1 }}
              onClick={e => e.stopPropagation()}
              style={{ background: '#0d2d5e', border: '2px solid rgba(100,180,255,0.3)', borderRadius: 20, padding: '28px 32px', maxWidth: 360, color: '#e0f0ff' }}>
              <h3 style={{ margin: '0 0 16px', fontSize: '1.2rem', fontWeight: 800 }}>🫧 How to Play</h3>
              <ol style={{ margin: 0, paddingLeft: 20, lineHeight: 2, fontSize: '0.95rem' }}>
                <li>Listen to the instruction 🔊</li>
                <li>Find bubbles with the <strong>target letter</strong></li>
                <li><strong>Tap</strong> the correct bubbles to pop them!</li>
                <li>Pop all target bubbles to win the round 🎉</li>
              </ol>
              <p style={{ margin: '16px 0 0', fontSize: '0.83rem', color: 'rgba(150,200,255,0.6)' }}>
                Tip: Click 🔊 to hear the instruction again anytime!
              </p>
              <button onClick={() => setShowHelp(false)}
                style={{ ...bigBtn('#4f46e5'), marginTop: 20, width: '100%' }}>
                Got it! ✓
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ── Style helpers ─────────────────────────────────────────────────────────
const hexBtn = (bg) => ({
  width: 40, height: 40, borderRadius: '50%',
  background: bg, border: '2px solid rgba(255,255,255,0.15)',
  color: '#e0f0ff', fontSize: '1rem', fontWeight: 700,
  cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
  lineHeight: 1, flexShrink: 0,
});

const bigBtn = (bg) => ({
  padding: '13px 30px', borderRadius: 50,
  background: bg, border: 'none', color: '#fff',
  fontWeight: 800, fontSize: '1.05rem', cursor: 'pointer',
  boxShadow: `0 4px 20px ${bg}55`,
  fontFamily: 'inherit',
});

const overlayStyle = {
  position: 'fixed', inset: 0,
  background: 'rgba(5,15,35,0.88)',
  display: 'flex', flexDirection: 'column',
  alignItems: 'center', justifyContent: 'center',
  zIndex: 40, backdropFilter: 'blur(10px)',
  textAlign: 'center', padding: 24,
};
