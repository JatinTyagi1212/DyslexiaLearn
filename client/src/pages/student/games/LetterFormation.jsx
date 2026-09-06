import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';

// ─── Audio Placeholders ───────────────────────────────────────────────────────
const SOUNDS = {
  demo:    new Audio('/sounds/letter_demo.mp3'),
  trace:   new Audio('/sounds/letter_trace.mp3'),
  success: new Audio('/sounds/success.mp3'),
  fail:    new Audio('/sounds/fail.mp3'),
};
const playAudio = (key) => {
  try { SOUNDS[key].currentTime = 0; SOUNDS[key].play(); } catch (_) {}
};

// ─── Letter Path Data (scalable — add more letters freely) ──────────────────
const W = 320; // canvas width
const H = 320; // canvas height
const CX = W / 2;
const CY = H / 2;

function makeCircle(cx, cy, rx, ry, startAngle, endAngle, steps = 40) {
  const pts = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const a = startAngle + t * (endAngle - startAngle);
    pts.push({ x: cx + Math.cos(a) * rx, y: cy + Math.sin(a) * ry });
  }
  return pts;
}
function makeLine(x1, y1, x2, y2, steps = 20) {
  const pts = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    pts.push({ x: x1 + t * (x2 - x1), y: y1 + t * (y2 - y1) });
  }
  return pts;
}

const LETTERS = [
  {
    id: 'e',
    label: 'e',
    segments: [
      // horizontal bar left-to-right at middle
      ...makeLine(CX - 60, CY, CX + 55, CY, 15),
      // arc from right, up, left, partially down (open e)
      ...makeCircle(CX, CY, 65, 65, 0, -Math.PI * 1.75, 40),
    ],
  },
  {
    id: 'a',
    label: 'a',
    segments: [
      // circle for bowl
      ...makeCircle(CX - 15, CY, 55, 60, -Math.PI * 0.1, Math.PI * 1.9, 40),
      // right stem down
      ...makeLine(CX + 40, CY - 55, CX + 40, CY + 65, 20),
    ],
  },
  {
    id: 'b',
    label: 'b',
    segments: [
      // stem down
      ...makeLine(CX - 40, CY - 100, CX - 40, CY + 100, 25),
      // bowl right
      ...makeCircle(CX - 5, CY + 20, 60, 55, -Math.PI / 2, Math.PI * 1.5, 40),
    ],
  },
  {
    id: 'd',
    label: 'd',
    segments: [
      // bowl left
      ...makeCircle(CX + 5, CY + 20, 60, 55, -Math.PI / 2, Math.PI * 1.5, 40),
      // stem down on right
      ...makeLine(CX + 65, CY - 100, CX + 65, CY + 100, 25),
    ],
  },
  {
    id: 'c',
    label: 'c',
    segments: [
      ...makeCircle(CX, CY, 70, 80, Math.PI * 0.2, Math.PI * 1.8, 40),
    ],
  },
  {
    id: 's',
    label: 's',
    segments: [
      ...makeCircle(CX + 5, CY - 38, 48, 42, 0, Math.PI, 25),
      ...makeCircle(CX - 5, CY + 38, 48, 42, Math.PI, Math.PI * 2, 25),
    ],
  },
];

const FORGIVENESS_RADIUS = 55;

// ─── Component ───────────────────────────────────────────────────────────────
export default function LetterFormation() {
  const navigate = useNavigate();
  const canvasRef = useRef(null);

  const [letterIndex, setLetterIndex] = useState(0);
  const [phase, setPhase] = useState('DEMO'); // DEMO | TRACING | SUCCESS | FAIL
  const [score, setScore] = useState(9994);
  const [progress, setProgress] = useState(0);
  const [demoT, setDemoT] = useState(0);       // 0..1 demo animation progress
  const [drawnPath, setDrawnPath] = useState([]);
  const [isDrawing, setIsDrawing] = useState(false);
  const [showUnlock, setShowUnlock] = useState(false);

  const currentLetter = LETTERS[letterIndex % LETTERS.length];
  const targetPts = currentLetter.segments;

  // ── Demo animation ──────────────────────────────────────────────────────────
  useEffect(() => {
    if (phase !== 'DEMO') return;
    setDemoT(0);
    setDrawnPath([]);
    setShowUnlock(false);
    playAudio('demo');

    let t = 0;
    const id = setInterval(() => {
      t += 0.018;
      if (t >= 1) { clearInterval(id); setDemoT(1); setPhase('TRACING'); }
      else setDemoT(t);
    }, 30);
    return () => clearInterval(id);
  }, [phase, letterIndex]);

  useEffect(() => { if (phase === 'TRACING') playAudio('trace'); }, [phase]);

  // ── Canvas draw ─────────────────────────────────────────────────────────────
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, W, H);

    // Scanline subtle texture
    for (let y = 0; y < H; y += 4) {
      ctx.fillStyle = 'rgba(0,0,0,0.06)';
      ctx.fillRect(0, y, W, 1);
    }

    // ── Faint guide dots ──
    targetPts.forEach(pt => {
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, 3, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(0,255,180,0.12)';
      ctx.fill();
    });

    // ── Static full letter outline (very faint) ──
    drawPath(ctx, targetPts, 'rgba(0,255,180,0.10)', 22);

    // ── Demo glowing stroke ──
    if (phase === 'DEMO' || demoT > 0) {
      const endIdx = Math.floor(demoT * (targetPts.length - 1));
      const slice = targetPts.slice(0, endIdx + 1);
      if (slice.length > 1) {
        // Glow
        drawPath(ctx, slice, 'rgba(0,255,180,0.3)', 28);
        // Core
        drawPath(ctx, slice, '#00ffb3', 10);
      }
      // Moving dot
      if (targetPts[endIdx]) {
        ctx.beginPath();
        ctx.arc(targetPts[endIdx].x, targetPts[endIdx].y, 14, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255,255,255,0.9)';
        ctx.fill();
        ctx.beginPath();
        ctx.arc(targetPts[endIdx].x, targetPts[endIdx].y, 8, 0, Math.PI * 2);
        ctx.fillStyle = '#00ffb3';
        ctx.fill();
      }
    }

    // ── User drawn path ──
    if (drawnPath.length > 1) {
      const color = phase === 'FAIL' ? '#ff6b6b' : '#00e5ff';
      drawPath(ctx, drawnPath, phase === 'FAIL' ? 'rgba(255,100,100,0.3)' : 'rgba(0,229,255,0.3)', 24);
      drawPath(ctx, drawnPath, color, 9);
    }

    // ── SUCCESS: full letter bright ──
    if (phase === 'SUCCESS') {
      drawPath(ctx, targetPts, 'rgba(0,255,180,0.5)', 30);
      drawPath(ctx, targetPts, '#00ffb3', 12);
    }
  }, [phase, demoT, drawnPath, letterIndex]);

  function drawPath(ctx, pts, color, width) {
    if (pts.length < 2) return;
    ctx.beginPath();
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    pts.forEach((p, i) => i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y));
    ctx.stroke();
  }

  // ── Pointer events ──────────────────────────────────────────────────────────
  const getCoords = (e) => {
    const rect = canvasRef.current.getBoundingClientRect();
    const src = e.touches ? e.touches[0] : e;
    return {
      x: (src.clientX - rect.left) * (W / rect.width),
      y: (src.clientY - rect.top)  * (H / rect.height),
    };
  };
  const onDown = (e) => { if (phase !== 'TRACING') return; setIsDrawing(true); setDrawnPath([getCoords(e)]); };
  const onMove = (e) => { if (!isDrawing || phase !== 'TRACING') return; setDrawnPath(p => [...p, getCoords(e)]); };
  const onUp   = () => { if (!isDrawing || phase !== 'TRACING') return; setIsDrawing(false); validate(); };

  const validate = useCallback(() => {
    if (drawnPath.length < 8) { setPhase('FAIL'); return; }
    let fail = false;
    for (const dp of drawnPath) {
      const minD = Math.min(...targetPts.map(tp => Math.hypot(dp.x - tp.x, dp.y - tp.y)));
      if (minD > FORGIVENESS_RADIUS) { fail = true; break; }
    }
    const last = drawnPath[drawnPath.length - 1];
    const lastT = targetPts[targetPts.length - 1];
    if (Math.hypot(last.x - lastT.x, last.y - lastT.y) > 80) fail = true;

    if (fail) {
      setPhase('FAIL');
      playAudio('fail');
      setTimeout(() => setPhase('DEMO'), 2000);
    } else {
      setPhase('SUCCESS');
      playAudio('success');
      setScore(s => s + 10);
      setProgress(p => Math.min(p + Math.round(100 / LETTERS.length), 100));
      setShowUnlock(true);
      setTimeout(() => {
        setLetterIndex(i => i + 1);
        setPhase('DEMO');
      }, 2500);
    }
  }, [drawnPath, targetPts]);

  // ─── Hexagon SVG button ──────────────────────────────────────────────────────
  const HexBtn = ({ children, onClick, className = '' }) => (
    <button onClick={onClick}
      className={`relative flex items-center justify-center w-12 h-12 cursor-pointer select-none ${className}`}
      style={{ filter: 'drop-shadow(0 4px 6px rgba(0,0,0,0.5))' }}>
      <svg viewBox="0 0 52 60" className="absolute inset-0 w-full h-full" fill="none">
        <polygon points="26,2 50,15 50,45 26,58 2,45 2,15"
          fill="#1e2a4a" stroke="#3b82f6" strokeWidth="2.5" />
      </svg>
      <span className="relative z-10 text-cyan-300 font-bold text-sm">{children}</span>
    </button>
  );

  return (
    <div className="relative w-full h-screen overflow-hidden select-none"
      style={{
        background: 'linear-gradient(180deg, #0d1b12 0%, #1a2e1a 60%, #0a1008 100%)',
        fontFamily: "'OpenDyslexic', 'Comic Sans MS', sans-serif",
      }}>

      {/* ── Dark forest background pillars ───────────────────────────────────── */}
      {[8, 22, 36, 64, 78, 92].map((left, i) => (
        <div key={i} className="absolute bottom-0 rounded-t-full opacity-70"
          style={{
            left: `${left}%`, width: `${5 + (i % 3)}%`,
            height: `${55 + (i % 4) * 10}%`,
            background: `linear-gradient(180deg, #${i % 2 === 0 ? '1a2e1a' : '0f1f0f'} 0%, #050a05 100%)`,
            boxShadow: 'inset -4px 0 12px rgba(0,0,0,0.6)',
          }} />
      ))}
      {/* Misty fog layer */}
      <div className="absolute inset-0 pointer-events-none"
        style={{ background: 'radial-gradient(ellipse at 50% 100%, rgba(20,60,30,0.4) 0%, transparent 70%)' }} />

      {/* ── Top HUD ──────────────────────────────────────────────────────────── */}
      <div className="absolute top-4 right-4 z-50 flex items-center gap-2
        bg-[#0d2040] border border-cyan-600 rounded-full px-4 py-2
        shadow-[0_0_18px_rgba(0,200,255,0.4)]">
        <span className="text-cyan-400 text-xl">◆</span>
        <span className="text-cyan-300 font-mono font-bold text-xl tracking-widest">{score.toLocaleString()}</span>
      </div>

      {/* ── Main Game Panels ─────────────────────────────────────────────────── */}
      <div className="absolute inset-0 flex items-center justify-center gap-8 px-10 pb-20 pt-4">

        {/* LEFT — Orange Mechanical Reward Box */}
        <div className="relative flex-shrink-0 w-[340px] h-[370px]">
          {/* Outer orange frame */}
          <div className="absolute inset-0 rounded-2xl border-[10px] shadow-[0_0_30px_rgba(220,80,20,0.6),inset_0_0_20px_rgba(0,0,0,0.5)]"
            style={{ borderColor: '#c94a10', background: 'linear-gradient(145deg, #d55a18, #9b3510)' }}>

            {/* Top frame bar with bolts */}
            <div className="absolute -top-3 left-0 right-0 h-6 rounded-t-xl flex items-center justify-between px-4"
              style={{ background: '#b84015' }}>
              {[0,1,2,3].map(k => (
                <div key={k} className="w-3 h-3 rounded-full bg-gray-400 border border-gray-600 shadow-inner" />
              ))}
            </div>

            {/* Inner dark screen */}
            <div className="absolute inset-4 rounded-xl flex items-center justify-center overflow-hidden"
              style={{ background: showUnlock ? '#0a1a0a' : '#111', border: '4px solid #1a1a1a' }}>
              {!showUnlock ? (
                /* Locked X panel */
                <div className="w-full h-full flex items-center justify-center"
                  style={{ background: 'linear-gradient(135deg, #1a1a1a 0%, #2a2a2a 100%)' }}>
                  {/* X shape made of divs */}
                  <div className="relative w-32 h-32">
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="w-28 h-6 rounded bg-gray-700 rotate-45 shadow-inner" />
                    </div>
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="w-28 h-6 rounded bg-gray-700 -rotate-45 shadow-inner" />
                    </div>
                  </div>
                </div>
              ) : (
                /* Unlocked creature */
                <div className="flex flex-col items-center justify-center animate-bounce">
                  <div className="text-8xl drop-shadow-lg">🐣</div>
                  <p className="mt-2 text-yellow-400 font-bold text-lg tracking-widest">UNLOCKED!</p>
                </div>
              )}
            </div>

            {/* Handprint button top-right of frame */}
            <div className="absolute top-6 right-3 w-10 h-10 rounded-lg flex items-center justify-center"
              style={{ background: '#1a5c3a', border: '2px solid #2a8c5a' }}>
              <span className="text-xl">🖐️</span>
            </div>

            {/* Bottom orange lip with dots */}
            <div className="absolute -bottom-2 left-6 right-6 h-4 rounded-b-xl flex items-center justify-center gap-2"
              style={{ background: '#9b3510' }}>
              {[0,1,2,3,4].map(k => (
                <div key={k} className="w-2 h-2 rounded-full bg-red-900 border border-red-800" />
              ))}
            </div>
          </div>
        </div>

        {/* RIGHT — Green Chalkboard Terminal */}
        <div className="relative flex-shrink-0 flex flex-col items-center gap-3">
          {/* Metallic outer frame */}
          <div className="relative rounded-2xl p-2 shadow-[0_0_40px_rgba(0,200,100,0.25),inset_0_0_15px_rgba(0,0,0,0.5)]"
            style={{ background: 'linear-gradient(145deg, #3a3a3a, #1a1a1a)', border: '3px solid #555', padding: '10px' }}>

            {/* Red corner accents */}
            {[
              'top-0 left-0 border-t-4 border-l-4 border-red-600 rounded-tl-xl',
              'top-0 right-0 border-t-4 border-r-4 border-red-600 rounded-tr-xl',
              'bottom-10 left-0 border-b-4 border-l-4 border-red-600 rounded-bl-xl',
              'bottom-10 right-0 border-b-4 border-r-4 border-red-600 rounded-br-xl',
            ].map((cls, i) => (
              <div key={i} className={`absolute w-6 h-6 ${cls}`} />
            ))}

            {/* Spiky side flanges left */}
            <div className="absolute left-[-14px] top-1/3 flex flex-col gap-2">
              {[0,1,2].map(k => (
                <div key={k} className="w-4 h-3 rounded-l-sm"
                  style={{ background: 'linear-gradient(90deg, #c0c0c0, #555)', clipPath: 'polygon(100% 0,0 50%,100% 100%)' }} />
              ))}
            </div>
            {/* Spiky side flanges right */}
            <div className="absolute right-[-14px] top-1/3 flex flex-col gap-2">
              {[0,1,2].map(k => (
                <div key={k} className="w-4 h-3 rounded-r-sm"
                  style={{ background: 'linear-gradient(270deg, #c0c0c0, #555)', clipPath: 'polygon(0 0,100% 50%,0 100%)' }} />
              ))}
            </div>

            {/* The green screen */}
            <div className="relative overflow-hidden rounded-lg"
              style={{ background: '#0f2d1e', width: '320px', height: '320px', border: '2px solid #1a5c3a' }}>

              {/* Grid lines */}
              <svg className="absolute inset-0 w-full h-full opacity-10" xmlns="http://www.w3.org/2000/svg">
                {Array.from({ length: 10 }).map((_, i) => (
                  <React.Fragment key={i}>
                    <line x1={i * 32} y1="0" x2={i * 32} y2="320" stroke="#00ff88" strokeWidth="0.5" />
                    <line x1="0" y1={i * 32} x2="320" y2={i * 32} stroke="#00ff88" strokeWidth="0.5" />
                  </React.Fragment>
                ))}
              </svg>

              {/* Phase label top-left */}
              <div className="absolute top-3 left-4 text-xs font-bold uppercase tracking-widest z-10"
                style={{ color: '#00c8a0' }}>
                {phase === 'DEMO' ? '▶ Demonstrating...' : phase === 'TRACING' ? '✏ Your Turn' : phase === 'SUCCESS' ? '✓ Well Done!' : '↩ Try Again'}
              </div>

              {/* Canvas */}
              <canvas ref={canvasRef} width={W} height={H}
                className="absolute inset-0 touch-none z-20"
                style={{ cursor: phase === 'TRACING' ? 'crosshair' : 'default', width: '100%', height: '100%' }}
                onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp}
                onPointerLeave={onUp} onPointerCancel={onUp} />

              {/* Current letter giant faint background */}
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-5 select-none"
                style={{ fontSize: '260px', color: 'rgba(0,255,140,0.04)', lineHeight: 1, fontFamily: 'sans-serif', fontWeight: 900 }}>
                {currentLetter.label}
              </div>
            </div>

            {/* Bottom stand/legs */}
            <div className="flex justify-center gap-16 mt-1">
              <div className="w-3 h-8 rounded-b-lg" style={{ background: '#666' }} />
              <div className="w-3 h-8 rounded-b-lg" style={{ background: '#666' }} />
            </div>
          </div>

          {/* Action buttons below terminal */}
          <div className="flex items-center gap-4">
            <button onClick={() => playAudio('demo')}
              className="flex items-center justify-center w-12 h-12 rounded-xl text-white text-xl font-bold transition-all hover:scale-110 active:scale-95"
              style={{ background: 'linear-gradient(145deg,#444,#222)', border: '2px solid #666', boxShadow: '0 4px 10px rgba(0,0,0,0.5)' }}>
              🔊
            </button>
            <button onClick={() => { setPhase('DEMO'); }}
              className="flex items-center justify-center w-12 h-12 rounded-xl text-white text-xl font-bold transition-all hover:scale-110 active:scale-95"
              style={{ background: 'linear-gradient(145deg,#444,#222)', border: '2px solid #666', boxShadow: '0 4px 10px rgba(0,0,0,0.5)' }}>
              ◀
            </button>
            <button onClick={() => phase === 'TRACING' && onUp()}
              className="flex items-center justify-center gap-2 px-6 h-12 rounded-xl text-white font-bold text-base transition-all hover:scale-105 active:scale-95"
              style={{ background: 'linear-gradient(145deg,#444,#222)', border: '2px solid #666', boxShadow: '0 4px 10px rgba(0,0,0,0.5)', minWidth: '120px' }}>
              <span className="text-lg">▶</span> Unlock
            </button>
          </div>
        </div>
      </div>

      {/* ── Bottom HUD ───────────────────────────────────────────────────────── */}
      <div className="absolute bottom-0 left-0 w-full flex items-center justify-between px-6 py-3 z-50"
        style={{ background: 'rgba(5,10,5,0.88)', borderTop: '2px solid #1a3a1a' }}>

        {/* Left: hexagon buttons */}
        <div className="flex items-center gap-3">
          <HexBtn onClick={() => navigate(-1)}>||</HexBtn>
          <HexBtn>?</HexBtn>
        </div>

        {/* Center: progress bar */}
        <div className="flex-1 max-w-2xl mx-6 flex flex-col items-center gap-1">
          <div className="w-full h-5 rounded-full overflow-hidden border border-gray-700"
            style={{ background: '#0d1a0d' }}>
            <div className="h-full rounded-full transition-all duration-700 ease-out"
              style={{
                width: `${progress}%`,
                background: 'linear-gradient(90deg, #1565C0, #42a5f5)',
              }} />
          </div>
          <span className="text-gray-500 text-xs font-mono">◀ {progress}%</span>
        </div>

        {/* Right: label */}
        <div className="text-right">
          <span className="text-gray-400 font-bold tracking-widest text-sm uppercase">Letter Formation</span>
        </div>
      </div>
    </div>
  );
}
