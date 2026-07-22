import { createContext, useContext, useState, useRef, useCallback, useEffect } from 'react';

const SensoryContext = createContext(null);

// Sound definitions using Web Audio API oscillators (no external files needed)
const SOUND_DEFS = {
  bubble_pop: { type: 'sine', freq: 600, duration: 0.15, rampTo: 200 },
  water_splash: { type: 'white_noise', duration: 0.3 },
  success_chime: { type: 'sine', freqs: [523, 659, 784], duration: 0.4 },
  soft_click: { type: 'sine', freq: 800, duration: 0.05, rampTo: 400 },
  celebration: { type: 'sine', freqs: [523, 587, 659, 784, 880], duration: 0.8 },
};

export function SensoryProvider({ children }) {
  const [audioEnabled, setAudioEnabled] = useState(() => {
    try { return localStorage.getItem('sensory_audio') !== 'false'; } catch { return true; }
  });
  const [visualsEnabled, setVisualsEnabled] = useState(() => {
    try { return localStorage.getItem('sensory_visuals') !== 'false'; } catch { return true; }
  });
  const audioCtxRef = useRef(null);
  const lastPlayTime = useRef({});
  const DEBOUNCE_MS = 250;

  // Lazy-init AudioContext on first interaction
  const getAudioCtx = useCallback(() => {
    if (!audioCtxRef.current) {
      audioCtxRef.current = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (audioCtxRef.current.state === 'suspended') {
      audioCtxRef.current.resume();
    }
    return audioCtxRef.current;
  }, []);

  const playSound = useCallback((soundName) => {
    if (!audioEnabled) return;
    // Debounce
    const now = Date.now();
    if (lastPlayTime.current[soundName] && now - lastPlayTime.current[soundName] < DEBOUNCE_MS) return;
    lastPlayTime.current[soundName] = now;

    try {
      const ctx = getAudioCtx();
      const def = SOUND_DEFS[soundName];
      if (!def) return;
      const gainNode = ctx.createGain();
      gainNode.connect(ctx.destination);
      gainNode.gain.setValueAtTime(0.3, ctx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + def.duration);

      if (def.type === 'white_noise') {
        // White noise for splash
        const bufferSize = ctx.sampleRate * def.duration;
        const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;
        const noise = ctx.createBufferSource();
        noise.buffer = buffer;
        noise.connect(gainNode);
        noise.start(ctx.currentTime);
        noise.stop(ctx.currentTime + def.duration);
      } else if (def.freqs) {
        // Chord/arpeggio
        def.freqs.forEach((freq, i) => {
          const osc = ctx.createOscillator();
          osc.type = def.type;
          osc.frequency.setValueAtTime(freq, ctx.currentTime + i * 0.08);
          const g = ctx.createGain();
          g.gain.setValueAtTime(0, ctx.currentTime + i * 0.08);
          g.gain.linearRampToValueAtTime(0.2, ctx.currentTime + i * 0.08 + 0.02);
          g.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + def.duration);
          osc.connect(g).connect(ctx.destination);
          osc.start(ctx.currentTime + i * 0.08);
          osc.stop(ctx.currentTime + def.duration + 0.1);
        });
      } else {
        // Single tone
        const osc = ctx.createOscillator();
        osc.type = def.type;
        osc.frequency.setValueAtTime(def.freq, ctx.currentTime);
        if (def.rampTo) osc.frequency.exponentialRampToValueAtTime(def.rampTo, ctx.currentTime + def.duration);
        osc.connect(gainNode);
        osc.start(ctx.currentTime);
        osc.stop(ctx.currentTime + def.duration);
      }
    } catch (e) { console.warn('Audio play failed:', e); }
  }, [audioEnabled, getAudioCtx]);

  const toggleAudio = useCallback(() => {
    setAudioEnabled(prev => {
      const next = !prev;
      try { localStorage.setItem('sensory_audio', String(next)); } catch {}
      return next;
    });
  }, []);

  const toggleVisuals = useCallback(() => {
    setVisualsEnabled(prev => {
      const next = !prev;
      try { localStorage.setItem('sensory_visuals', String(next)); } catch {}
      return next;
    });
  }, []);

  // Cleanup
  useEffect(() => {
    return () => {
      if (audioCtxRef.current) audioCtxRef.current.close();
    };
  }, []);

  return (
    <SensoryContext.Provider value={{ audioEnabled, visualsEnabled, playSound, toggleAudio, toggleVisuals }}>
      {children}
    </SensoryContext.Provider>
  );
}

export function useSensory() {
  const ctx = useContext(SensoryContext);
  if (!ctx) throw new Error('useSensory must be used within SensoryProvider');
  return ctx;
}

export default SensoryContext;
