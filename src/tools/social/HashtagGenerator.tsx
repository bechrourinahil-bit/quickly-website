import React, { useMemo, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { useCopyToClipboard, normalizeText, pickRandom } from '../../hooks/useLocalStorage';
import {
  Panel,
  FieldLabel,
  TextInput,
  PrimaryButton,
  CopyActionButton,
  SegmentedTabs,
} from '../../components/ToolUI';

type GoalCount = '10' | '20' | '30';

const BROAD_SUFFIXES = ['france', 'fr', 'tips', 'astuces', 'pro', 'daily', 'inspiration', 'idees', 'monde', 'club', 'life', 'officiel'];
const NICHE_SUFFIXES = ['conseils', 'guide', 'tuto', 'creation', 'expertise', 'methodes', 'secrets', 'bases', 'projets', 'outils', 'routine'];
const COMMUNITY_SUFFIXES = ['communaute', 'createurs', 'entrepreneurs', 'passion', 'team', 'apprendre', 'partage', 'ensemble', 'reseau', 'studio'];

function cleanTag(raw: string): string {
  return normalizeText(raw).replace(/[^a-z0-9]/g, '');
}

export const HashtagGenerator: React.FC = () => {
  const [topic, setTopic] = useState('marketing digital');
  const [extraWords, setExtraWords] = useState('contenu, entrepreneur, reseaux sociaux');
  const [count, setCount] = useState<GoalCount>('20');
  const [seed, setSeed] = useState(0);
  const { copiedKey, copy } = useCopyToClipboard();

  const grouped = useMemo(() => {
    const tokens = `${topic} ${extraWords}`
      .split(/[,;\n]+/)
      .map((s) => s.trim())
      .filter(Boolean);

    const bases = tokens.flatMap((phrase) => {
      const compact = cleanTag(phrase);
      const words = phrase.split(/\s+/).map(cleanTag).filter((w) => w.length > 2);
      return [compact, ...words];
    });
    const uniqueBases = Array.from(new Set(bases.filter(Boolean)));
    if (uniqueBases.length === 0) uniqueBases.push('contenu');

    const total = parseInt(count, 10);
    const broadCount = Math.round(total * 0.35);
    const nicheCount = Math.round(total * 0.4);
    const commCount = total - broadCount - nicheCount;

    const broadPool: string[] = [];
    const nichePool: string[] = [];
    const commPool: string[] = [];

    uniqueBases.forEach((b) => {
      broadPool.push(`#${b}`);
      BROAD_SUFFIXES.forEach((s) => broadPool.push(`#${b}${s}`));
      NICHE_SUFFIXES.forEach((s) => nichePool.push(`#${b}${s}`));
      COMMUNITY_SUFFIXES.forEach((s) => commPool.push(`#${b}${s}`));
    });

    // Deterministic rotation when seed changes
    const rotate = (arr: string[], offset: number) => {
      const u = Array.from(new Set(arr));
      if (offset === 0) return u;
      return pickRandom(u, u.length);
    };

    const broad = rotate(broadPool, seed).slice(0, broadCount);
    const niche = rotate(nichePool, seed).slice(0, nicheCount);
    const community = rotate(commPool, seed).slice(0, commCount);

    return {
      broad,
      niche,
      community,
      all: [...broad, ...niche, ...community],
    };
  }, [topic, extraWords, count, seed]);

  const allText = grouped.all.join(' ');

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <Panel className="lg:col-span-5 p-5 sm:p-6 space-y-5 h-fit">
        <div>
          <FieldLabel htmlFor="ht-topic">Sujet principal</FieldLabel>
          <TextInput
            id="ht-topic"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            placeholder="Ex : photographie urbaine, fitness maison"
          />
        </div>

        <div>
          <FieldLabel htmlFor="ht-extra">Mots-clés associés (séparés par des virgules)</FieldLabel>
          <TextInput
            id="ht-extra"
            value={extraWords}
            onChange={(e) => setExtraWords(e.target.value)}
            placeholder="Ex : paris, portrait, lumiere"
          />
        </div>

        <div>
          <FieldLabel>Nombre de hashtags</FieldLabel>
          <SegmentedTabs<GoalCount>
            value={count}
            onChange={setCount}
            options={[
              { value: '10', label: '10' },
              { value: '20', label: '20' },
              { value: '30', label: '30' },
            ]}
          />
        </div>

        <PrimaryButton onClick={() => setSeed((s) => s + 1)} className="w-full">
          <RefreshCw className="w-4 h-4" />
          Renouveler la sélection
        </PrimaryButton>
      </Panel>

      <div className="lg:col-span-7 space-y-4">
        <Panel className="p-5">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div className="text-sm font-medium text-slate-900 dark:text-white tabular-nums">
              Sélection complète ({grouped.all.length} hashtags)
            </div>
            <CopyActionButton
              copied={copiedKey === 'all-tags'}
              onClick={() => copy(allText, 'all-tags')}
              label="Tout copier"
              copiedLabel="Liste copiée"
            />
          </div>
          <div className="rounded-lg bg-slate-50 dark:bg-[#0D111A] border border-slate-200/70 dark:border-slate-800 p-4 font-mono text-[13px] leading-relaxed text-violet-700 dark:text-violet-300 break-words">
            {allText}
          </div>
        </Panel>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[
            { key: 'broad', title: 'Large portée', list: grouped.broad },
            { key: 'niche', title: 'Niche ciblée', list: grouped.niche },
            { key: 'community', title: 'Communauté', list: grouped.community },
          ].map((group) => (
            <Panel key={group.key} className="p-4 flex flex-col justify-between gap-3">
              <div>
                <div className="flex items-center justify-between gap-2 mb-2.5">
                  <span className="text-xs font-semibold text-slate-900 dark:text-white">
                    {group.title}
                  </span>
                  <span className="text-xs text-slate-400 tabular-nums">{group.list.length}</span>
                </div>
                <div className="space-y-1">
                  {group.list.map((tag) => (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => copy(tag, tag)}
                      className="block w-full text-left font-mono text-[12.5px] text-slate-600 dark:text-slate-300 hover:text-violet-600 dark:hover:text-violet-400 truncate cursor-pointer"
                      title="Cliquer pour copier"
                    >
                      {copiedKey === tag ? `Copié · ${tag}` : tag}
                    </button>
                  ))}
                </div>
              </div>
              <CopyActionButton
                copied={copiedKey === `grp-${group.key}`}
                onClick={() => copy(group.list.join(' '), `grp-${group.key}`)}
                label="Copier ce groupe"
              />
            </Panel>
          ))}
        </div>
      </div>
    </div>
  );
};
