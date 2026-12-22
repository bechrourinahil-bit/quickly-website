import React, { useState } from 'react';
import { Panel, FieldLabel, TextInput, SegmentedTabs } from '../../components/ToolUI';

type Mode = 'diff' | 'add' | 'convert';

function pad(n: number) {
  return String(n).padStart(2, '0');
}

function parseTimeToMinutes(t: string): number {
  const [h, m] = t.split(':').map(Number);
  return (h || 0) * 60 + (m || 0);
}

export const TimeCalculator: React.FC = () => {
  const [mode, setMode] = useState<Mode>('diff');

  // Mode 1: difference between two times
  const [startTime, setStartTime] = useState('09:15');
  const [endTime, setEndTime] = useState('17:45');
  const [breakMin, setBreakMin] = useState('45');

  // Mode 2: add/sub two durations
  const [h1, setH1] = useState('2');
  const [m1, setM1] = useState('35');
  const [h2, setH2] = useState('1');
  const [m2, setM2] = useState('50');
  const [op, setOp] = useState<'+' | '-'>('+');

  // Mode 3: convert units
  const [amount, setAmount] = useState('150');
  const [unit, setUnit] = useState<'s' | 'm' | 'h' | 'd'>('m');

  const diffMinutes = (() => {
    let d = parseTimeToMinutes(endTime) - parseTimeToMinutes(startTime);
    if (d < 0) d += 24 * 60;
    return Math.max(0, d - (parseInt(breakMin || '0', 10) || 0));
  })();

  const totalDurMin = (() => {
    const a = (parseInt(h1 || '0', 10) || 0) * 60 + (parseInt(m1 || '0', 10) || 0);
    const b = (parseInt(h2 || '0', 10) || 0) * 60 + (parseInt(m2 || '0', 10) || 0);
    return op === '+' ? a + b : a - b;
  })();

  const totalSeconds = (() => {
    const v = Number(amount) || 0;
    if (unit === 's') return v;
    if (unit === 'm') return v * 60;
    if (unit === 'h') return v * 3600;
    return v * 86400;
  })();

  return (
    <div className="max-w-2xl space-y-6">
      <SegmentedTabs<Mode>
        value={mode}
        onChange={setMode}
        options={[
          { value: 'diff', label: 'Écart entre 2 heures' },
          { value: 'add', label: 'Additionner / Soustraire' },
          { value: 'convert', label: 'Convertir une durée' },
        ]}
      />

      {mode === 'diff' && (
        <Panel className="p-6 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <FieldLabel htmlFor="tc-start">Heure de début</FieldLabel>
              <TextInput id="tc-start" type="time" value={startTime} onChange={(e) => setStartTime(e.target.value)} className="font-mono" />
            </div>
            <div>
              <FieldLabel htmlFor="tc-end">Heure de fin</FieldLabel>
              <TextInput id="tc-end" type="time" value={endTime} onChange={(e) => setEndTime(e.target.value)} className="font-mono" />
            </div>
            <div>
              <FieldLabel htmlFor="tc-break">Pause (min)</FieldLabel>
              <TextInput id="tc-break" type="number" min="0" value={breakMin} onChange={(e) => setBreakMin(e.target.value)} className="font-mono tabular-nums" />
            </div>
          </div>

          <div className="pt-5 border-t border-slate-100 dark:border-slate-800 grid grid-cols-2 sm:grid-cols-3 gap-4">
            <div>
              <div className="text-xs text-slate-500">Durée nette</div>
              <div className="font-mono text-2xl font-semibold text-violet-600 dark:text-violet-400 tabular-nums mt-0.5">
                {Math.floor(diffMinutes / 60)}h {pad(diffMinutes % 60)}
              </div>
            </div>
            <div>
              <div className="text-xs text-slate-500">En heures décimales</div>
              <div className="font-mono text-2xl font-semibold text-slate-900 dark:text-white tabular-nums mt-0.5">
                {(diffMinutes / 60).toFixed(2)} h
              </div>
            </div>
            <div>
              <div className="text-xs text-slate-500">Total minutes</div>
              <div className="font-mono text-2xl font-semibold text-slate-900 dark:text-white tabular-nums mt-0.5">
                {diffMinutes} min
              </div>
            </div>
          </div>
        </Panel>
      )}

      {mode === 'add' && (
        <Panel className="p-6 space-y-5">
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 items-end">
            <div>
              <FieldLabel>Heures 1</FieldLabel>
              <TextInput type="number" min="0" value={h1} onChange={(e) => setH1(e.target.value)} className="font-mono tabular-nums" />
            </div>
            <div>
              <FieldLabel>Minutes 1</FieldLabel>
              <TextInput type="number" min="0" value={m1} onChange={(e) => setM1(e.target.value)} className="font-mono tabular-nums" />
            </div>
            <div className="col-span-2 sm:col-span-1 flex justify-center">
              <SegmentedTabs<'+' | '-'>
                value={op}
                onChange={setOp}
                options={[
                  { value: '+', label: '+' },
                  { value: '-', label: '−' },
                ]}
              />
            </div>
            <div>
              <FieldLabel>Heures 2</FieldLabel>
              <TextInput type="number" min="0" value={h2} onChange={(e) => setH2(e.target.value)} className="font-mono tabular-nums" />
            </div>
            <div>
              <FieldLabel>Minutes 2</FieldLabel>
              <TextInput type="number" min="0" value={m2} onChange={(e) => setM2(e.target.value)} className="font-mono tabular-nums" />
            </div>
          </div>

          <div className="pt-5 border-t border-slate-100 dark:border-slate-800">
            <div className="text-xs text-slate-500">Résultat</div>
            <div className="font-mono text-3xl font-semibold text-violet-600 dark:text-violet-400 tabular-nums mt-0.5">
              {totalDurMin < 0 ? '−' : ''}
              {Math.floor(Math.abs(totalDurMin) / 60)}h {pad(Math.abs(totalDurMin) % 60)}
            </div>
            <div className="text-xs text-slate-400 font-mono tabular-nums mt-1">
              Soit {totalDurMin} minutes ({(totalDurMin / 60).toFixed(2)} h)
            </div>
          </div>
        </Panel>
      )}

      {mode === 'convert' && (
        <Panel className="p-6 space-y-5">
          <div className="flex flex-wrap gap-3 items-end">
            <div className="w-40">
              <FieldLabel htmlFor="tc-amt">Valeur</FieldLabel>
              <TextInput id="tc-amt" type="number" value={amount} onChange={(e) => setAmount(e.target.value)} className="font-mono tabular-nums" />
            </div>
            <SegmentedTabs<'s' | 'm' | 'h' | 'd'>
              value={unit}
              onChange={setUnit}
              options={[
                { value: 's', label: 'Secondes' },
                { value: 'm', label: 'Minutes' },
                { value: 'h', label: 'Heures' },
                { value: 'd', label: 'Jours' },
              ]}
            />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
            {[
              { label: 'Secondes', val: totalSeconds },
              { label: 'Minutes', val: totalSeconds / 60 },
              { label: 'Heures', val: totalSeconds / 3600 },
              { label: 'Jours', val: totalSeconds / 86400 },
            ].map((item) => (
              <div key={item.label} className="p-3 rounded-lg bg-slate-50 dark:bg-[#0D111A]">
                <div className="text-xs text-slate-500">{item.label}</div>
                <div className="font-mono text-lg font-semibold text-slate-900 dark:text-white tabular-nums mt-0.5">
                  {item.val.toLocaleString('fr-FR', { maximumFractionDigits: 4 })}
                </div>
              </div>
            ))}
          </div>
        </Panel>
      )}
    </div>
  );
};
