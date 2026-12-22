import React, { useMemo, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { useCopyToClipboard } from '../../hooks/useLocalStorage';
import {
  Panel,
  FieldLabel,
  TextInput,
  TextArea,
  PrimaryButton,
  CopyActionButton,
  SegmentedTabs,
} from '../../components/ToolUI';

type Tone = 'engageant' | 'pro' | 'court' | 'pedagogique';

export const CaptionGenerator: React.FC = () => {
  const [subject, setSubject] = useState('Lancement de notre nouvelle collection minimaliste');
  const [keyPoint, setKeyPoint] = useState('Conçue avec des matériaux durables et pensés pour durer');
  const [cta, setCta] = useState('Dis-moi en commentaire quelle pièce tu préfères');
  const [hashtags, setHashtags] = useState('#design #minimalisme #creation');
  const [tone, setTone] = useState<Tone>('engageant');
  const [seed, setSeed] = useState(0);
  const { copiedKey, copy } = useCopyToClipboard();

  const captions = useMemo(() => {
    const s = subject.trim() || 'Mon nouveau projet';
    const k = keyPoint.trim() || 'Un focus total sur la qualité et la simplicité';
    const c = cta.trim() || 'Donne ton avis en commentaire';
    const h = hashtags.trim();
    const tail = h ? `\n\n${h}` : '';

    const pool: Record<Tone, string[]> = {
      engageant: [
        `${s}.\n\nCe qui fait vraiment la différence : ${k}.\n\nOn a pris le temps de soigner chaque détail pour proposer un résultat utile au quotidien.\n\n${c}.${tail}`,
        `Il y a quelques semaines, ce n’était qu’une idée.\nAujourd’hui : ${s}.\n\n${k}.\n\n${c}.${tail}`,
        `Et si on faisait plus simple ?\n\nAvec ${s}, l’objectif est clair : ${k}.\n\n${c}.${tail}`,
      ],
      pro: [
        `${s}\n\n${k}. Chaque étape a été pensée pour répondre à des standards élevés et apporter une valeur immédiate.\n\n${c}.${tail}`,
        `Nouvelle étape : ${s}.\n\nPoint clé :\n— ${k}.\n\n${c}.${tail}`,
        `Retour sur ${s}.\n\nNotre priorité reste inchangée : ${k}.\n\n${c}.${tail}`,
      ],
      court: [
        `${s}. ${k}.\n\n${c}.${tail}`,
        `Nouveau : ${s}.\n${c}.${tail}`,
        `${k} — ${s}.${tail}`,
      ],
      pedagogique: [
        `Ce qu’il faut retenir sur ${s} :\n\n1. L’essentiel : ${k}.\n2. La clé : privilégier la clarté à la quantité.\n3. L’action : tester dès aujourd’hui.\n\n${c}.${tail}`,
        `Pourquoi ${s} change la donne ?\n\nParce que ${k}. C’est souvent ce qui sépare un bon résultat d’un résultat vraiment durable.\n\n${c}.${tail}`,
        `Résumé rapide : ${s}\n\nÀ garder en tête : ${k}.\nEnregistre ce post pour y revenir plus tard.\n\n${c}.${tail}`,
      ],
    };

    const items = pool[tone];
    return [...items.slice(seed % items.length), ...items.slice(0, seed % items.length)];
  }, [subject, keyPoint, cta, hashtags, tone, seed]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <Panel className="lg:col-span-5 p-5 sm:p-6 space-y-5 h-fit">
        <div>
          <FieldLabel htmlFor="cap-sub">Sujet de la publication</FieldLabel>
          <TextInput id="cap-sub" value={subject} onChange={(e) => setSubject(e.target.value)} />
        </div>
        <div>
          <FieldLabel htmlFor="cap-kp">Message clé</FieldLabel>
          <TextArea
            id="cap-kp"
            rows={2}
            value={keyPoint}
            onChange={(e) => setKeyPoint(e.target.value)}
          />
        </div>
        <div>
          <FieldLabel htmlFor="cap-cta">Appel à l’action</FieldLabel>
          <TextInput id="cap-cta" value={cta} onChange={(e) => setCta(e.target.value)} />
        </div>
        <div>
          <FieldLabel htmlFor="cap-ht">Hashtags (optionnel)</FieldLabel>
          <TextInput id="cap-ht" value={hashtags} onChange={(e) => setHashtags(e.target.value)} />
        </div>
        <div>
          <FieldLabel>Style</FieldLabel>
          <SegmentedTabs<Tone>
            value={tone}
            onChange={setTone}
            options={[
              { value: 'engageant', label: 'Engageant' },
              { value: 'pro', label: 'Pro' },
              { value: 'court', label: 'Court' },
              { value: 'pedagogique', label: 'Pédagogique' },
            ]}
          />
        </div>
        <PrimaryButton onClick={() => setSeed((s) => s + 1)} className="w-full">
          <RefreshCw className="w-4 h-4" />
          Varier la présentation
        </PrimaryButton>
      </Panel>

      <div className="lg:col-span-7 space-y-4">
        {captions.map((caption, idx) => (
          <Panel key={idx} className="p-5 space-y-3">
            <div className="flex items-center justify-between gap-3">
              <span className="text-xs text-slate-400 dark:text-slate-500 tabular-nums">
                Version {idx + 1} · {caption.length} caractères
              </span>
              <CopyActionButton
                copied={copiedKey === `cap-${idx}`}
                onClick={() => copy(caption, `cap-${idx}`)}
              />
            </div>
            <p className="text-[14.5px] leading-relaxed text-slate-800 dark:text-slate-100 whitespace-pre-line">
              {caption}
            </p>
          </Panel>
        ))}
      </div>
    </div>
  );
};
