import React, { useEffect, useRef, useState } from 'react';
import { Play, Pause, RotateCcw } from 'lucide-react';
import { Panel, FieldLabel, TextInput, PrimaryButton, SecondaryButton } from '../../components/ToolUI';

const PRESETS = [
  { label: '1 min', seconds: 60 },
  { label: '5 min', seconds: 300 },
  { label: '10 min', seconds: 600 },
  { label: '15 min', seconds: 900 },
  { label: '25 min', seconds: 1500 },
  { label: '45 min', seconds: 2700 },
];

function formatSec(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const rem = s % 60;
  const pad = (n: number) => String(n).padStart(2, '0');
  return h > 0 ? `${pad(h)}:${pad(m)}:${pad(rem)}` : `${pad(m)}:${pad(rem)}`;
}

function playBeep() {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    [0, 0.25, 0.5].forEach((delay) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = 660;
      gain.gain.setValueAtTime(0.08, ctx.currentTime + delay);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + delay + 0.18);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime + delay);
      osc.stop(ctx.currentTime + delay + 0.2);
    });
    window.setTimeout(() => {
      ctx.close().catch(() => {});
    }, 1000);
  } catch {
    // ignore audio block
  }
}

export const TimerTool: React.FC = () => {
  const [totalSeconds, setTotalSeconds] = useState(300);
  const [remaining, setRemaining] = useState(300);
  const [running, setRunning] = useState(false);
  const [finished, setFinished] = useState(false);
  const [inputMin, setInputMin] = useState('5');
  const [inputSec, setInputSec] = useState('0');
  const intervalRef = useRef<number | null>(null);
  const endTimeRef = useRef<number>(0);

  useEffect(() => {
    if (!running) {
      if (intervalRef.current) clearInterval(intervalRef.current);
      return;
    }
    endTimeRef.current = Date.now() + remaining * 1000;
    intervalRef.current = window.setInterval(() => {
      const left = Math.max(0, Math.ceil((endTimeRef.current - Date.now()) / 1000));
      setRemaining(left);
      if (left <= 0) {
        if (intervalRef.current) clearInterval(intervalRef.current);
        setRunning(false);
        setFinished(true);
        playBeep();
      }
    }, 200);
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [running]);

  const applyDuration = (sec: number) => {
    setRunning(false);
    setFinished(false);
    const safe = Math.max(1, sec);
    setTotalSeconds(safe);
    setRemaining(safe);
    setInputMin(String(Math.floor(safe / 60)));
    setInputSec(String(safe % 60));
  };

  const applyCustom = (e: React.FormEvent) => {
    e.preventDefault();
    const m = Math.max(0, parseInt(inputMin || '0', 10) || 0);
    const s = Math.max(0, parseInt(inputSec || '0', 10) || 0);
    if (m === 0 && s === 0) return;
    applyDuration(m * 60 + s);
  };

  const progress = totalSeconds > 0 ? remaining / totalSeconds : 0;
  const radius = 92;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference * (1 - progress);

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <Panel className="p-8 sm:p-10 text-center space-y-7">
        <div className="flex flex-wrap justify-center gap-2">
          {PRESETS.map((p) => (
            <SecondaryButton
              key={p.seconds}
              onClick={() => applyDuration(p.seconds)}
              className="px-3 py-1.5 text-xs"
            >
              {p.label}
            </SecondaryButton>
          ))}
        </div>

        <div className="relative inline-flex items-center justify-center">
          <svg className="w-56 h-56 -rotate-90" viewBox="0 0 212 212">
            <circle
              cx="106"
              cy="106"
              r={radius}
              className="stroke-slate-200 dark:stroke-slate-800"
              strokeWidth="8"
              fill="none"
            />
            <circle
              cx="106"
              cy="106"
              r={radius}
              className={`transition-[stroke-dashoffset] duration-300 ${
                finished ? 'stroke-emerald-500' : 'stroke-violet-600'
              }`}
              strokeWidth="8"
              strokeLinecap="round"
              fill="none"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="font-mono text-4xl sm:text-5xl font-semibold text-slate-950 dark:text-white tabular-nums">
              {formatSec(remaining)}
            </span>
            {finished && (
              <span className="text-xs font-medium text-emerald-600 dark:text-emerald-400 mt-1">
                Temps écoulé
              </span>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3">
          <PrimaryButton
            onClick={() => {
              if (remaining === 0) {
                setRemaining(totalSeconds);
                setFinished(false);
              }
              setRunning((r) => !r);
            }}
            className="px-6 py-2.5"
          >
            {running ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            {running ? 'Pause' : remaining === 0 ? 'Relancer' : 'Démarrer'}
          </PrimaryButton>
          <SecondaryButton
            onClick={() => {
              setRunning(false);
              setFinished(false);
              setRemaining(totalSeconds);
            }}
          >
            <RotateCcw className="w-4 h-4" />
            Réinitialiser
          </SecondaryButton>
        </div>

        <form onSubmit={applyCustom} className="pt-5 border-t border-slate-100 dark:border-slate-800/80 flex flex-wrap items-end justify-center gap-3">
          <div className="w-24 text-left">
            <FieldLabel htmlFor="tm-min">Minutes</FieldLabel>
            <TextInput id="tm-min" type="number" min="0" value={inputMin} onChange={(e) => setInputMin(e.target.value)} className="font-mono tabular-nums" />
          </div>
          <div className="w-24 text-left">
            <FieldLabel htmlFor="tm-sec">Secondes</FieldLabel>
            <TextInput id="tm-sec" type="number" min="0" max="59" value={inputSec} onChange={(e) => setInputSec(e.target.value)} className="font-mono tabular-nums" />
          </div>
          <SecondaryButton type="submit">Appliquer</SecondaryButton>
        </form>
      </Panel>
    </div>
  );
};
