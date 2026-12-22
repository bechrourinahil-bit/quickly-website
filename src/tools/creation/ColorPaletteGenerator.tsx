import React, { useState } from 'react';
import { RefreshCw, Lock, Unlock } from 'lucide-react';
import { useCopyToClipboard } from '../../hooks/useLocalStorage';
import { Panel, PrimaryButton, CopyActionButton, SegmentedTabs } from '../../components/ToolUI';

type Harmony = 'analogues' | 'complementaire' | 'triadique' | 'mono' | 'pastel';

interface Swatch {
  hex: string;
  locked: boolean;
}

function hslToHex(h: number, s: number, l: number): string {
  const hue = ((h % 360) + 360) % 360;
  const sat = Math.max(0, Math.min(100, s)) / 100;
  const lig = Math.max(0, Math.min(100, l)) / 100;
  const a = sat * Math.min(lig, 1 - lig);
  const f = (n: number) => {
    const k = (n + hue / 30) % 12;
    const color = lig - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
    return Math.round(255 * color).toString(16).padStart(2, '0');
  };
  return `#${f(0)}${f(8)}${f(4)}`.toUpperCase();
}

function isLight(hex: string): boolean {
  const clean = hex.replace('#', '');
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return (r * 299 + g * 587 + b * 114) / 1000 > 145;
}

function buildHarmony(harmony: Harmony): string[] {
  const baseH = Math.floor(Math.random() * 360);
  switch (harmony) {
    case 'analogues':
      return [
        hslToHex(baseH - 40, 68, 46),
        hslToHex(baseH - 20, 72, 54),
        hslToHex(baseH, 76, 56),
        hslToHex(baseH + 22, 72, 62),
        hslToHex(baseH + 44, 68, 72),
      ];
    case 'complementaire':
      return [
        hslToHex(baseH, 74, 34),
        hslToHex(baseH, 74, 52),
        hslToHex(baseH, 55, 86),
        hslToHex(baseH + 180, 70, 56),
        hslToHex(baseH + 180, 72, 38),
      ];
    case 'triadique':
      return [
        hslToHex(baseH, 72, 48),
        hslToHex(baseH, 60, 72),
        hslToHex(baseH + 120, 65, 50),
        hslToHex(baseH + 240, 68, 52),
        hslToHex(baseH + 240, 55, 22),
      ];
    case 'mono':
      return [
        hslToHex(baseH, 68, 18),
        hslToHex(baseH, 65, 34),
        hslToHex(baseH, 68, 50),
        hslToHex(baseH, 62, 68),
        hslToHex(baseH, 58, 86),
      ];
    case 'pastel':
      return [0, 35, 110, 200, 275].map((off) => hslToHex(baseH + off, 58, 82));
  }
}

export const ColorPaletteGenerator: React.FC = () => {
  const [harmony, setHarmony] = useState<Harmony>('analogues');
  const [swatches, setSwatches] = useState<Swatch[]>([
    { hex: '#4C1D95', locked: false },
    { hex: '#6D28D9', locked: false },
    { hex: '#4F46E5', locked: false },
    { hex: '#2563EB', locked: false },
    { hex: '#93C5FD', locked: false },
  ]);
  const { copiedKey, copy } = useCopyToClipboard();

  const regenerate = (targetHarmony = harmony) => {
    const next = buildHarmony(targetHarmony);
    setSwatches((prev) =>
      prev.map((sw, i) => (sw.locked ? sw : { hex: next[i], locked: false }))
    );
  };

  const toggleLock = (idx: number) => {
    setSwatches((prev) => prev.map((sw, i) => (i === idx ? { ...sw, locked: !sw.locked } : sw)));
  };

  const cssVars = `:root {\n${swatches.map((s, i) => `  --color-${i + 1}: ${s.hex};`).join('\n')}\n}`;
  const jsonText = JSON.stringify(swatches.map((s) => s.hex), null, 2);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <SegmentedTabs<Harmony>
          value={harmony}
          onChange={(h) => {
            setHarmony(h);
            regenerate(h);
          }}
          options={[
            { value: 'analogues', label: 'Analogues' },
            { value: 'complementaire', label: 'Complémentaire' },
            { value: 'triadique', label: 'Triadique' },
            { value: 'mono', label: 'Monochrome' },
            { value: 'pastel', label: 'Pastel' },
          ]}
        />
        <PrimaryButton onClick={() => regenerate()}>
          <RefreshCw className="w-4 h-4" />
          Générer une palette
        </PrimaryButton>
      </div>

      <Panel className="overflow-hidden">
        <div className="grid grid-cols-1 sm:grid-cols-5">
          {swatches.map((sw, idx) => {
            const light = isLight(sw.hex);
            return (
              <div
                key={idx}
                className="relative h-44 sm:h-72 flex flex-col items-center justify-between p-4 transition-colors duration-200"
                style={{ backgroundColor: sw.hex }}
              >
                <button
                  type="button"
                  onClick={() => toggleLock(idx)}
                  aria-label={sw.locked ? 'Déverrouiller la couleur' : 'Verrouiller la couleur'}
                  className={`p-2 rounded-lg transition-colors cursor-pointer ${
                    light
                      ? 'text-slate-800 hover:bg-black/10'
                      : 'text-white hover:bg-white/15'
                  }`}
                >
                  {sw.locked ? <Lock className="w-4 h-4" /> : <Unlock className="w-4 h-4 opacity-70" />}
                </button>

                <button
                  type="button"
                  onClick={() => copy(sw.hex, `sw-${idx}`)}
                  className={`font-mono text-sm font-semibold px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
                    light
                      ? 'text-slate-900 hover:bg-black/10'
                      : 'text-white hover:bg-white/15'
                  }`}
                >
                  {copiedKey === `sw-${idx}` ? 'Copié' : sw.hex}
                </button>
              </div>
            );
          })}
        </div>
      </Panel>

      <Panel className="p-5 flex flex-wrap items-center justify-between gap-3">
        <div className="text-xs text-slate-500 dark:text-slate-400">
          Clique sur un code HEX pour le copier, ou verrouille une teinte avant de régénérer.
        </div>
        <div className="flex flex-wrap gap-2">
          <CopyActionButton copied={copiedKey === 'pal-css'} onClick={() => copy(cssVars, 'pal-css')} label="Copier CSS" />
          <CopyActionButton copied={copiedKey === 'pal-json'} onClick={() => copy(jsonText, 'pal-json')} label="Copier JSON" />
          <CopyActionButton
            copied={copiedKey === 'pal-hex'}
            onClick={() => copy(swatches.map((s) => s.hex).join(', '), 'pal-hex')}
            label="Copier les HEX"
          />
        </div>
      </Panel>
    </div>
  );
};
