import React, { useState, useEffect, useRef, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';

// ─── Audio Placeholders ───────────────────────────────────────────────────────
const SOUNDS = {
  intro:   new Audio('/sounds/wf_intro.mp3'),
  success: new Audio('/sounds/wf_success.mp3'),
  bloop:   new Audio('/sounds/wf_bloop.mp3'),
};
const playAudio = (key) => {
  try { SOUNDS[key].currentTime = 0; SOUNDS[key].play(); } catch (_) {}
};

// ─── Level Data (scalable JSON) ───────────────────────────────────────────────
const levelData = [
  { targetSound: 'j', targetWord: 'jog',  distractors: ['hum', 'hut', 'fin', 'webcam', 'buck', 'ram', 'locks'], audioFile: '/sounds/j_sound.mp3' },
  { targetSound: 'z', targetWord: 'hubs', distractors: ['vat', 'lit', 'rip', 'buck', 'fin', 'hut'],              audioFile: '/sounds/z_sound.mp3' },
  { targetSound: 't', targetWord: 'tugs', distractors: ['Jack', 'pups', 'webcam', 'ram', 'hum', 'locks'],        audioFile: '/sounds/t_sound.mp3' },
  { targetSound: 'b', targetWord: 'bins', distractors: ['rip', 'vat', 'hut', 'fin', 'buck'],                     audioFile: '/sounds/b_sound.mp3' },
  { targetSound: 'f', targetWord: 'fin',  distractors: ['hum', 'locks', 'pups', 'ram', 'lit'],                   audioFile: '/sounds/f_sound.mp3' },
];

// ─── Hexagon HUD Button ────────────────────────────────────────────────────────
function HexBtn({ children, onClick }) {
  return (
    <button onClick={onClick}
      className="relative flex items-center justify-center w-11 h-11 cursor-pointer select-none"
      style={{ filter: 'drop-shadow(0 3px 5px rgba(0,0,0,0.6))' }}>
      <svg viewBox="0 0 52 60" className="absolute inset-0 w-full h-full" fill="none">
        <polygon points="26,2 50,15 50,45 26,58 2,45 2,15"
          fill="#1e2a4a" stroke="#3b6fd4" strokeWidth="2.5" />
      </svg>
      <span className="relative z-10 text-cyan-300 font-bold text-sm leading-none">{children}</span>
    </button>
  );
}

// ─── Pear-shaped Fruit (SVG) ──────────────────────────────────────────────────
function PearFruit({ word }) {
  return (
    <div className="relative flex items-center justify-center" style={{ width: 100, height: 110 }}>
      <svg viewBox="0 0 100 110" className="absolute inset-0 w-full h-full" fill="none">
        {/* Pear body */}
        <ellipse cx="50" cy="72" rx="36" ry="34" fill="#4a5c20" />
        <ellipse cx="50" cy="72" rx="36" ry="34" fill="url(#pearGrad)" />
        {/* Pear top narrower section */}
        <ellipse cx="50" cy="42" rx="18" ry="22" fill="#4a5c20" />
        <ellipse cx="50" cy="42" rx="18" ry="22" fill="url(#pearTopGrad)" />
        {/* Stem */}
        <path d="M50 20 Q54 10 58 6" stroke="#5c3a10" strokeWidth="3" strokeLinecap="round" fill="none" />
        {/* Leaf */}
        <ellipse cx="60" cy="8" rx="9" ry="5" fill="#3a7c20" transform="rotate(-30 60 8)" />
        <path d="M55 11 Q60 8 65 5" stroke="#2a5c10" strokeWidth="1.5" fill="none" />
        {/* Highlight sheen */}
        <ellipse cx="38" cy="58" rx="8" ry="12" fill="rgba(255,255,255,0.12)" transform="rotate(-15 38 58)" />
        <defs>
          <radialGradient id="pearGrad" cx="35%" cy="35%" r="70%">
            <stop offset="0%" stopColor="#6b7c28" />
            <stop offset="100%" stopColor="#3a4a14" />
          </radialGradient>
          <radialGradient id="pearTopGrad" cx="35%" cy="35%" r="70%">
            <stop offset="0%" stopColor="#5a6c22" />
            <stop offset="100%" stopColor="#3a4a14" />
          </radialGradient>
        </defs>
      </svg>
      {/* Word label */}
      <span className="relative z-10 mt-6 text-white font-bold text-sm text-center leading-tight px-1 drop-shadow-md"
        style={{ fontFamily: "'OpenDyslexic', 'Comic Sans MS', sans-serif", textShadow: '0 1px 4px rgba(0,0,0,0.8)' }}>
        {word}
      </span>
    </div>
  );
}

// ─── Predefined scattered positions within canopy bounds ─────────────────────
const CANOPY_POSITIONS = [
  { left: '8%',  top: '6%'  },
  { left: '28%', top: '2%'  },
  { left: '52%', top: '8%'  },
  { left: '70%', top: '14%' },
  { left: '15%', top: '30%' },
  { left: '40%', top: '35%' },
  { left: '62%', top: '38%' },
  { left: '5%',  top: '55%' },
  { left: '30%', top: '60%' },
];

function randomizePositions(count) {
  const shuffled = [...CANOPY_POSITIONS].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, count).map(pos => ({
    left: `calc(${pos.left} + ${(Math.random() - 0.5) * 30}px)`,
    top:  `calc(${pos.top} + ${(Math.random() - 0.5) * 20}px)`,
  }));
}

// ─── Main Component ───────────────────────────────────────────────────────────
export default function WordFruits() {
  const navigate = useNavigate();
  const [roundIdx, setRoundIdx]   = useState(0);
  const [score, setScore]         = useState(10014);
  const [progress, setProgress]   = useState(0);
  const [fruits, setFruits]       = useState([]);
  const [phase, setPhase]         = useState('INTRO'); // INTRO | CHALLENGE | SUCCESS | COMPLETE

  // ── INTRO phase ──
  useEffect(() => {
    if (phase !== 'INTRO') return;
    playAudio('intro');
    const t = setTimeout(() => setPhase('CHALLENGE'), 3500);
    return () => clearTimeout(t);
  }, [phase]);

  // ── CHALLENGE phase: build fruits with positions ──
  useEffect(() => {
    if (phase !== 'CHALLENGE' || roundIdx >= levelData.length) return;
    const round = levelData[roundIdx];

    // Play phoneme audio
    try { new Audio(round.audioFile).play(); } catch (_) {}

    const allWords = [round.targetWord, ...round.distractors].sort(() => Math.random() - 0.5);
    const positions = randomizePositions(allWords.length);

    setFruits(allWords.map((word, i) => ({
      id: `${word}_${roundIdx}_${i}`,
      word,
      isTarget: word === round.targetWord,
      pos: positions[i] || { left: `${10 + i * 12}%`, top: `${10 + i * 8}%` },
    })));
  }, [phase, roundIdx]);

  const handleFruitClick = (fruit) => {
    if (phase !== 'CHALLENGE') return;

    if (fruit.isTarget) {
      playAudio('success');
      setScore(s => s + 10);
      setProgress(((roundIdx + 1) / levelData.length) * 100);
      setPhase('SUCCESS');
      setFruits([fruit]); // keep only winner

      setTimeout(() => {
        if (roundIdx + 1 < levelData.length) {
          setRoundIdx(i => i + 1);
          setPhase('CHALLENGE');
        } else {
          setPhase('COMPLETE');
          setFruits([]);
        }
      }, 1800);
    } else {
      playAudio('bloop');
      setFruits(prev => prev.filter(f => f.id !== fruit.id));
    }
  };

  const replayPhoneme = () => {
    if (roundIdx < levelData.length) {
      try { new Audio(levelData[roundIdx].audioFile).play(); } catch (_) {}
    }
  };

  return (
    <div className="relative w-full h-screen overflow-hidden select-none"
      style={{ background: 'linear-gradient(180deg, #d8eef8 0%, #c5e3f5 40%, #e8f4f0 100%)' }}>

      {/* ── Greenhouse arched window backgrounds ────────────────────────────── */}
      {/* Right side large circular window */}
      <div className="absolute right-[-40px] top-[10%] w-72 h-72 rounded-full border-[16px] border-[#b8d8ee] opacity-80"
        style={{ background: 'rgba(200,230,245,0.4)' }} />
      {/* Right side smaller window */}
      <div className="absolute right-[60px] top-[50%] w-44 h-44 rounded-full border-[12px] border-[#b8d8ee] opacity-60"
        style={{ background: 'rgba(200,230,245,0.3)' }} />
      {/* Left side arch */}
      <div className="absolute left-[-20px] top-[20%] w-56 h-72 rounded-t-full border-[12px] border-l-0 border-[#b8d8ee] opacity-50"
        style={{ background: 'rgba(200,230,245,0.2)' }} />

      {/* Background frame pillars */}
      <div className="absolute bottom-0 left-[18%] w-6 h-[90%] opacity-30" style={{ background: 'linear-gradient(180deg, #a0c0d0, #7090a0)' }} />
      <div className="absolute bottom-0 right-[24%] w-6 h-[90%] opacity-30" style={{ background: 'linear-gradient(180deg, #a0c0d0, #7090a0)' }} />

      {/* ── The TREE ────────────────────────────────────────────────────────── */}
      {/* This mimics the fluffy feathery pinkish-red tree from the reference */}
      <div className="absolute z-10" style={{ left: '-5%', top: '-5%', width: '75%', height: '90%' }}>
        {/* Main blob */}
        <div className="absolute rounded-full"
          style={{
            left: '5%', top: '10%', width: '80%', height: '75%',
            background: 'radial-gradient(ellipse at 40% 40%, #e8757a, #c94d55)',
            boxShadow: '0 20px 60px rgba(180,60,70,0.4)',
            borderRadius: '60% 40% 55% 45% / 50% 45% 55% 50%',
          }} />
        {/* Secondary top-left blob */}
        <div className="absolute rounded-full"
          style={{
            left: '0%', top: '5%', width: '50%', height: '55%',
            background: 'radial-gradient(ellipse at 45% 35%, #d96870, #b84050)',
            borderRadius: '55% 45% 40% 60% / 45% 60% 40% 55%',
          }} />
        {/* Top center puff */}
        <div className="absolute rounded-full"
          style={{
            left: '25%', top: '0%', width: '45%', height: '45%',
            background: 'radial-gradient(ellipse at 40% 40%, #e8757a, #c84455)',
            borderRadius: '50% 50% 40% 60% / 55% 45% 55% 45%',
          }} />
        {/* Right puff */}
        <div className="absolute rounded-full"
          style={{
            left: '50%', top: '12%', width: '40%', height: '52%',
            background: 'radial-gradient(ellipse at 40% 35%, #dc6872, #c04455)',
            borderRadius: '45% 55% 60% 40% / 50% 45% 55% 50%',
          }} />
        {/* Feathery edge strands (CSS clips) */}
        {[0,1,2,3,4,5,6,7].map(i => (
          <div key={i} className="absolute rounded-full"
            style={{
              left: `${5 + i * 9}%`,
              top: `${60 + Math.sin(i) * 10}%`,
              width: `${15 + Math.cos(i) * 5}%`,
              height: `${20 + Math.sin(i * 2) * 8}%`,
              background: 'radial-gradient(ellipse, #c84455, #a03040)',
              borderRadius: '50% 50% 60% 40%',
              opacity: 0.85,
            }} />
        ))}
        {/* Trunk */}
        <div className="absolute bottom-0 left-[35%] w-[14%] h-[28%] rounded-b-2xl"
          style={{ background: 'linear-gradient(180deg, #c87040, #8b4520)', boxShadow: 'inset -4px 0 8px rgba(0,0,0,0.3)' }}>
          {/* Roots */}
          <div className="absolute bottom-0 left-[-30%] w-[40%] h-[30%] rounded-bl-full"
            style={{ background: '#8b4520' }} />
          <div className="absolute bottom-0 right-[-30%] w-[40%] h-[30%] rounded-br-full"
            style={{ background: '#8b4520' }} />
        </div>
      </div>

      {/* ── Fruits scatter across the tree canopy ────────────────────────────── */}
      <div className="absolute z-20" style={{ left: '-5%', top: '-5%', width: '75%', height: '90%' }}>
        <AnimatePresence>
          {fruits.map(fruit => (
            <motion.div key={fruit.id}
              onClick={() => handleFruitClick(fruit)}
              className="absolute cursor-pointer"
              style={{ left: fruit.pos.left, top: fruit.pos.top }}
              initial={{ scale: 0, opacity: 0 }}
              animate={{
                scale: phase === 'SUCCESS' && fruit.isTarget ? 1.4 : 1,
                opacity: 1,
                filter: phase === 'SUCCESS' && fruit.isTarget ? 'drop-shadow(0 0 20px rgba(255,220,80,0.9))' : 'none',
              }}
              exit={{ scale: 0, opacity: 0, y: 30, transition: { duration: 0.4 } }}
              whileHover={phase === 'CHALLENGE' ? { scale: 1.12, y: -4 } : {}}
              transition={{ type: 'spring', stiffness: 300, damping: 20 }}>
              <PearFruit word={fruit.word} />
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* ── Sound/robot decoration area (bottom right) ───────────────────────── */}
      {/* Decorative plant/orange fronds */}
      <div className="absolute bottom-14 right-[14%] z-30 pointer-events-none">
        {[0,1,2].map(i => (
          <div key={i} className="absolute rounded-full"
            style={{
              width: `${40 + i * 12}px`,
              height: `${80 + i * 20}px`,
              bottom: 0,
              right: `${i * 20}px`,
              background: 'linear-gradient(180deg, #e8a020, #c87010)',
              borderRadius: '50% 50% 30% 70%',
              transform: `rotate(${-30 + i * 20}deg)`,
              transformOrigin: 'bottom center',
              opacity: 0.9,
            }} />
        ))}
      </div>

      {/* Robot body */}
      <div className="absolute bottom-12 right-8 z-40 pointer-events-none" style={{ width: 120, height: 150 }}>
        {/* Body */}
        <div className="absolute bottom-0 left-[20%] w-[60%] h-[55%] rounded-t-2xl"
          style={{ background: 'linear-gradient(145deg, #8a9aaa, #5a6a7a)', border: '3px solid #4a5a6a', boxShadow: '0 6px 20px rgba(0,0,0,0.4)' }} />
        {/* Head */}
        <div className="absolute bottom-[50%] left-[10%] w-[80%] h-[46%] rounded-2xl"
          style={{ background: 'linear-gradient(145deg, #9aaabb, #6a7a8a)', border: '3px solid #4a5a6a', boxShadow: '0 4px 12px rgba(0,0,0,0.3)' }}>
          {/* Eye / camera lens */}
          <div className="absolute top-[25%] left-[50%] -translate-x-1/2 w-12 h-12 rounded-full border-4 border-gray-600"
            style={{ background: 'radial-gradient(circle at 35% 35%, #4ab0e8, #0a4060)' }}>
            <div className="absolute top-[20%] left-[20%] w-3 h-3 rounded-full bg-white opacity-60" />
          </div>
        </div>
        {/* Speaker / sound btn on body */}
        <div className="absolute bottom-[10%] left-1/2 -translate-x-1/2 w-10 h-10 rounded-full border-2 border-gray-600 flex items-center justify-center"
          style={{ background: 'radial-gradient(circle, #55a8d4, #2a6a94)' }}>
          <span className="text-white text-lg">🔊</span>
        </div>
        {/* Arms */}
        <div className="absolute bottom-[40%] left-[-15%] w-[20%] h-[25%] rounded-l-xl"
          style={{ background: '#6a7a8a', border: '2px solid #4a5a6a' }} />
        <div className="absolute bottom-[40%] right-[-15%] w-[20%] h-[25%] rounded-r-xl"
          style={{ background: '#6a7a8a', border: '2px solid #4a5a6a' }} />
      </div>

      {/* ── Top HUD ─────────────────────────────────────────────────────────── */}
      <div className="absolute top-4 right-4 z-50 flex items-center gap-2 px-5 py-2 rounded-full
        border border-cyan-500 shadow-[0_0_18px_rgba(0,200,255,0.35)]"
        style={{ background: 'linear-gradient(135deg,#0a1a30,#0d2040)' }}>
        <span className="text-cyan-400 text-lg">◆</span>
        <span className="text-cyan-300 font-mono font-bold text-xl tracking-widest">{score.toLocaleString()}</span>
      </div>

      {/* Sound replay button (top-center area, so player can hear the sound again) */}
      {phase === 'CHALLENGE' && (
        <button onClick={replayPhoneme}
          className="absolute top-4 left-1/2 -translate-x-1/2 z-50 px-6 py-2 rounded-full text-white font-bold
          transition-all hover:scale-105 active:scale-95 shadow-lg"
          style={{ background: 'linear-gradient(135deg,#1565C0,#1e88e5)', border: '2px solid #42a5f5' }}>
          🔊 Hear the sound again
        </button>
      )}

      {/* ── Bottom HUD ──────────────────────────────────────────────────────── */}
      <div className="absolute bottom-0 left-0 w-full flex items-center justify-between px-5 py-3 z-50"
        style={{ background: 'rgba(5,15,30,0.88)', borderTop: '2px solid rgba(0,100,200,0.3)' }}>

        {/* Left: hex buttons */}
        <div className="flex items-center gap-3">
          <HexBtn onClick={() => navigate(-1)}>||</HexBtn>
          <HexBtn>?</HexBtn>
        </div>

        {/* Center: progress bar */}
        <div className="flex-1 max-w-2xl mx-5 flex flex-col items-center gap-1">
          <div className="w-full h-5 rounded-full overflow-hidden border border-gray-700"
            style={{ background: '#0a1020' }}>
            <div className="h-full rounded-full transition-all duration-700 ease-out"
              style={{ width: `${progress}%`, background: 'linear-gradient(90deg, #1565C0, #42a5f5)' }} />
          </div>
          <span className="text-gray-500 text-xs font-mono">◀ {Math.round(progress)}%</span>
        </div>

        {/* Right: Word Fruits label */}
        <div className="text-right">
          <span className="text-gray-400 font-bold tracking-widest text-sm uppercase">Word Fruits</span>
        </div>
      </div>

      {/* ── COMPLETE screen ─────────────────────────────────────────────────── */}
      <AnimatePresence>
        {phase === 'COMPLETE' && (
          <motion.div className="absolute inset-0 z-50 flex flex-col items-center justify-center"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            style={{ background: 'rgba(0,20,10,0.88)' }}>
            <div className="text-8xl mb-6">🎉</div>
            <h1 className="text-5xl font-bold text-green-400 mb-8 drop-shadow-lg">Harvest Complete!</h1>
            <button onClick={() => { setRoundIdx(0); setProgress(0); setPhase('INTRO'); }}
              className="px-10 py-4 bg-green-600 hover:bg-green-500 text-white text-2xl font-bold rounded-full
              shadow-xl transition-transform hover:scale-105 active:scale-95">
              Play Again
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
