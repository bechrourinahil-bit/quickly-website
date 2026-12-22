import React, { useMemo, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { useCopyToClipboard, normalizeText } from '../../hooks/useLocalStorage';
import {
  Panel,
  FieldLabel,
  TextInput,
  PrimaryButton,
  CopyActionButton,
  SegmentedTabs,
} from '../../components/ToolUI';

type Style = 'pro' | 'court' | 'creatif' | 'gaming' | 'esthetique';

const PREFIXES: Record<Style, string[]> = {
  pro: ['studio', 'atelier', 'maison', 'hey', 'its', 'by', 'hello', 'real'],
  court: ['go', 'my', 'le', 'la', 'on', 'un', 'be', 'do'],
  creatif: ['atelier', 'pixel', 'nova', 'echo', 'lumen', 'flux', 'orb', 'kroma'],
  gaming: ['shadow', 'vex', 'kairo', 'zen', 'nova', 'blitz', 'iron', 'zero'],
  esthetique: ['doux', 'lune', 'aura', 'sable', 'velours', 'soleil', 'brume', 'nuage'],
};

const SUFFIXES: Record<Style, string[]> = {
  pro: ['studio', 'fr', 'hq', 'works', 'lab', 'pro', 'design', 'co'],
  court: ['x', 'io', 'co', 'tv', 'fr', 'ly', 'go', 'up'],
  creatif: ['lab', 'club', 'space', 'wave', 'craft', 'story', 'note', 'mood'],
  gaming: ['gg', 'fps', 'xp', 'tv', 'pro', 'play', 'x', '99'],
  esthetique: ['studio', 'diaries', 'journal', 'vibes', 'club', 'home', 'days', 'edit'],
};

function sanitizeHandle(raw: string): string {
  return normalizeText(raw).replace(/[^a-z0-9]/g, '');
}

export const UsernameGenerator: React.FC = () => {
  const [keyword, setKeyword] = useState('Clara');
  const [niche, setNiche] = useState('design');
  const [style, setStyle] = useState<Style>('pro');
  const [separator, setSeparator] = useState<'none' | '.' | '_'>('.');
  const [includeNumbers, setIncludeNumbers] = useState(false);
  const [seed, setSeed] = useState(0);
  const { copiedKey, copy } = useCopyToClipboard();

  const handles = useMemo(() => {
    const base = sanitizeHandle(keyword) || 'quickly';
    const topic = sanitizeHandle(niche);
    const sep = separator === 'none' ? '' : separator;
    const prefs = PREFIXES[style];
    const suffs = SUFFIXES[style];

    const list: string[] = [];
    const pick = (arr: string[], idx: number) => arr[(idx + seed) % arr.length];

    list.push(`${pick(prefs, 0)}${sep}${base}`);
    list.push(`${base}${sep}${pick(suffs, 1)}`);
    if (topic) {
      list.push(`${base}${sep}${topic}`);
      list.push(`${topic}${sep}${base}`);
      list.push(`${pick(prefs, 2)}${sep}${topic}${sep}${pick(suffs, 3)}`);
    }
    list.push(`${pick(prefs, 4)}${sep}${base}${sep}${pick(suffs, 5)}`);
    list.push(`${base}${sep}${pick(suffs, 2)}${sep}${pick(suffs, 6)}`);
    list.push(`${pick(prefs, 1)}${base}${pick(suffs, 0)}`);
    list.push(`${base.slice(0, Math.max(3, base.length - 1))}${sep}${pick(suffs, 4)}`);
    list.push(`${pick(prefs, 6)}${sep}${base}`);
    list.push(`${base}${sep}${pick(suffs, 7)}`);
    list.push(`${pick(prefs, 3)}${sep}${base}${topic ? sep + topic.slice(0, 4) : ''}`);

    const unique = Array.from(new Set(list)).map((h, idx) => {
      const cleaned = h.replace(/^[._]+|[._]+$/g, '').replace(/[._]{2,}/g, sep || '');
      if (includeNumbers && idx % 2 === 1) {
        const num = 10 + ((seed * 7 + idx * 13) % 89);
        return `${cleaned}${num}`;
      }
      return cleaned;
    });

    return unique.slice(0, 12);
  }, [keyword, niche, style, separator, includeNumbers, seed]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <Panel className="lg:col-span-5 p-5 sm:p-6 space-y-5 h-fit">
        <div>
          <FieldLabel htmlFor="un-keyword">Prénom ou mot-clé</FieldLabel>
          <TextInput
            id="un-keyword"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            placeholder="Ex : Clara, Horizon, Lucas"
          />
        </div>

        <div>
          <FieldLabel htmlFor="un-niche">Thème ou activité (optionnel)</FieldLabel>
          <TextInput
            id="un-niche"
            value={niche}
            onChange={(e) => setNiche(e.target.value)}
            placeholder="Ex : photo, code, sport, cuisine"
          />
        </div>

        <div>
          <FieldLabel>Style</FieldLabel>
          <SegmentedTabs<Style>
            value={style}
            onChange={setStyle}
            options={[
              { value: 'pro', label: 'Pro' },
              { value: 'court', label: 'Court' },
              { value: 'creatif', label: 'Créatif' },
              { value: 'gaming', label: 'Gaming' },
              { value: 'esthetique', label: 'Esthétique' },
            ]}
          />
        </div>

        <div>
          <FieldLabel>Séparateur</FieldLabel>
          <SegmentedTabs<'none' | '.' | '_'>
            value={separator}
            onChange={setSeparator}
            options={[
              { value: 'none', label: 'Aucun' },
              { value: '.', label: 'Point ( . )' },
              { value: '_', label: 'Tiret bas ( _ )' },
            ]}
          />
        </div>

        <label className="flex items-center gap-2.5 text-sm text-slate-700 dark:text-slate-300 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={includeNumbers}
            onChange={(e) => setIncludeNumbers(e.target.checked)}
            className="rounded border-slate-300 text-violet-600 focus:ring-violet-500"
          />
          Ajouter des chiffres sur certaines variantes
        </label>

        <PrimaryButton onClick={() => setSeed((s) => s + 3)} className="w-full">
          <RefreshCw className="w-4 h-4" />
          Générer d’autres pseudos
        </PrimaryButton>
      </Panel>

      <div className="lg:col-span-7">
        <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 px-1 mb-3">
          <span>{handles.length} suggestions de noms de comptes</span>
          <span>Compatible Instagram, TikTok, X, YouTube</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {handles.map((handle) => (
            <Panel key={handle} className="px-4 py-3.5 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="font-mono text-sm font-medium text-slate-900 dark:text-white truncate">
                  @{handle}
                </div>
                <div className="text-[11.5px] text-slate-400 dark:text-slate-500 tabular-nums mt-0.5">
                  {handle.length} car. · {handle.length <= 15 ? 'Idéal toutes plateformes' : 'OK IG / TikTok'}
                </div>
              </div>
              <CopyActionButton
                copied={copiedKey === handle}
                onClick={() => copy(`@${handle}`, handle)}
              />
            </Panel>
          ))}
        </div>
      </div>
    </div>
  );
};
