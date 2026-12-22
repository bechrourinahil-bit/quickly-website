import React, { useEffect, useRef, useState } from 'react';
import { Play, Pause, Flag, RotateCcw } from 'lucide-react';
import { Panel, PrimaryButton, SecondaryButton } from '../../components/ToolUI';

interface Lap {
  index: number;
  total: number;
  split: number;
}

function formatMs(ms: number): string {
  const totalCs = Math.floor(ms / 10);
  const cs = totalCs % 100;
  const totalSec = Math.floor(totalCs / 100);
  const sec = totalSec % 60;
  const min = Math.floor(totalSec / 60) % 60;
  const hr = Math.floor(totalSec / 3600);
  const pad = (n: number) => String(n).padStart(2, '0');
  return hr > 0
    ? `${pad(hr)}:${pad(min)}:${pad(sec)}.${pad(cs)}`
    : `${pad(min)}:${pad(sec)}.${pad(cs)}`;
}

export const StopwatchTool: React.FC = () => {
  const [elapsed, setElapsed] = useState(0);
  const [running, setRunning] = useState(false);
  const [laps, setLaps] = useState<Lap[]>([]);
  const startRef = useRef<number>(0);
  const accumulatedRef = useRef<number>(0);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    if (!running) {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      return;
    }
    startRef.current = performance.now() - accumulatedRef.current;
    const tick = () => {
      const next = performance.now() - startRef.current;
      accumulatedRef.current = next;
      setElapsed(next);
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [running]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'BUTTON' || tag === 'SELECT') return;
      if (e.code === 'Space') {
        e.preventDefault();
        setRunning((r) => !r);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const toggle = () => setRunning((r) => !r);

  const reset = () => {
    setRunning(false);
    accumulatedRef.current = 0;
    setElapsed(0);
    setLaps([]);
  };

  const addLap = () => {
    if (elapsed === 0) return;
    setLaps((prev) => {
      const lastTotal = prev.length > 0 ? prev[0].total : 0;
      return [{ index: prev.length + 1, total: elapsed, split: elapsed - lastTotal }, ...prev];
    });
  };

  const splits = laps.map((l) => l.split);
  const bestSplit = laps.length >= 2 ? Math.min(...splits) : null;
  const worstSplit = laps.length >= 2 ? Math.max(...splits) : null;

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <Panel className="p-8 sm:p-12 text-center space-y-8">
        <div className="font-mono text-5xl sm:text-7xl font-semibold tracking-tight text-slate-950 dark:text-white tabular-nums">
          {formatMs(elapsed)}
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3">
          <PrimaryButton onClick={toggle} className="px-6 py-2.5 text-sm">
            {running ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            {running ? 'Pause' : elapsed > 0 ? 'Reprendre' : 'Démarrer'}
          </PrimaryButton>
          <SecondaryButton onClick={addLap} disabled={!running && elapsed === 0}>
            <Flag className="w-4 h-4" />
            Tour
          </SecondaryButton>
          <SecondaryButton onClick={reset} disabled={elapsed === 0 && laps.length === 0}>
            <RotateCcw className="w-4 h-4" />
            Réinitialiser
          </SecondaryButton>
        </div>
      </Panel>

      {laps.length > 0 && (
        <Panel className="p-5">
          <div className="flex items-center justify-between text-xs font-medium text-slate-400 pb-2.5 border-b border-slate-100 dark:border-slate-800">
            <span>Tour</span>
            <span>Temps du tour</span>
            <span>Total</span>
          </div>
          <div className="divide-y divide-slate-100 dark:divide-slate-800/80 max-h-80 overflow-y-auto">
            {laps.map((lap) => {
              const isBest = bestSplit !== null && lap.split === bestSplit;
              const isWorst = worstSplit !== null && lap.split === worstSplit;
              return (
                <div key={lap.index} className="flex items-center justify-between py-2.5 font-mono text-sm tabular-nums">
                  <span className="text-slate-500">
                    Tour {lap.index}
                    {isBest && <span className="ml-2 text-xs font-sans text-emerald-600 dark:text-emerald-400">Meilleur</span>}
                    {isWorst && <span className="ml-2 text-xs font-sans text-rose-600 dark:text-rose-400">Plus long</span>}
                  </span>
                  <span className="text-slate-900 dark:text-white">{formatMs(lap.split)}</span>
                  <span className="text-slate-500 dark:text-slate-400">{formatMs(lap.total)}</span>
                </div>
              );
            })}
          </div>
        </Panel>
      )}
    </div>
  );
};
