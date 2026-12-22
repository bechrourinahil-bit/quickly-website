import React, { useMemo, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { useCopyToClipboard } from '../../hooks/useLocalStorage';
import {
  Panel,
  FieldLabel,
  TextInput,
  PrimaryButton,
  CopyActionButton,
  SegmentedTabs,
} from '../../components/ToolUI';

type Tone = 'audacieux' | 'minimaliste' | 'chaleureux' | 'premium';

export const SloganGenerator: React.FC = () => {
  const [brand, setBrand] = useState('QUICKLY');
  const [activity, setActivity] = useState('tes outils du quotidien');
  const [benefit, setBenefit] = useState('gagner du temps sans effort');
  const [tone, setTone] = useState<Tone>('minimaliste');
  const [seed, setSeed] = useState(0);
  const { copiedKey, copy } = useCopyToClipboard();

  const slogans = useMemo(() => {
    const b = brand.trim() || 'Votre Marque';
    const a = activity.trim() || 'vos projets';
    const ben = benefit.trim() || 'aller plus vite';

    const pool: Record<Tone, string[]> = {
      minimaliste: [
        `${b}. Moins de friction, plus d’impact.`,
        `Tout ${a}. Un seul endroit.`,
        `Pensé pour ${ben}.`,
        `La simplicité au service de ${a}.`,
        `Juste l’essentiel. ${b}.`,
        `${ben}. Simplement.`,
        `L’outil calme pour ${a}.`,
        `Fait pour durer. Conçu pour ${ben}.`,
      ],
      audacieux: [
        `Arrête de perdre du temps sur ${a}.`,
        `${b} : l’avantage unfair pour ${ben}.`,
        `Vois plus grand. Passe à ${b}.`,
        `Fini les détours. Place à l’action.`,
        `Redéfinis les règles de ${a}.`,
        `Le réflexe de ceux qui veulent ${ben}.`,
        `Plus rapide. Plus net. Plus ${b}.`,
        `Ne subis plus ${a}, maîtrise-le.`,
      ],
      chaleureux: [
        `${b}, ton allié quotidien pour ${ben}.`,
        `On s’occupe de ${a}, tu gardes l’énergie pour l’essentiel.`,
        `Fait avec soin pour simplifier ${a}.`,
        `Chaque journée devient plus légère avec ${b}.`,
        `Avance sereinement : ${ben}.`,
        `Des outils humains pour ${a}.`,
        `Toujours là quand tu as besoin de ${ben}.`,
        `Ensemble, rendons ${a} vraiment agréable.`,
      ],
      premium: [
        `L’excellence appliquée à ${a}.`,
        `${b}. La précision à chaque instant.`,
        `Une nouvelle exigence pour ${ben}.`,
        `Maîtrise, clarté et élégance : ${b}.`,
        `L’art de simplifier ${a}.`,
        `Conçu pour les esprits exigeants.`,
        `La signature discrète de ${a}.`,
        `Élevez votre standard avec ${b}.`,
      ],
    };

    const list = pool[tone];
    return [...list.slice(seed % list.length), ...list.slice(0, seed % list.length)];
  }, [brand, activity, benefit, tone, seed]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <Panel className="lg:col-span-5 p-5 sm:p-6 space-y-5 h-fit">
        <div>
          <FieldLabel htmlFor="sl-brand">Nom de marque ou projet</FieldLabel>
          <TextInput id="sl-brand" value={brand} onChange={(e) => setBrand(e.target.value)} />
        </div>
        <div>
          <FieldLabel htmlFor="sl-act">Activité / ce que tu proposes</FieldLabel>
          <TextInput id="sl-act" value={activity} onChange={(e) => setActivity(e.target.value)} />
        </div>
        <div>
          <FieldLabel htmlFor="sl-ben">Bénéfice principal</FieldLabel>
          <TextInput id="sl-ben" value={benefit} onChange={(e) => setBenefit(e.target.value)} />
        </div>
        <div>
          <FieldLabel>Ton</FieldLabel>
          <SegmentedTabs<Tone>
            value={tone}
            onChange={setTone}
            options={[
              { value: 'minimaliste', label: 'Minimal' },
              { value: 'audacieux', label: 'Audacieux' },
              { value: 'chaleureux', label: 'Chaleureux' },
              { value: 'premium', label: 'Premium' },
            ]}
          />
        </div>
        <PrimaryButton onClick={() => setSeed((s) => s + 1)} className="w-full">
          <RefreshCw className="w-4 h-4" />
          Mélanger les slogans
        </PrimaryButton>
      </Panel>

      <div className="lg:col-span-7 space-y-3">
        {slogans.map((slogan, idx) => (
          <Panel key={`${idx}-${slogan}`} className="px-5 py-4 flex items-center justify-between gap-4">
            <p className="font-display text-[15.5px] font-medium text-slate-900 dark:text-white">
              {slogan}
            </p>
            <CopyActionButton
              copied={copiedKey === `sl-${idx}`}
              onClick={() => copy(slogan, `sl-${idx}`)}
            />
          </Panel>
        ))}
      </div>
    </div>
  );
};
