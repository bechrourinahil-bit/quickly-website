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

type Style = 'tech' | 'moderne' | 'luxe' | 'francais' | 'court';

const PREFIXES: Record<Style, string[]> = {
  tech: ['Neo', 'Flow', 'Pulse', 'Sync', 'Grid', 'Core', 'Nova', 'Cloud', 'Velo', 'Apex'],
  moderne: ['Atelier', 'Lumen', 'Kroma', 'Sora', 'Miro', 'Opal', 'Verve', 'Noma', 'Auro', 'Tera'],
  luxe: ['Maison', 'Valen', 'Sovere', 'Celin', 'Arden', 'Velours', 'Aurele', 'Marais', 'Lior', 'Orsay'],
  francais: ['Clair', 'Doux', 'Vif', 'Bel', 'Grand', 'Bon', 'Libre', 'Pur', 'Neuf', 'Haut'],
  court: ['Ky', 'Zo', 'Va', 'Lu', 'Or', 'Mi', 'El', 'No', 'Ax', 'Sy'],
};

const SUFFIXES: Record<Style, string[]> = {
  tech: ['ly', 'io', 'fy', 'hub', 'lab', 'kit', 'base', 'stack', 'hq', 'os'],
  moderne: ['co', 'studio', 'works', 'space', 'form', 'line', 'mode', 'craft', 'club', 'now'],
  luxe: ['Paris', 'Atelier', 'House', 'Co', 'Edition', 'Reserve', 'Fine', 'Studio', 'Noir', 'Or'],
  francais: ['Monde', 'Temps', 'Sens', 'Jour', 'Lieu', 'Nord', 'Sud', 'Art', 'Voix', 'Cap'],
  court: ['ra', 'vo', 'na', 'li', 'xa', 'lo', 'ze', 'to', 'ka', 'ri'],
};

function cap(s: string) {
  return s ? s.charAt(0).toUpperCase() + s.slice(1).toLowerCase() : '';
}

function slug(s: string) {
  return normalizeText(s).replace(/[^a-z0-9]/g, '');
}

export const BrandNameGenerator: React.FC = () => {
  const [keyword, setKeyword] = useState('clarte');
  const [sector, setSector] = useState('productivité');
  const [style, setStyle] = useState<Style>('tech');
  const [seed, setSeed] = useState(0);
  const { copiedKey, copy } = useCopyToClipboard();

  const names = useMemo(() => {
    const cleanKey = slug(keyword) || 'nova';
    const root = cleanKey.slice(0, 6);
    const shortRoot = cleanKey.slice(0, 4);
    const secRoot = slug(sector).slice(0, 5);
    const prefs = PREFIXES[style];
    const suffs = SUFFIXES[style];

    const p = (i: number) => prefs[(i + seed) % prefs.length];
    const s = (i: number) => suffs[(i + seed) % suffs.length];

    const candidates = [
      `${cap(root)}${s(0)}`,
      `${p(0)}${cap(shortRoot)}`,
      `${p(1)} ${cap(root)}`,
      `${cap(shortRoot)}${s(2)}`,
      secRoot ? `${p(2)}${cap(secRoot)}` : `${p(2)}${cap(root)}`,
      `${cap(root)}${s(3)}`,
      `${p(4)}${s(4)}`,
      `${cap(shortRoot)}${cap(secRoot || s(5))}`,
      `${p(6)} ${s(1)}`,
      `${cap(root)} ${cap(s(6))}`,
      `${cap(shortRoot)}${s(7)}`,
      `${p(8)}${cap(shortRoot)}${s(8).slice(0, 2)}`,
    ];

    return Array.from(new Set(candidates)).map((name) => ({
      name,
      domain: `${slug(name)}.${style === 'francais' ? 'fr' : 'com'}`,
    }));
  }, [keyword, sector, style, seed]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <Panel className="lg:col-span-5 p-5 sm:p-6 space-y-5 h-fit">
        <div>
          <FieldLabel htmlFor="bn-kw">Mot-clé ou valeur forte</FieldLabel>
          <TextInput id="bn-kw" value={keyword} onChange={(e) => setKeyword(e.target.value)} placeholder="Ex : rapidité, nature, studio" />
        </div>
        <div>
          <FieldLabel htmlFor="bn-sec">Secteur d’activité</FieldLabel>
          <TextInput id="bn-sec" value={sector} onChange={(e) => setSector(e.target.value)} placeholder="Ex : café, software, mode" />
        </div>
        <div>
          <FieldLabel>Positionnement</FieldLabel>
          <SegmentedTabs<Style>
            value={style}
            onChange={setStyle}
            options={[
              { value: 'tech', label: 'Tech' },
              { value: 'moderne', label: 'Moderne' },
              { value: 'luxe', label: 'Luxe' },
              { value: 'francais', label: 'Français' },
              { value: 'court', label: 'Court' },
            ]}
          />
        </div>
        <PrimaryButton onClick={() => setSeed((v) => v + 2)} className="w-full">
          <RefreshCw className="w-4 h-4" />
          Générer de nouveaux noms
        </PrimaryButton>
      </Panel>

      <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-3 h-fit">
        {names.map((item) => (
          <Panel key={item.name} className="px-4 py-3.5 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="font-display text-base font-semibold text-slate-900 dark:text-white truncate">
                {item.name}
              </div>
              <div className="font-mono text-xs text-slate-400 truncate mt-0.5">
                {item.domain}
              </div>
            </div>
            <CopyActionButton
              copied={copiedKey === item.name}
              onClick={() => copy(item.name, item.name)}
            />
          </Panel>
        ))}
      </div>
    </div>
  );
};
