import React, { useMemo, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { useCopyToClipboard, useLocalStorage } from '../../hooks/useLocalStorage';
import { Panel, FieldLabel, TextInput, PrimaryButton, CopyActionButton } from '../../components/ToolUI';

function hexToRgb(hex: string): { r: number; g: number; b: number } | null {
  const clean = hex.replace('#', '').trim();
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
  if (!/^[0-9a-fA-F]{6}$/.test(full)) return null;
  return {
    r: parseInt(full.slice(0, 2), 16),
    g: parseInt(full.slice(2, 4), 16),
    b: parseInt(full.slice(4, 6), 16),
  };
}

function rgbToHsl(r: number, g: number, b: number) {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case rn: h = (gn - bn) / d + (gn < bn ? 6 : 0); break;
      case gn: h = (bn - rn) / d + 2; break;
      case bn: h = (rn - gn) / d + 4; break;
    }
    h /= 6;
  }
  return { h: Math.round(h * 360), s: Math.round(s * 100), l: Math.round(l * 100) };
}

function luminance(r: number, g: number, b: number): number {
  const chan = [r, g, b].map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * chan[0] + 0.7152 * chan[1] + 0.0722 * chan[2];
}

function contrastRatio(l1: number, l2: number): number {
  const [bright, dark] = l1 > l2 ? [l1, l2] : [l2, l1];
  return (bright + 0.05) / (dark + 0.05);
}

function randomHex(): string {
  const v = Math.floor(Math.random() * 0xffffff);
  return `#${v.toString(16).padStart(6, '0').toUpperCase()}`;
}

export const HexColorGenerator: React.FC = () => {
  const [hex, setHex] = useState('#6D28D9');
  const [history, setHistory] = useLocalStorage<string[]>('quickly_hex_history', [
    '#6D28D9',
    '#2563EB',
    '#0F172A',
    '#059669',
  ]);
  const { copiedKey, copy } = useCopyToClipboard();

  const rgb = useMemo(() => hexToRgb(hex) || { r: 109, g: 40, b: 217 }, [hex]);
  const hsl = useMemo(() => rgbToHsl(rgb.r, rgb.g, rgb.b), [rgb]);
  const lum = useMemo(() => luminance(rgb.r, rgb.g, rgb.b), [rgb]);

  const onWhite = contrastRatio(lum, 1);
  const onBlack = contrastRatio(lum, 0);

  const validHex = `#${[rgb.r, rgb.g, rgb.b].map((n) => n.toString(16).padStart(2, '0')).join('').toUpperCase()}`;
  const rgbStr = `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`;
  const hslStr = `hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)`;

  const applyColor = (nextHex: string) => {
    setHex(nextHex.toUpperCase());
    setHistory((prev) => [nextHex.toUpperCase(), ...prev.filter((c) => c !== nextHex.toUpperCase())].slice(0, 10));
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <Panel className="lg:col-span-5 p-5 sm:p-6 space-y-5">
        <div
          className="h-44 rounded-xl border border-black/10 transition-colors"
          style={{ backgroundColor: validHex }}
        />

        <div className="flex items-end gap-3">
          <div className="flex-1">
            <FieldLabel htmlFor="hx-in">Code HEX</FieldLabel>
            <TextInput
              id="hx-in"
              value={hex}
              onChange={(e) => setHex(e.target.value)}
              className="font-mono uppercase"
              maxLength={7}
            />
          </div>
          <input
            type="color"
            value={validHex}
            onChange={(e) => applyColor(e.target.value)}
            aria-label="Sélecteur de couleur"
            className="h-10 w-14 rounded-lg border border-slate-200 dark:border-slate-700 cursor-pointer bg-transparent"
          />
        </div>

        <PrimaryButton onClick={() => applyColor(randomHex())} className="w-full">
          <RefreshCw className="w-4 h-4" />
          Générer une couleur aléatoire
        </PrimaryButton>

        {history.length > 0 && (
          <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2">
            <div className="text-xs text-slate-500">Couleurs récentes</div>
            <div className="flex flex-wrap gap-2">
              {history.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setHex(c)}
                  className="w-8 h-8 rounded-lg border border-black/10 cursor-pointer transition-transform hover:scale-105"
                  style={{ backgroundColor: c }}
                  title={c}
                  aria-label={`Choisir ${c}`}
                />
              ))}
            </div>
          </div>
        )}
      </Panel>

      <div className="lg:col-span-7 space-y-4">
        <Panel className="p-5 space-y-3">
          <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
            Formats de couleur
          </h3>
          {[
            { key: 'hex', label: 'HEX', value: validHex },
            { key: 'rgb', label: 'RGB', value: rgbStr },
            { key: 'hsl', label: 'HSL', value: hslStr },
          ].map((fmt) => (
            <div key={fmt.key} className="flex items-center justify-between gap-3 py-2.5 border-t border-slate-100 dark:border-slate-800/80">
              <div>
                <div className="text-xs text-slate-400">{fmt.label}</div>
                <div className="font-mono text-sm font-medium text-slate-900 dark:text-white">{fmt.value}</div>
              </div>
              <CopyActionButton copied={copiedKey === fmt.key} onClick={() => copy(fmt.value, fmt.key)} />
            </div>
          ))}
        </Panel>

        <Panel className="p-5 space-y-4">
          <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
            Contraste WCAG
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="rounded-xl p-4 border border-slate-200" style={{ backgroundColor: validHex, color: '#FFFFFF' }}>
              <div className="text-sm font-semibold">Texte blanc</div>
              <div className="font-mono text-xs mt-1 opacity-90 tabular-nums">
                Ratio {onWhite.toFixed(2)} : 1 · {onWhite >= 7 ? 'AAA' : onWhite >= 4.5 ? 'AA' : onWhite >= 3 ? 'AA grand texte' : 'Insuffisant'}
              </div>
            </div>
            <div className="rounded-xl p-4 border border-slate-200" style={{ backgroundColor: validHex, color: '#0F172A' }}>
              <div className="text-sm font-semibold">Texte noir</div>
              <div className="font-mono text-xs mt-1 opacity-90 tabular-nums">
                Ratio {onBlack.toFixed(2)} : 1 · {onBlack >= 7 ? 'AAA' : onBlack >= 4.5 ? 'AA' : onBlack >= 3 ? 'AA grand texte' : 'Insuffisant'}
              </div>
            </div>
          </div>
        </Panel>
      </div>
    </div>
  );
};
