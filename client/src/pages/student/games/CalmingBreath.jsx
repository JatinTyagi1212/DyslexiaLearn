import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';

// ─── Audio Placeholders ───────────────────────────────────────────────────────
const SOUNDS = {
  breatheIn:  () => { try { const a = new Audio('/sounds/cb_in.mp3');  a.play(); } catch(_){} },
  hold:       () => { try { const a = new Audio('/sounds/cb_hold.mp3');a.play(); } catch(_){} },
  breatheOut: () => { try { const a = new Audio('/sounds/cb_out.mp3'); a.play(); } catch(_){} },
};

// ─── Breathing State Machine ──────────────────────────────────────────────────
// 4-7-8 cycle: IN 4s → HOLD 7s → OUT 8s → repeat
const PHASES = {
  IN:   { duration: 4, next: 'HOLD', play: 'breatheIn' },
  HOLD: { duration: 7, next: 'OUT',  play: 'hold'      },
  OUT:  { duration: 8, next: 'IN',   play: 'breatheOut' },
};

const TOTAL_CYCLES  = 5;                            // 5 full cycles
const TOTAL_TIME_MS = TOTAL_CYCLES * 19 * 1000;    // 5 × 19 s

// ─── Hexagon HUD Button ────────────────────────────────────────────────────────
function HexBtn({ label, onClick, fill = '#2baab8', stroke = '#3dd0e0' }) {
  return (
    <button onClick={onClick}
      className="relative flex items-center justify-center cursor-pointer select-none"
      style={{ width: 48, height: 52, filter: 'drop-shadow(0 4px 8px rgba(0,0,0,0.45))' }}>
      <svg viewBox="0 0 52 60" className="absolute inset-0 w-full h-full" fill="none">
        <polygon points="26,2 50,15 50,45 26,58 2,45 2,15"
          fill={fill} stroke={stroke} strokeWidth="2" />
      </svg>
      <span className="relative z-10 text-white font-bold text-sm leading-none">{label}</span>
    </button>
  );
}

// ─── The Sleeping Fluffy Purple Creature (inline SVG) ─────────────────────────
function SleepingCreature() {
  return (
    <svg viewBox="0 0 800 600" xmlns="http://www.w3.org/2000/svg"
      style={{ width: '100%', height: '100%', overflow: 'visible' }}>

      {/* ── Green dragon tail base ── */}
      <ellipse cx="565" cy="430" rx="110" ry="38" fill="#7ecf72"
        transform="rotate(-20 565 430)" />
      <ellipse cx="555" cy="415" rx="90" ry="30" fill="#8fd884"
        transform="rotate(-20 555 415)" />
      <ellipse cx="600" cy="390" rx="68" ry="24" fill="#7ecf72"
        transform="rotate(-30 600 390)" />
      {/* tail tip */}
      <ellipse cx="635" cy="360" rx="42" ry="18" fill="#6abf64"
        transform="rotate(-40 635 360)" />

      {/* ── Dragon spines (green) along upper-right back ── */}
      {[
        { cx: 455, cy: 155, rx: 12, ry: 28, rot: -30 },
        { cx: 490, cy: 140, rx: 11, ry: 26, rot: -18 },
        { cx: 525, cy: 135, rx: 10, ry: 24, rot: -8  },
        { cx: 558, cy: 140, rx: 9,  ry: 22, rot:  5  },
        { cx: 588, cy: 158, rx: 8,  ry: 20, rot:  16 },
      ].map((s, i) => (
        <ellipse key={i} cx={s.cx} cy={s.cy} rx={s.rx} ry={s.ry}
          fill="#6abf64" transform={`rotate(${s.rot} ${s.cx} ${s.cy})`} />
      ))}

      {/* ── MAIN BODY ── large fluffy purple blob */}
      {/* Deep shadow under creature */}
      <ellipse cx="400" cy="520" rx="260" ry="40" fill="rgba(100,50,80,0.25)" />

      {/* Outer fluffy ring (darker purple blobs around perimeter) */}
      {[
        {cx:220,cy:180,r:62},{cx:295,cy:140,r:68},{cx:375,cy:128,r:70},
        {cx:455,cy:148,r:65},{cx:520,cy:190,r:60},{cx:555,cy:255,r:56},
        {cx:555,cy:340,r:52},{cx:530,cy:420,r:50},{cx:470,cy:470,r:52},
        {cx:390,cy:490,r:55},{cx:305,cy:485,r:52},{cx:225,cy:460,r:50},
        {cx:170,cy:405,r:52},{cx:148,cy:330,r:54},{cx:155,cy:245,r:58},
      ].map((b,i) => (
        <circle key={i} cx={b.cx} cy={b.cy} r={b.r} fill="#b898cc" />
      ))}

      {/* Main body core */}
      <ellipse cx="362" cy="325" rx="210" ry="195" fill="#c8a8da" />

      {/* Inner highlight — gives the 'fluffy' volume */}
      <ellipse cx="345" cy="295" rx="165" ry="150" fill="#d4b8e4" opacity="0.75" />
      <ellipse cx="320" cy="260" rx="100" ry="85"  fill="#e0caf0" opacity="0.40" />

      {/* Fur texture dots scattered */}
      {[
        {cx:260,cy:200,r:8},{cx:295,cy:185,r:7},{cx:335,cy:178,r:9},
        {cx:375,cy:183,r:8},{cx:415,cy:192,r:7},{cx:445,cy:210,r:8},
        {cx:462,cy:245,r:7},{cx:455,cy:285,r:6},{cx:445,cy:325,r:7},
        {cx:430,cy:365,r:6},{cx:400,cy:395,r:7},{cx:360,cy:405,r:8},
        {cx:318,cy:400,r:7},{cx:278,cy:388,r:6},{cx:245,cy:365,r:7},
        {cx:222,cy:330,r:6},{cx:218,cy:290,r:7},{cx:225,cy:250,r:7},
      ].map((d,i) => (
        <circle key={i} cx={d.cx} cy={d.cy} r={d.r} fill="#c0a0d0" opacity="0.7" />
      ))}

      {/* ── FACE area ── */}
      {/* Face base ellipse */}
      <ellipse cx="330" cy="400" rx="130" ry="110" fill="#ceb0de" />
      <ellipse cx="330" cy="415" rx="110" ry="92"  fill="#d8bcea" />

      {/* Left ear — lavender/blue */}
      <ellipse cx="208" cy="335" rx="38" ry="55" fill="#a8c4d8"
        transform="rotate(-20 208 335)" />
      <ellipse cx="208" cy="335" rx="25" ry="38" fill="#c0d8ec"
        transform="rotate(-20 208 335)" />
      <ellipse cx="208" cy="335" rx="14" ry="22" fill="#d4eaf8"
        transform="rotate(-20 208 335)" />

      {/* Right ear — lavender/blue, partially behind body */}
      <ellipse cx="450" cy="315" rx="33" ry="48" fill="#a8c4d8"
        transform="rotate(15 450 315)" />
      <ellipse cx="450" cy="315" rx="20" ry="32" fill="#c0d8ec"
        transform="rotate(15 450 315)" />

      {/* ── Closed sleeping eyes ── */}
      {/* Left eye — gentle arc */}
      <path d="M275 390 Q295 375 315 390"
        stroke="#6a4878" strokeWidth="5" fill="none" strokeLinecap="round" />
      {/* Upper lash left */}
      <path d="M276 390 Q272 382 270 378"
        stroke="#6a4878" strokeWidth="3.5" fill="none" strokeLinecap="round" />
      <path d="M295 384 Q295 376 295 372"
        stroke="#6a4878" strokeWidth="3.5" fill="none" strokeLinecap="round" />
      <path d="M314 390 Q318 382 320 378"
        stroke="#6a4878" strokeWidth="3.5" fill="none" strokeLinecap="round" />

      {/* Right eye */}
      <path d="M342 384 Q362 369 382 384"
        stroke="#6a4878" strokeWidth="5" fill="none" strokeLinecap="round" />
      <path d="M343 384 Q339 376 337 372"
        stroke="#6a4878" strokeWidth="3.5" fill="none" strokeLinecap="round" />
      <path d="M362 378 Q362 370 362 366"
        stroke="#6a4878" strokeWidth="3.5" fill="none" strokeLinecap="round" />
      <path d="M381 384 Q385 376 387 372"
        stroke="#6a4878" strokeWidth="3.5" fill="none" strokeLinecap="round" />

      {/* Nose */}
      <ellipse cx="328" cy="415" rx="9" ry="7" fill="#9878b0" />
      <ellipse cx="326" cy="413" rx="3" ry="2" fill="rgba(255,255,255,0.5)" />

      {/* Cheek blush */}
      <ellipse cx="268" cy="415" rx="22" ry="14" fill="#e8a0c0" opacity="0.4" />
      <ellipse cx="390" cy="408" rx="20" ry="12" fill="#e8a0c0" opacity="0.4" />

      {/* Whiskers — thin white/silver lines */}
      {[
        [290,422,238,412],[290,428,234,428],[290,434,238,442],
        [368,418,420,408],[368,424,424,424],[368,430,420,440],
      ].map(([x1,y1,x2,y2],i) => (
        <line key={i} x1={x1} y1={y1} x2={x2} y2={y2}
          stroke="rgba(255,255,255,0.75)" strokeWidth="2" strokeLinecap="round"/>
      ))}

      {/* Mouth — tiny cute curve */}
      <path d="M320 438 Q328 445 336 438"
        stroke="#9878b0" strokeWidth="3" fill="none" strokeLinecap="round" />

      {/* ── Paws / feet visible at bottom ── */}
      <ellipse cx="285" cy="490" rx="72" ry="30" fill="#c0a0d0" />
      <ellipse cx="380" cy="498" rx="65" ry="27" fill="#bea0ce" />
      {/* Paw lines */}
      {[268,283,298].map((x,i) => (
        <path key={i} d={`M${x} 495 Q${x} 505 ${x} 500`}
          stroke="#a080b8" strokeWidth="2.5" fill="none" strokeLinecap="round" />
      ))}

      {/* Sleeping z z z */}
      <text x="490" y="195" fontSize="28" fill="rgba(200,160,230,0.65)"
        fontFamily="sans-serif" fontWeight="bold">z</text>
      <text x="518" y="165" fontSize="22" fill="rgba(200,160,230,0.5)"
        fontFamily="sans-serif" fontWeight="bold">z</text>
      <text x="540" y="140" fontSize="17" fill="rgba(200,160,230,0.4)"
        fontFamily="sans-serif" fontWeight="bold">z</text>
    </svg>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────
export default function CalmingBreath() {
  const navigate   = useNavigate();
  const [breathPhase, setBreathPhase] = useState('IN');
  const [isPaused,    setIsPaused   ] = useState(false);
  const [score]                       = useState(9994);
  const [progress,    setProgress   ] = useState(0);
  const elapsedRef = useRef(0);
  const pausedRef  = useRef(false);

  // Keep pausedRef in sync
  useEffect(() => { pausedRef.current = isPaused; }, [isPaused]);

  // ── Phase driver ──────────────────────────────────────────────────────────
  useEffect(() => {
    if (isPaused) return;
    const phase = PHASES[breathPhase];
    SOUNDS[phase.play]();

    const t = setTimeout(() => {
      if (!pausedRef.current) {
        setBreathPhase(phase.next);
      }
    }, phase.duration * 1000);
    return () => clearTimeout(t);
  }, [breathPhase, isPaused]);

  // ── Progress ticker ───────────────────────────────────────────────────────
  useEffect(() => {
    if (isPaused) return;
    const id = setInterval(() => {
      if (pausedRef.current) return;
      elapsedRef.current += 250;
      setProgress(Math.min((elapsedRef.current / TOTAL_TIME_MS) * 100, 100));
    }, 250);
    return () => clearInterval(id);
  }, [isPaused]);

  // ── Creature animation targets ────────────────────────────────────────────
  const creatureScale    = breathPhase === 'OUT' ? 1.0 : 1.14;
  const phaseDuration    = PHASES[breathPhase].duration;
  const bgBrightness     = breathPhase === 'IN' ? 1.08 : 1.0;

  return (
    <div className="relative w-full h-screen overflow-hidden select-none"
      style={{
        background: 'linear-gradient(160deg, #d87028 0%, #c86020 35%, #b85520 65%, #a84820 100%)',
        filter: `brightness(${bgBrightness})`,
        transition: `filter ${phaseDuration}s ease-in-out`,
      }}>

      {/* ── BACKGROUND SCENE ───────────────────────────────────────────────── */}

      {/* Warm ambient glow on left wall */}
      <div className="absolute inset-0 pointer-events-none"
        style={{
          background: 'radial-gradient(ellipse 45% 70% at 15% 55%, rgba(240,180,80,0.30) 0%, transparent 70%)',
        }} />

      {/* Central spotlight cone from ceiling */}
      <div className="absolute pointer-events-none"
        style={{
          top: 0, left: '50%', transform: 'translateX(-50%)',
          width: 0, height: 0,
          borderLeft:  '280px solid transparent',
          borderRight: '280px solid transparent',
          borderTop:   '600px solid rgba(255,220,120,0.18)',
          filter: 'blur(18px)',
        }} />

      {/* Top arch shapes — tent ceiling */}
      <div className="absolute top-0 left-0 right-0 h-32 pointer-events-none"
        style={{
          background: 'linear-gradient(180deg, rgba(180,100,30,0.7) 0%, transparent 100%)',
        }} />
      {/* Tent arch line */}
      <svg className="absolute top-0 left-0 w-full pointer-events-none" height="180" xmlns="http://www.w3.org/2000/svg">
        <path d="M0,0 Q400,160 800,0" fill="none" stroke="rgba(220,150,60,0.5)" strokeWidth="6" />
        <path d="M0,0 Q400,140 800,0" fill="rgba(200,130,40,0.18)" />
      </svg>

      {/* Left striped pillow / cushion */}
      <div className="absolute pointer-events-none"
        style={{
          left: -40, bottom: 60, width: 200, height: 260,
          borderRadius: '24px',
          background: 'repeating-linear-gradient(55deg, #c07828 0px, #c07828 18px, #a86220 18px, #a86220 36px)',
          transform: 'rotate(-18deg)',
          boxShadow: 'inset -8px 0 20px rgba(0,0,0,0.25), 4px 8px 24px rgba(0,0,0,0.3)',
          opacity: 0.85,
        }} />
      {/* Pillow shadow */}
      <div className="absolute pointer-events-none"
        style={{
          left: -55, bottom: 40, width: 180, height: 50,
          borderRadius: '50%',
          background: 'rgba(80,30,10,0.25)',
          filter: 'blur(10px)',
          transform: 'rotate(-18deg)',
        }} />

      {/* Upper-left dark shape (book/item) */}
      <div className="absolute pointer-events-none"
        style={{
          left: 30, top: 100, width: 90, height: 140,
          borderRadius: '12px',
          background: 'linear-gradient(145deg, #8a4820, #6a3810)',
          transform: 'rotate(-8deg)',
          opacity: 0.6,
          boxShadow: '3px 4px 12px rgba(0,0,0,0.3)',
        }} />

      {/* Right fabric / fabric drape — star patterned */}
      <div className="absolute pointer-events-none"
        style={{
          right: -30, top: 0, width: 240, height: 400,
          background: 'linear-gradient(145deg, #c87830, #a06020)',
          borderRadius: '0 0 40px 40px',
          opacity: 0.75,
          clipPath: 'polygon(0 0, 100% 0, 100% 80%, 60% 100%, 20% 85%, 0 70%)',
        }} />
      {/* Stars on right fabric */}
      {[{x:82,y:12},{x:65,y:30},{x:88,y:50},{x:72,y:68},{x:55,y:15},{x:90,y:82}].map((s,i) => (
        <div key={i} className="absolute pointer-events-none text-yellow-200 font-bold"
          style={{ right: `${s.x}px`, top: `${s.y}px`, fontSize: 14 + (i%3)*4, opacity: 0.5 }}>★</div>
      ))}

      {/* Right side small round orange accent */}
      <div className="absolute pointer-events-none"
        style={{
          right: 80, top: 320, width: 90, height: 90,
          borderRadius: '50%',
          background: 'radial-gradient(circle, #d08040, #b06020)',
          opacity: 0.5,
        }} />

      {/* Bottom right warm shape (blanket fold) */}
      <div className="absolute pointer-events-none"
        style={{
          right: 0, bottom: 0, width: 300, height: 200,
          background: 'linear-gradient(145deg, #c07030, #904820)',
          borderRadius: '60% 0 0 0',
          opacity: 0.65,
        }} />

      {/* ── THE BREATHING CREATURE ─────────────────────────────────────────── */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none"
        style={{ paddingBottom: 56 }}>
        <motion.div
          animate={{ scale: creatureScale }}
          transition={{ duration: phaseDuration, ease: 'easeInOut' }}
          style={{ width: '68vw', maxWidth: 700, transformOrigin: 'center 60%' }}>
          <SleepingCreature />
        </motion.div>
      </div>

      {/* ── TOP-RIGHT HUD — gem + score ────────────────────────────────────── */}
      <div className="absolute top-4 right-4 z-50 flex items-center gap-2 px-5 py-2 rounded-full
        border-2 border-cyan-400"
        style={{
          background: 'linear-gradient(135deg, #0a90b8, #0a7090)',
          boxShadow: '0 0 20px rgba(0,200,255,0.45)',
        }}>
        <span style={{ color: '#80e8ff', fontSize: 18 }}>◆</span>
        <span className="text-white font-mono font-bold text-xl tracking-widest">
          {score.toLocaleString()}
        </span>
      </div>

      {/* ── BOTTOM HUD ─────────────────────────────────────────────────────── */}
      <div className="absolute bottom-0 left-0 w-full flex items-center justify-between px-5 py-3 z-50"
        style={{ background: 'rgba(15,10,5,0.50)' }}>

        {/* Left: hexagon buttons */}
        <div className="flex items-center gap-3">
          <HexBtn label="||" fill="#2ba8b8" stroke="#40d0e0"
            onClick={() => setIsPaused(p => !p)} />
          <HexBtn label="?"  fill="#5a6a7a" stroke="#8090a0"
            onClick={() => {}} />
        </div>

        {/* Center: progress pill */}
        <div className="flex-1 max-w-2xl mx-5">
          <div className="w-full h-8 rounded-full flex items-center px-4 overflow-hidden relative"
            style={{ background: '#1a2540', border: '2px solid #2a3560' }}>
            {/* Filled bar */}
            <div className="absolute left-0 top-0 h-full rounded-full transition-all duration-500 ease-out"
              style={{
                width: `${progress}%`,
                background: 'linear-gradient(90deg, #1565C0, #42a5f5)',
              }} />
            {/* Percentage text centered */}
            <span className="relative z-10 w-full text-center text-white font-mono font-bold text-sm">
              {Math.round(progress)}%
            </span>
          </div>
        </div>

        {/* Right: label */}
        <div>
          <span className="text-gray-200 font-semibold tracking-widest text-sm select-none">
            Calming Breath
          </span>
        </div>
      </div>
    </div>
  );
}
