import React, { useMemo, useState } from 'react';
import { Trash2 } from 'lucide-react';
import { useCopyToClipboard } from '../../hooks/useLocalStorage';
import { Panel, TextArea, CopyActionButton, SecondaryButton } from '../../components/ToolUI';

const LIMITS = [
  { name: 'Bio TikTok', max: 80 },
  { name: 'Bio Instagram', max: 150 },
  { name: 'Méta description SEO', max: 160 },
  { name: 'Post X (Twitter)', max: 280 },
  { name: 'Légende Instagram', max: 2200 },
  { name: 'Post LinkedIn', max: 3000 },
];

export const CharacterCounter: React.FC = () => {
  const [text, setText] = useState(
    'Tout ce dont tu as besoin, au même endroit. Écris ou colle ton texte ici pour analyser sa longueur, le nombre de mots et vérifier les limites des réseaux sociaux en temps réel.'
  );
  const { copiedKey, copy } = useCopyToClipboard();

  const stats = useMemo(() => {
    const chars = text.length;
    const charsNoSpaces = text.replace(/\s/g, '').length;
    const words = text.trim() ? text.trim().split(/\s+/).length : 0;
    const sentences = text.trim()
      ? text.split(/[.!?]+/).filter((s) => s.trim().length > 0).length
      : 0;
    const paragraphs = text.trim()
      ? text.split(/\n+/).filter((p) => p.trim().length > 0).length
      : 0;
    const readingSec = Math.ceil((words / 220) * 60);
    const readingLabel =
      readingSec === 0
        ? '0 s'
        : readingSec < 60
        ? `${readingSec} s`
        : `${Math.floor(readingSec / 60)} min ${readingSec % 60} s`;

    return { chars, charsNoSpaces, words, sentences, paragraphs, readingLabel };
  }, [text]);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {[
          { label: 'Caractères', value: stats.chars },
          { label: 'Sans espaces', value: stats.charsNoSpaces },
          { label: 'Mots', value: stats.words },
          { label: 'Phrases', value: stats.sentences },
          { label: 'Paragraphes', value: stats.paragraphs },
          { label: 'Lecture', value: stats.readingLabel },
        ].map((item) => (
          <Panel key={item.label} className="p-4">
            <div className="text-xs text-slate-500 dark:text-slate-400 mb-1">{item.label}</div>
            <div className="font-mono text-2xl font-semibold text-slate-900 dark:text-white tabular-nums">
              {item.value}
            </div>
          </Panel>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <Panel className="lg:col-span-8 p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-sm font-medium text-slate-900 dark:text-white">Ton texte</span>
            <div className="flex items-center gap-2">
              <CopyActionButton
                copied={copiedKey === 'cc-text'}
                onClick={() => copy(text, 'cc-text')}
                label="Copier"
              />
              <SecondaryButton onClick={() => setText('')} className="px-3 py-1.5 text-xs">
                <Trash2 className="w-3.5 h-3.5" />
                Effacer
              </SecondaryButton>
            </div>
          </div>
          <TextArea
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={11}
            placeholder="Colle ou rédige ton texte ici..."
            className="text-[15px] leading-relaxed"
          />
          <div className="flex flex-wrap gap-2 pt-1">
            <SecondaryButton
              onClick={() => setText((t) => t.toUpperCase())}
              className="px-2.5 py-1 text-xs"
            >
              MAJUSCULES
            </SecondaryButton>
            <SecondaryButton
              onClick={() => setText((t) => t.toLowerCase())}
              className="px-2.5 py-1 text-xs"
            >
              minuscules
            </SecondaryButton>
            <SecondaryButton
              onClick={() =>
                setText((t) =>
                  t
                    .toLowerCase()
                    .replace(/(^\s*\w|[.!?]\s+\w)/g, (m) => m.toUpperCase())
                )
              }
              className="px-2.5 py-1 text-xs"
            >
              Phrase normale
            </SecondaryButton>
            <SecondaryButton
              onClick={() => setText((t) => t.replace(/[ \t]+/g, ' ').trim())}
              className="px-2.5 py-1 text-xs"
            >
              Nettoyer espaces
            </SecondaryButton>
          </div>
        </Panel>

        <Panel className="lg:col-span-4 p-5 space-y-4 h-fit">
          <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
            Limites des plateformes
          </h3>
          <div className="space-y-4">
            {LIMITS.map((limit) => {
              const ratio = Math.min(100, (stats.chars / limit.max) * 100);
              const over = stats.chars > limit.max;
              return (
                <div key={limit.name} className="space-y-1.5">
                  <div className="flex items-baseline justify-between text-xs">
                    <span className="font-medium text-slate-700 dark:text-slate-300">
                      {limit.name}
                    </span>
                    <span
                      className={`font-mono tabular-nums ${
                        over
                          ? 'text-rose-600 dark:text-rose-400 font-semibold'
                          : 'text-slate-500 dark:text-slate-400'
                      }`}
                    >
                      {stats.chars} / {limit.max}
                    </span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-150 ${
                        over ? 'bg-rose-500' : ratio > 85 ? 'bg-amber-500' : 'bg-violet-600'
                      }`}
                      style={{ width: `${ratio}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </Panel>
      </div>
    </div>
  );
};
