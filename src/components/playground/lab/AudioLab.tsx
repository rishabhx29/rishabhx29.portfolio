"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Pause, Play, Shuffle, Trash2, Volume2, VolumeX } from "lucide-react";
import {
  getAudioContext,
  getAudioMutedSnapshot,
  isAudioMuted,
  loadBuffer,
  playSound,
  setAudioMuted,
  subscribeAudioMuted,
} from "@/lib/audio";

type KitId = "lofi" | "8bit" | "mech";

const STEPS = 16;

// Verified sprite slices from src/components/ui/keyboard.tsx SOUND_DEFINES_DOWN.
const MECH_SLICES: readonly { label: string; offsetMs: number; durationMs: number; rate: number }[] = [
  { label: "SPC", offsetMs: 33857, durationMs: 100, rate: 0.72 },
  { label: "ENT", offsetMs: 26703, durationMs: 100, rate: 0.96 },
  { label: "BKS", offsetMs: 13765, durationMs: 101, rate: 1.24 },
  { label: "ESC", offsetMs: 9069, durationMs: 115, rate: 1.48 },
];

const KIT_LABELS: Record<KitId, readonly string[]> = {
  lofi: ["KICK", "SNARE", "HAT", "CHORD"],
  "8bit": ["PULSE", "NOISE", "BLIP", "ARP"],
  mech: MECH_SLICES.map((s) => s.label),
};

const STARTER_PATTERN: readonly (readonly boolean[])[] = [
  [true, false, false, false, false, false, true, false, true, false, false, false, false, false, false, false],
  [false, false, false, false, true, false, false, false, false, false, false, false, true, false, false, false],
  [true, false, true, false, true, false, true, true, true, false, true, false, true, false, true, false],
  [true, false, false, false, false, false, false, false, false, false, true, false, false, false, false, false],
];

const CHORD_ROOTS = [220, 261.63, 196, 174.61]; // Am, C, G, F warmth

function formatClock(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return "0:00";
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, "0")}`;
}

export function AudioLab() {
  const muted = useSyncExternalStore(subscribeAudioMuted, getAudioMutedSnapshot, () => false);

  // Sequencer state
  const [grid, setGrid] = useState<boolean[][]>(() => STARTER_PATTERN.map((row) => [...row]));
  const [kit, setKit] = useState<KitId>("lofi");
  const [bpm, setBpm] = useState(98);
  const [playing, setPlaying] = useState(false);
  const [step, setStep] = useState(-1);

  const gridRef = useRef(grid);
  const kitRef = useRef(kit);
  const bpmRef = useRef(bpm);
  const stepRef = useRef(0);
  const noiseBufferRef = useRef<AudioBuffer | null>(null);
  const busRef = useRef<{ gain: GainNode; analyser: AnalyserNode } | null>(null);
  const scopeRef = useRef<HTMLCanvasElement>(null);
  const scopeDataRef = useRef<Uint8Array<ArrayBuffer> | null>(null);

  // Vinyl radio state
  const audioElRef = useRef<HTMLAudioElement>(null);
  const [vinylPlaying, setVinylPlaying] = useState(false);
  const [vinylTime, setVinylTime] = useState(0);
  const [vinylDuration, setVinylDuration] = useState(0);

  useEffect(() => {
    gridRef.current = grid;
  }, [grid]);
  useEffect(() => {
    kitRef.current = kit;
    if (kit === "mech") {
      loadBuffer("/sounds/sound.ogg").catch(() => {});
    }
  }, [kit]);
  useEffect(() => {
    bpmRef.current = bpm;
  }, [bpm]);

  // Keep <audio> element synchronized with the site's global mute switch.
  useEffect(() => {
    const el = audioElRef.current;
    if (!el) return;
    el.muted = muted;
  }, [muted]);

  const ensureBus = useCallback(() => {
    const ctx = getAudioContext();
    if (ctx.state === "suspended") {
      void ctx.resume();
    }
    if (!busRef.current) {
      const gain = ctx.createGain();
      gain.gain.value = 0.55;
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 256;
      gain.connect(analyser);
      analyser.connect(ctx.destination);
      busRef.current = { gain, analyser };
      scopeDataRef.current = new Uint8Array(new ArrayBuffer(analyser.frequencyBinCount));
    }
    if (!noiseBufferRef.current) {
      const len = Math.floor(ctx.sampleRate * 0.25);
      const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
      noiseBufferRef.current = buffer;
    }
    return { ctx, dest: busRef.current.gain, noise: noiseBufferRef.current };
  }, []);

  const triggerTrack = useCallback(
    (track: number, stepIndex: number) => {
      if (isAudioMuted()) return;
      const activeKit = kitRef.current;

      if (activeKit === "mech") {
        const slice = MECH_SLICES[track];
        void playSound("/sounds/sound.ogg", {
          offsetMs: slice.offsetMs,
          durationMs: slice.durationMs,
          playbackRate: slice.rate,
          volume: 0.9,
        });
        return;
      }

      const { ctx, dest, noise } = ensureBus();
      const now = ctx.currentTime;

      if (activeKit === "8bit") {
        if (track === 0) {
          const osc = ctx.createOscillator();
          const g = ctx.createGain();
          osc.type = "square";
          osc.frequency.setValueAtTime(175, now);
          osc.frequency.exponentialRampToValueAtTime(48, now + 0.09);
          g.gain.setValueAtTime(0.24, now);
          g.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
          osc.connect(g).connect(dest);
          osc.start(now);
          osc.stop(now + 0.12);
        } else if (track === 1) {
          const src = ctx.createBufferSource();
          src.buffer = noise;
          const hp = ctx.createBiquadFilter();
          hp.type = "bandpass";
          hp.frequency.value = 1800;
          const g = ctx.createGain();
          g.gain.setValueAtTime(0.22, now);
          g.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
          src.connect(hp).connect(g).connect(dest);
          src.start(now);
          src.stop(now + 0.1);
        } else if (track === 2) {
          const osc = ctx.createOscillator();
          const g = ctx.createGain();
          osc.type = "triangle";
          osc.frequency.setValueAtTime(1480, now);
          osc.frequency.exponentialRampToValueAtTime(740, now + 0.04);
          g.gain.setValueAtTime(0.14, now);
          g.gain.exponentialRampToValueAtTime(0.001, now + 0.045);
          osc.connect(g).connect(dest);
          osc.start(now);
          osc.stop(now + 0.05);
        } else {
          const root = CHORD_ROOTS[Math.floor(stepIndex / 4) % CHORD_ROOTS.length];
          [1, 1.25, 1.5].forEach((ratio, idx) => {
            const osc = ctx.createOscillator();
            const g = ctx.createGain();
            osc.type = "square";
            const t = now + idx * 0.045;
            osc.frequency.setValueAtTime(root * ratio, t);
            g.gain.setValueAtTime(0.08, t);
            g.gain.exponentialRampToValueAtTime(0.001, t + 0.14);
            osc.connect(g).connect(dest);
            osc.start(t);
            osc.stop(t + 0.16);
          });
        }
        return;
      }

      // Lo-fi kit: warm thump, brushed snare, soft hat, mellow electric chord.
      if (track === 0) {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(132, now);
        osc.frequency.exponentialRampToValueAtTime(42, now + 0.16);
        g.gain.setValueAtTime(0.6, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
        osc.connect(g).connect(dest);
        osc.start(now);
        osc.stop(now + 0.23);
      } else if (track === 1) {
        const src = ctx.createBufferSource();
        src.buffer = noise;
        const filter = ctx.createBiquadFilter();
        filter.type = "bandpass";
        filter.frequency.value = 1200;
        filter.Q.value = 0.8;
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.26, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.13);
        src.connect(filter).connect(g).connect(dest);
        src.start(now);
        src.stop(now + 0.14);
      } else if (track === 2) {
        const src = ctx.createBufferSource();
        src.buffer = noise;
        const hp = ctx.createBiquadFilter();
        hp.type = "highpass";
        hp.frequency.value = 6200;
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.11, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.045);
        src.connect(hp).connect(g).connect(dest);
        src.start(now);
        src.stop(now + 0.05);
      } else {
        const root = CHORD_ROOTS[Math.floor(stepIndex / 4) % CHORD_ROOTS.length];
        const lp = ctx.createBiquadFilter();
        lp.type = "lowpass";
        lp.frequency.value = 900;
        lp.connect(dest);
        [1, 1.2, 1.5].forEach((ratio) => {
          const osc = ctx.createOscillator();
          const g = ctx.createGain();
          osc.type = "triangle";
          osc.frequency.setValueAtTime(root * ratio, now);
          g.gain.setValueAtTime(0.001, now);
          g.gain.linearRampToValueAtTime(0.11, now + 0.025);
          g.gain.exponentialRampToValueAtTime(0.001, now + 0.48);
          osc.connect(g).connect(lp);
          osc.start(now);
          osc.stop(now + 0.5);
        });
      }
    },
    [ensureBus],
  );

  // Sequencer timer loop
  useEffect(() => {
    if (!playing) {
      stepRef.current = 0;
      return;
    }

    let timeoutId = 0;
    let active = true;

    const tick = () => {
      if (!active) return;
      const currentStep = stepRef.current;
      setStep(currentStep);
      const rows = gridRef.current;
      for (let t = 0; t < rows.length; t++) {
        if (rows[t][currentStep]) triggerTrack(t, currentStep);
      }
      stepRef.current = (currentStep + 1) % STEPS;
      const sixteenthMs = (60 / bpmRef.current / 4) * 1000;
      timeoutId = window.setTimeout(tick, sixteenthMs);
    };

    tick();

    return () => {
      active = false;
      window.clearTimeout(timeoutId);
    };
  }, [playing, triggerTrack]);

  // Mini live waveform scope
  useEffect(() => {
    const canvas = scopeRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rafId = 0;
    const draw = () => {
      rafId = window.requestAnimationFrame(draw);
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      const isDark = document.documentElement.classList.contains("dark");
      ctx.strokeStyle = isDark ? "rgba(212, 212, 216, 0.72)" : "rgba(46, 42, 37, 0.65)";
      ctx.lineWidth = 1.4;
      ctx.beginPath();

      const analyser = busRef.current?.analyser;
      const data = scopeDataRef.current;
      if (analyser && data && playing && kitRef.current !== "mech") {
        analyser.getByteTimeDomainData(data);
        const sliceW = w / data.length;
        for (let i = 0; i < data.length; i++) {
          const v = data[i] / 128 - 1;
          const y = h * 0.5 + v * h * 0.44;
          if (i === 0) ctx.moveTo(0, y);
          else ctx.lineTo(i * sliceW, y);
        }
      } else {
        // Gentle idle hairline with subtle pulse when Mech Keys is stepping.
        const amp = playing && step >= 0 ? 4 : 0.7;
        for (let x = 0; x <= w; x += 4) {
          const y = h * 0.5 + Math.sin(x * 0.14 + step * 1.4) * amp * Math.sin((x / w) * Math.PI);
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
      }
      ctx.stroke();
    };
    draw();
    return () => window.cancelAnimationFrame(rafId);
  }, [playing, step]);

  // Cleanup vinyl audio element on unmount
  useEffect(() => {
    const el = audioElRef.current;
    return () => {
      if (el) {
        el.pause();
      }
    };
  }, []);

  const toggleCell = (track: number, col: number) => {
    setGrid((prev) => {
      const next = prev.map((row) => [...row]);
      next[track][col] = !next[track][col];
      if (next[track][col] && !playing) {
        triggerTrack(track, col);
      }
      return next;
    });
  };

  const handleRandomize = () => {
    setGrid([
      Array.from({ length: STEPS }, (_, i) => i === 0 || (i % 4 === 2 && Math.random() < 0.35) || (i === 8 && Math.random() < 0.85)),
      Array.from({ length: STEPS }, (_, i) => i === 4 || i === 12 || (i === 15 && Math.random() < 0.25)),
      Array.from({ length: STEPS }, (_, i) => (i % 2 === 0 ? Math.random() < 0.82 : Math.random() < 0.25)),
      Array.from({ length: STEPS }, (_, i) => i === 0 || (i % 4 === 0 && Math.random() < 0.45) || (i === 10 && Math.random() < 0.55)),
    ]);
  };

  const handleClear = () => {
    setGrid(Array.from({ length: 4 }, () => Array.from({ length: STEPS }, () => false)));
  };

  const toggleVinyl = async () => {
    const el = audioElRef.current;
    if (!el) return;
    if (vinylPlaying) {
      el.pause();
      setVinylPlaying(false);
    } else {
      el.volume = 0.38;
      el.muted = isAudioMuted();
      try {
        await el.play();
        setVinylPlaying(true);
      } catch {
        setVinylPlaying(false);
      }
    }
  };

  const labels = KIT_LABELS[kit];

  return (
    <div className="grid gap-6 overflow-hidden rounded-[12px] border border-black/[0.08] bg-[var(--surface-bg)] p-4 dark:border-white/[0.09] sm:p-5 lg:grid-cols-[minmax(0,1fr)_184px] lg:items-center">
      {/* Left: 4-track x 16-step Pocket Sequencer */}
      <div className="min-w-0 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Sound kit">
            {(
              [
                { id: "lofi", label: "Lo-Fi" },
                { id: "8bit", label: "8-Bit" },
                { id: "mech", label: "Mech Keys" },
              ] as const
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                aria-pressed={kit === item.id}
                onClick={() => setKit(item.id)}
                className={`rounded-full border px-2.5 py-1 font-mono text-[10px] tracking-[0.06em] transition-colors ${
                  kit === item.id
                    ? "border-zinc-900 bg-zinc-900 font-medium text-zinc-50 dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-950"
                    : "border-black/[0.1] text-zinc-600 hover:border-black/25 hover:text-zinc-900 dark:border-white/[0.1] dark:text-zinc-400 dark:hover:border-white/25 dark:hover:text-zinc-100"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            {muted && (
              <button
                type="button"
                onClick={() => setAudioMuted(false)}
                className="inline-flex items-center gap-1 rounded-full border border-black/[0.16] bg-black/[0.04] px-2.5 py-1 font-mono text-[9px] tracking-[0.08em] text-zinc-700 dark:border-white/[0.16] dark:bg-white/[0.06] dark:text-zinc-200"
              >
                <VolumeX className="h-3 w-3" aria-hidden="true" />
                Muted · unmute
              </button>
            )}
            <canvas
              ref={scopeRef}
              width={92}
              height={24}
              aria-hidden="true"
              className="hidden h-6 w-[92px] sm:block"
            />
          </div>
        </div>

        {/* Step Matrix */}
        <div className="overflow-x-auto pb-1">
          <div className="min-w-[540px] space-y-2">
            {grid.map((row, trackIdx) => (
              <div key={trackIdx} className="grid grid-cols-[54px_repeat(16,minmax(0,1fr))] items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => triggerTrack(trackIdx, 0)}
                  className="text-left font-mono text-[9px] font-medium tracking-[0.1em] text-zinc-500 transition-colors hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-100"
                >
                  {labels[trackIdx]}
                </button>
                {row.map((active, colIdx) => {
                  const isHead = playing && step === colIdx;
                  const beatStart = colIdx % 4 === 0 && colIdx > 0;
                  return (
                    <button
                      key={colIdx}
                      type="button"
                      aria-label={`${labels[trackIdx]} step ${colIdx + 1}`}
                      aria-pressed={active}
                      onClick={() => toggleCell(trackIdx, colIdx)}
                      className={`h-7 min-w-[24px] rounded-[4px] border transition-[background-color,border-color,transform] duration-100 active:scale-90 ${
                        beatStart ? "ml-1" : ""
                      } ${
                        active
                          ? isHead
                            ? "border-[#8f4426] bg-[#8f4426] dark:border-[#d08962] dark:bg-[#d08962]"
                            : "border-zinc-800 bg-zinc-800 dark:border-zinc-200 dark:bg-zinc-200"
                          : isHead
                            ? "border-zinc-500/70 bg-black/[0.09] dark:border-zinc-400/70 dark:bg-white/[0.14]"
                            : colIdx % 4 === 0
                              ? "border-black/[0.12] bg-black/[0.035] hover:border-black/25 dark:border-white/[0.12] dark:bg-white/[0.045] dark:hover:border-white/25"
                              : "border-black/[0.07] bg-transparent hover:border-black/20 dark:border-white/[0.07] dark:hover:border-white/20"
                      }`}
                    />
                  );
                })}
              </div>
            ))}
          </div>
        </div>

        {/* Transport & BPM */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                if (playing) {
                  setPlaying(false);
                  setStep(-1);
                } else {
                  if (kit !== "mech") ensureBus();
                  setPlaying(true);
                }
              }}
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 font-mono text-[10px] font-medium tracking-[0.06em] transition-colors ${
                playing
                  ? "bg-[#8f4426] text-[#fdfbf7] hover:bg-[#7c3a20] dark:bg-[#d08962] dark:text-zinc-950"
                  : "bg-zinc-900 text-zinc-50 hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-white"
              }`}
            >
              {playing ? <Pause className="h-3 w-3" aria-hidden="true" /> : <Play className="h-3 w-3" aria-hidden="true" />}
              {playing ? "Stop" : "Play"}
            </button>

            <button
              type="button"
              onClick={handleRandomize}
              className="inline-flex items-center gap-1 rounded-full border border-black/[0.11] px-2.5 py-1 font-mono text-[10px] tracking-[0.05em] text-zinc-600 transition-colors hover:border-black/25 hover:text-zinc-900 dark:border-white/[0.11] dark:text-zinc-300 dark:hover:border-white/25"
            >
              <Shuffle className="h-3 w-3" aria-hidden="true" />
              Shuffle
            </button>

            <button
              type="button"
              onClick={handleClear}
              className="inline-flex items-center gap-1 rounded-full border border-black/[0.11] px-2.5 py-1 font-mono text-[10px] tracking-[0.05em] text-zinc-500 transition-colors hover:border-black/25 hover:text-zinc-900 dark:border-white/[0.11] dark:text-zinc-400 dark:hover:border-white/25"
            >
              <Trash2 className="h-3 w-3" aria-hidden="true" />
              Clear
            </button>
          </div>

          <label className="flex items-center gap-2.5 font-mono text-[10px] tabular-nums tracking-[0.08em] text-zinc-500 dark:text-zinc-400">
            <span>{bpm} bpm</span>
            <input
              type="range"
              min={72}
              max={148}
              value={bpm}
              onChange={(e) => setBpm(Number(e.target.value))}
              aria-label="Tempo in BPM"
              className="h-1 w-24 cursor-pointer accent-zinc-900 dark:accent-zinc-100"
            />
          </label>
        </div>
      </div>

      {/* Right: Spinning Vinyl Desk Radio */}
      <div className="flex min-w-0 flex-col items-center gap-3.5 border-t border-dashed border-black/[0.12] pt-5 text-center dark:border-white/[0.12] sm:flex-row sm:text-left lg:flex-col lg:border-l lg:border-t-0 lg:pl-5 lg:pt-0 lg:text-center">
        <audio
          ref={audioElRef}
          src="/sounds/flying.mp3"
          loop
          preload="metadata"
          onTimeUpdate={(e) => setVinylTime(e.currentTarget.currentTime)}
          onLoadedMetadata={(e) => setVinylDuration(e.currentTarget.duration)}
        />

        <button
          type="button"
          onClick={() => void toggleVinyl()}
          aria-label={vinylPlaying ? "Pause Flying vinyl track" : "Play Flying vinyl track"}
          className="group relative h-[112px] w-[112px] shrink-0 cursor-pointer select-none focus:outline-none focus-visible:ring-2 focus-visible:ring-zinc-500"
        >
          {/* Vinyl platter */}
          <div
            aria-hidden="true"
            className="absolute inset-0 rounded-full border border-black/40 bg-[#141416] shadow-[0_14px_28px_rgba(20,16,12,0.22)] transition-transform dark:border-white/15 dark:shadow-[0_14px_30px_rgba(0,0,0,0.55)]"
            style={{
              animation: "field-orbit 5.2s linear infinite",
              animationPlayState: vinylPlaying ? "running" : "paused",
            }}
          >
            {/* Concentric vinyl grooves & center label */}
            <svg viewBox="0 0 120 120" className="h-full w-full" aria-hidden="true">
              <circle cx="60" cy="60" r="54" fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="0.7" />
              <circle cx="60" cy="60" r="48" fill="none" stroke="rgba(255,255,255,0.07)" strokeWidth="0.7" />
              <circle cx="60" cy="60" r="42" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="0.7" />
              <circle cx="60" cy="60" r="36" fill="none" stroke="rgba(255,255,255,0.07)" strokeWidth="0.7" />
              <circle cx="60" cy="60" r="30" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="0.7" />
              {/* Diagonal light reflection */}
              <path d="M18 42 A48 48 0 0 1 42 18 L52 38 A22 22 0 0 0 38 52 Z" fill="rgba(255,255,255,0.06)" />
              <path d="M102 78 A48 48 0 0 1 78 102 L68 82 A22 22 0 0 0 82 68 Z" fill="rgba(255,255,255,0.05)" />
              <circle cx="60" cy="60" r="23" fill="#f0ebe2" stroke="rgba(161,108,82,0.4)" strokeWidth="1" />
              <text x="60" y="51" textAnchor="middle" fill="#2e2a25" fontSize="5.4" fontWeight="600" letterSpacing="0.8">
                FLYING
              </text>
              <circle cx="60" cy="60" r="3.2" fill="#141416" />
              <text x="60" y="72" textAnchor="middle" fill="#2e2a25" fontSize="5.4" fontWeight="600" letterSpacing="0.8">
                SIDE A
              </text>
            </svg>
          </div>

          {/* Pivoting tonearm */}
          <svg
            viewBox="0 0 126 126"
            className="pointer-events-none absolute -right-2 -top-2 h-[112px] w-[112px] transition-transform duration-500 ease-out"
            style={{
              transformOrigin: "106px 20px",
              transform: vinylPlaying ? "rotate(18deg)" : "rotate(-8deg)",
            }}
            aria-hidden="true"
          >
            <circle cx="106" cy="20" r="7" fill="#78716c" stroke="#18181b" strokeWidth="1.5" />
            <line x1="106" y1="20" x2="88" y2="76" stroke="#d6d3d1" strokeWidth="2.4" strokeLinecap="round" />
            <rect x="82" y="72" width="8" height="12" rx="1.5" transform="rotate(18 86 78)" fill="#8f4426" />
          </svg>
        </button>

        <div className="w-full min-w-0 flex-1 space-y-2">
          <div>
            <p className="font-mono text-[9px] tracking-[0.12em] text-zinc-400 dark:text-zinc-500">
              loop · desk radio
            </p>
            <p className="mt-0.5 text-[15px] font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
              Flying
            </p>
            <p className="font-mono text-[9px] tabular-nums tracking-[0.06em] text-zinc-500 dark:text-zinc-400">
              {formatClock(vinylTime)} / {formatClock(vinylDuration)}
            </p>
          </div>

          <div className="h-[2px] w-full overflow-hidden rounded-full bg-black/[0.08] dark:bg-white/[0.1]">
            <div
              className="h-full rounded-full bg-zinc-800 transition-[width] duration-150 dark:bg-zinc-200"
              style={{ width: vinylDuration > 0 ? `${Math.min(100, (vinylTime / vinylDuration) * 100)}%` : "0%" }}
            />
          </div>

          <div className="flex items-center justify-center gap-2 sm:justify-start lg:justify-center">
            <button
              type="button"
              onClick={() => void toggleVinyl()}
              className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-black/[0.12] px-3 py-1 font-mono text-[10px] tracking-[0.05em] text-zinc-800 transition-colors hover:border-black/30 hover:text-zinc-950 dark:border-white/[0.12] dark:text-zinc-200 dark:hover:border-white/30"
            >
              {vinylPlaying ? <Pause className="h-3 w-3" aria-hidden="true" /> : <Play className="h-3 w-3" aria-hidden="true" />}
              {vinylPlaying ? "Pause" : "Play track"}
            </button>
            <button
              type="button"
              onClick={() => setAudioMuted(!muted)}
              aria-label={muted ? "Unmute audio" : "Mute audio"}
              className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-black/[0.12] text-zinc-500 transition-colors hover:text-zinc-900 dark:border-white/[0.12] dark:text-zinc-400 dark:hover:text-zinc-100"
            >
              {muted ? <VolumeX className="h-3.5 w-3.5" aria-hidden="true" /> : <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
