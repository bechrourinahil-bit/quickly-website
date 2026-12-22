import React, { useState, useMemo } from 'react';
import { RefreshCw } from 'lucide-react';
import { useCopyToClipboard } from '../../hooks/useLocalStorage';
import {
  Panel,
  FieldLabel,
  TextInput,
  SelectInput,
  PrimaryButton,
  CopyActionButton,
  SegmentedTabs,
} from '../../components/ToolUI';

type Platform = 'instagram' | 'tiktok' | 'linkedin' | 'x' | 'youtube';
type Tone = 'pro' | 'creatif' | 'minimaliste' | 'drole' | 'inspirant';

const PLATFORM_LIMITS: Record<Platform, { label: string; limit: number }> = {
  instagram: { label: 'Instagram', limit: 150 },
  tiktok: { label: 'TikTok', limit: 80 },
  linkedin: { label: 'LinkedIn', limit: 220 },
  x: { label: 'X (Twitter)', limit: 160 },
  youtube: { label: 'YouTube', limit: 1000 },
};

function generateBios(
  role: string,
  niche: string,
  cta: string,
  platform: Platform,
  tone: Tone,
  withEmojis: boolean,
  seed: number
): string[] {
  const r = role.trim() || 'Créateur de contenu';
  const n = niche.trim() || 'design et productivité';
  const c = cta.trim() || 'Découvre mes projets ci-dessous';
  const e = (em: string) => (withEmojis ? `${em} ` : '');
  const limit = PLATFORM_LIMITS[platform].limit;

  const templates: Record<Tone, string[]> = {
    pro: [
      `${r} spécialisé en ${n}. J’aide les équipes à passer à l’action. ${c}`,
      `${e('▪')}${r} | ${n}\nStratégie, clarté et exécution concrète.\n${e('→')}${c}`,
      `Expert ${n}. Accompagnement sur mesure pour des résultats durables. ${c}`,
      `${r} passionné par ${n}. Conseils pratiques et retours d’expérience. ${c}`,
      `Construire mieux dans le domaine de ${n}. ${r}. ${c}`,
      `${e('•')}${r}\n${e('•')}Focus : ${n}\n${e('•')}${c}`,
    ],
    creatif: [
      `${r} qui transforme ${n} en idées mémorables. ${c}`,
      `${e('✦')}${n}, mais en version plus audacieuse.\n${r} · ${c}`,
      `Entre café serré et ${n}. ${r} en constante exploration. ${c}`,
      `Je façonne l’univers de ${n}, un projet à la fois. ${c}`,
      `${r} · Curiosité, rigueur et touche personnelle autour de ${n}. ${c}`,
      `${e('◈')}Créer, tester, partager.\nSujet favori : ${n}.\n${c}`,
    ],
    minimaliste: [
      `${r}. ${n}.`,
      `${n} · ${r}\n${c}`,
      `${r} — ${n}`,
      `Simple. Utile. ${n}.`,
      `${r} | ${c}`,
      `Focus : ${n}.`,
    ],
    drole: [
      `${r} le jour, passionné de ${n} le reste du temps (surtout à 2h du matin). ${c}`,
      `Officiellement ${r}. Officieusement obsédé par ${n}. ${c}`,
      `90% ${n}, 10% essayer d’être sérieux en tant que ${r}. ${c}`,
      `Mon talent caché ? Rendre ${n} beaucoup moins ennuyeux. ${c}`,
      `${r} garanti sans jargon inutile. On parle de ${n}. ${c}`,
      `Promis, j’explique ${n} mieux que ton ancien prof. ${c}`,
    ],
    inspirant: [
      `Chaque jour est une occasion de progresser en ${n}. ${r}. ${c}`,
      `Apprendre, créer et transmettre autour de ${n}. ${c}`,
      `La régularité change tout. ${r} engagé dans ${n}. ${c}`,
      `Faire simple, viser juste et avancer ensemble vers ${n}. ${c}`,
      `${e('↗')}${r} qui croit au pouvoir des petits progrès en ${n}. ${c}`,
      `Transformer la curiosité en impact concret grâce à ${n}. ${c}`,
    ],
  };

  const base = templates[tone];
  const rotated = [...base.slice(seed % base.length), ...base.slice(0, seed % base.length)];
  return rotated.map((bio) => (bio.length <= limit ? bio : `${bio.slice(0, limit - 1).trim()}…`));
}

export const BioGenerator: React.FC = () => {
  const [role, setRole] = useState('Designer indépendant');
  const [niche, setNiche] = useState('interfaces SaaS et branding');
  const [cta, setCta] = useState('Lien vers mon portfolio');
  const [platform, setPlatform] = useState<Platform>('instagram');
  const [tone, setTone] = useState<Tone>('creatif');
  const [withEmojis, setWithEmojis] = useState(false);
  const [seed, setSeed] = useState(0);
  const { copiedKey, copy } = useCopyToClipboard();

  const bios = useMemo(
    () => generateBios(role, niche, cta, platform, tone, withEmojis, seed),
    [role, niche, cta, platform, tone, withEmojis, seed]
  );

  const limit = PLATFORM_LIMITS[platform].limit;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <Panel className="lg:col-span-5 p-5 sm:p-6 space-y-5 h-fit">
        <div>
          <FieldLabel>Plateforme</FieldLabel>
          <SelectInput value={platform} onChange={(e) => setPlatform(e.target.value as Platform)}>
            {(Object.keys(PLATFORM_LIMITS) as Platform[]).map((p) => (
              <option key={p} value={p}>
                {PLATFORM_LIMITS[p].label} (max {PLATFORM_LIMITS[p].limit} car.)
              </option>
            ))}
          </SelectInput>
        </div>

        <div>
          <FieldLabel htmlFor="bio-role">Ton rôle ou métier</FieldLabel>
          <TextInput
            id="bio-role"
            value={role}
            onChange={(e) => setRole(e.target.value)}
            placeholder="Ex : Développeur web, Coach sportif, Photographe"
          />
        </div>

        <div>
          <FieldLabel htmlFor="bio-niche">Thématique principale</FieldLabel>
          <TextInput
            id="bio-niche"
            value={niche}
            onChange={(e) => setNiche(e.target.value)}
            placeholder="Ex : productivité, cuisine rapide, mode urbaine"
          />
        </div>

        <div>
          <FieldLabel htmlFor="bio-cta">Appel à l’action (optionnel)</FieldLabel>
          <TextInput
            id="bio-cta"
            value={cta}
            onChange={(e) => setCta(e.target.value)}
            placeholder="Ex : Découvre mes ressources gratuites"
          />
        </div>

        <div>
          <FieldLabel>Ton</FieldLabel>
          <SegmentedTabs<Tone>
            value={tone}
            onChange={setTone}
            options={[
              { value: 'pro', label: 'Pro' },
              { value: 'creatif', label: 'Créatif' },
              { value: 'minimaliste', label: 'Minimal' },
              { value: 'drole', label: 'Drôle' },
              { value: 'inspirant', label: 'Inspirant' },
            ]}
          />
        </div>

        <label className="flex items-center gap-2.5 text-sm text-slate-700 dark:text-slate-300 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={withEmojis}
            onChange={(e) => setWithEmojis(e.target.checked)}
            className="rounded border-slate-300 text-violet-600 focus:ring-violet-500"
          />
          Ajouter des repères visuels discrets
        </label>

        <PrimaryButton onClick={() => setSeed((s) => s + 1)} className="w-full">
          <RefreshCw className="w-4 h-4" />
          Varier l’ordre et régénérer
        </PrimaryButton>
      </Panel>

      <div className="lg:col-span-7 space-y-3">
        <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 px-1">
          <span>{bios.length} propositions pour {PLATFORM_LIMITS[platform].label}</span>
          <span className="tabular-nums">Limite : {limit} caractères</span>
        </div>
        {bios.map((bio, i) => (
          <Panel key={`${i}-${bio.slice(0, 12)}`} className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-start justify-between gap-4">
            <div className="space-y-2 min-w-0">
              <p className="text-[14.5px] leading-relaxed text-slate-900 dark:text-slate-100 whitespace-pre-line">
                {bio}
              </p>
              <div className="text-xs text-slate-400 dark:text-slate-500 tabular-nums">
                {bio.length} / {limit} caractères
              </div>
            </div>
            <CopyActionButton
              copied={copiedKey === `bio-${i}`}
              onClick={() => copy(bio, `bio-${i}`)}
            />
          </Panel>
        ))}
      </div>
    </div>
  );
};
