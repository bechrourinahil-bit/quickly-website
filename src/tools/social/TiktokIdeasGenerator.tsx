import React, { useMemo, useState } from 'react';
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

type Goal = 'viralite' | 'educatif' | 'vente' | 'communaute';
type Format = 'facecam' | 'voixoff' | 'tutoriel' | 'storytelling' | 'avantapres';

const FORMAT_LABELS: Record<Format, string> = {
  facecam: 'Face-cam rapide',
  voixoff: 'Voix-off + plans coupés',
  tutoriel: 'Tutoriel pas à pas',
  storytelling: 'Storytelling',
  avantapres: 'Avant / Après',
};

interface Idea {
  title: string;
  hook: string;
  body: string;
  cta: string;
}

function buildIdeas(niche: string, audience: string, goal: Goal, format: Format, seed: number): Idea[] {
  const n = niche.trim() || 'productivité';
  const a = audience.trim() || 'débutants';
  const fmt = FORMAT_LABELS[format];

  const byGoal: Record<Goal, Idea[]> = {
    educatif: [
      {
        title: `3 erreurs classiques en ${n}`,
        hook: `« Arrête de faire ces 3 erreurs en ${n}, elles te font perdre un temps fou. »`,
        body: `Présente chaque erreur en 6 secondes (${fmt}), puis montre immédiatement la bonne alternative avec un exemple concret pour ${a}.`,
        cta: `« Enregistre cette vidéo pour ne plus les refaire et abonne-toi pour la partie 2. »`,
      },
      {
        title: `La méthode simple en 30 secondes`,
        hook: `« Si je devais tout recommencer en ${n} aujourd’hui, je ferais exactement ça. »`,
        body: `Découpe ta méthode en 3 étapes numérotées affichées à l’écran. Reste visuel et rythmé sans introduction longue.`,
        cta: `« Écris "${n.split(' ')[0].toUpperCase()}" en commentaire si tu veux ma checklist. »`,
      },
      {
        title: `Ce que personne ne t’explique sur ${n}`,
        hook: `« Le secret le plus sous-estimé en ${n} tient en une seule règle. »`,
        body: `Explique le principe méconnu avec une analogie du quotidien compréhensible en moins de 15 secondes.`,
        cta: `« Partage à quelqu’un qui s’intéresse à ${n}. »`,
      },
      {
        title: `Mythe vs Réalité`,
        hook: `« On te répète souvent ça sur ${n}… mais c’est faux. »`,
        body: `Oppose l’idée reçue à la réalité mesurée. Ajoute un visuel texte simple qui résume la différence.`,
        cta: `« Tu croyais aussi à ce mythe ? Dis-le moi en commentaire. »`,
      },
    ],
    viralite: [
      {
        title: `POV : quand tu découvres ${n}`,
        hook: `« Personne ne m’avait prévenu que ${n} allait changer tout ça. »`,
        body: `Joue sur le contraste émotionnel en format ${fmt} avec coupes toutes les 2 secondes et chute inattendue.`,
        cta: `« Envoie ça à un ami qui va immédiatement se reconnaître. »`,
      },
      {
        title: `Le classement sans filtre`,
        hook: `« Je note les meilleures astuces de ${n} de 1 à 10, et la dernière va surprendre. »`,
        body: `Enchaîne 4 éléments rapidement avec une note franche et une justification en une phrase.`,
        cta: `« D’accord ou pas avec le classement ? Débat en commentaire. »`,
      },
      {
        title: `J’ai testé pendant 7 jours`,
        hook: `« J’ai appliqué cette règle de ${n} pendant 7 jours. Voici ce qui s’est passé. »`,
        body: `Montre le jour 1, le moment difficile du jour 4 et le résultat concret du jour 7.`,
        cta: `« Tu veux que je teste quoi pour le prochain défi ? »`,
      },
      {
        title: `L’astuce qui semble illégale à connaître`,
        hook: `« J’ai l’impression de tricher depuis que j’utilise cette astuce en ${n}. »`,
        body: `Montre directement le résultat à l’écran avant d’expliquer comment tu as fait en 2 phrases.`,
        cta: `« Sauvegarde avant de perdre la vidéo. »`,
      },
    ],
    vente: [
      {
        title: `Démonstration problème → solution`,
        hook: `« Tu galères encore avec ${n} ? Regarde comment je règle ça en 10 secondes. »`,
        body: `Expose la frustration exacte de ${a}, puis démontre ton approche ou outil en temps réel (${fmt}).`,
        cta: `« Le lien pour tester est juste dans ma bio. »`,
      },
      {
        title: `Coulisses d’un résultat concret`,
        hook: `« Voici comment nous sommes passés de zéro à un vrai résultat en ${n}. »`,
        body: `Montre les preuves visuelles étape par étape en insistant sur la simplicité de mise en place.`,
        cta: `« Envoie-moi un message si tu veux qu’on adapte ça à ton projet. »`,
      },
      {
        title: `FAQ client directe`,
        hook: `« On me pose cette question toutes les semaines sur ${n} : est-ce que ça vaut vraiment le coup ? »`,
        body: `Réponds honnêtement à l’objection principale avec un pour et un contre, puis donne un verdict clair.`,
        cta: `« Pose ta question en commentaire, j’y réponds en vidéo. »`,
      },
      {
        title: `Comparatif avant / après`,
        hook: `« La différence entre faire ${n} au hasard et avec une méthode claire. »`,
        body: `Écran scindé ou enchaînement rapide montrant le gain de temps ou de qualité immédiat.`,
        cta: `« Retrouve toutes les ressources sur mon profil. »`,
      },
    ],
    communaute: [
      {
        title: `Une journée réaliste dans ${n}`,
        hook: `« La vérité derrière une journée normale quand on fait de ${n}. »`,
        body: `Filme 5 moments courts authentiques (${fmt}), incluant un petit imprévu pour humaniser le contenu.`,
        cta: `« Et toi, tu travailles sur quel projet en ce moment ? »`,
      },
      {
        title: `Réponse à un commentaire`,
        hook: `« Merci pour ta question, j’ai exactement la réponse qu’il te faut. »`,
        body: `Reprends une question réelle de ${a} et apporte un conseil direct, bienveillant et actionnable.`,
        cta: `« Laisse ta question ici pour passer dans la prochaine vidéo. »`,
      },
      {
        title: `Ma pire erreur (et ce que j’en ai retenu)`,
        hook: `« J’ai fait une grosse erreur en ${n}, voici comment éviter de faire la même. »`,
        body: `Raconte brièvement le contexte, l’impact et la leçon pratique que tu appliques aujourd’hui.`,
        cta: `« Partage ta propre anecdote en commentaire. »`,
      },
      {
        title: `Demande d’avis de la communauté`,
        hook: `« J’hésite entre deux options pour mon prochain projet en ${n}. »`,
        body: `Présente l’option A et l’option B visuellement en moins de 15 secondes sans orienter la réponse.`,
        cta: `« Vote A ou B en commentaire, je lance la gagnante demain. »`,
      },
    ],
  };

  const list = byGoal[goal];
  return [...list.slice(seed % list.length), ...list.slice(0, seed % list.length)];
}

export const TiktokIdeasGenerator: React.FC = () => {
  const [niche, setNiche] = useState('productivité étudiante');
  const [audience, setAudience] = useState('étudiants et freelances');
  const [goal, setGoal] = useState<Goal>('educatif');
  const [format, setFormat] = useState<Format>('facecam');
  const [seed, setSeed] = useState(0);
  const { copiedKey, copy } = useCopyToClipboard();

  const ideas = useMemo(
    () => buildIdeas(niche, audience, goal, format, seed),
    [niche, audience, goal, format, seed]
  );

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <Panel className="lg:col-span-5 p-5 sm:p-6 space-y-5 h-fit">
        <div>
          <FieldLabel htmlFor="tt-niche">Thématique de ton compte</FieldLabel>
          <TextInput
            id="tt-niche"
            value={niche}
            onChange={(e) => setNiche(e.target.value)}
            placeholder="Ex : cuisine saine, finance perso, code"
          />
        </div>

        <div>
          <FieldLabel htmlFor="tt-aud">Audience visée</FieldLabel>
          <TextInput
            id="tt-aud"
            value={audience}
            onChange={(e) => setAudience(e.target.value)}
            placeholder="Ex : débutants, jeunes entrepreneurs"
          />
        </div>

        <div>
          <FieldLabel>Objectif principal</FieldLabel>
          <SegmentedTabs<Goal>
            value={goal}
            onChange={setGoal}
            options={[
              { value: 'educatif', label: 'Éducatif' },
              { value: 'viralite', label: 'Viralité' },
              { value: 'vente', label: 'Vente' },
              { value: 'communaute', label: 'Communauté' },
            ]}
          />
        </div>

        <div>
          <FieldLabel htmlFor="tt-fmt">Format vidéo</FieldLabel>
          <SelectInput id="tt-fmt" value={format} onChange={(e) => setFormat(e.target.value as Format)}>
            {(Object.keys(FORMAT_LABELS) as Format[]).map((f) => (
              <option key={f} value={f}>
                {FORMAT_LABELS[f]}
              </option>
            ))}
          </SelectInput>
        </div>

        <PrimaryButton onClick={() => setSeed((s) => s + 1)} className="w-full">
          <RefreshCw className="w-4 h-4" />
          Réorganiser les idées
        </PrimaryButton>
      </Panel>

      <div className="lg:col-span-7 space-y-4">
        {ideas.map((idea, idx) => {
          const textToCopy = `${idea.title}\n\nAccroche : ${idea.hook}\nDéveloppement : ${idea.body}\nCTA : ${idea.cta}`;
          return (
            <Panel key={idea.title} className="p-5 space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="text-xs text-slate-400 dark:text-slate-500 mb-0.5">
                    Concept {idx + 1} · {FORMAT_LABELS[format]}
                  </div>
                  <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                    {idea.title}
                  </h3>
                </div>
                <CopyActionButton
                  copied={copiedKey === `tt-${idx}`}
                  onClick={() => copy(textToCopy, `tt-${idx}`)}
                />
              </div>

              <div className="space-y-2.5 text-[13.5px] leading-relaxed text-slate-700 dark:text-slate-300 pt-2 border-t border-slate-100 dark:border-slate-800/80">
                <div>
                  <span className="font-semibold text-slate-900 dark:text-white">Accroche : </span>
                  {idea.hook}
                </div>
                <div>
                  <span className="font-semibold text-slate-900 dark:text-white">Développement : </span>
                  {idea.body}
                </div>
                <div>
                  <span className="font-semibold text-slate-900 dark:text-white">Appel à l’action : </span>
                  {idea.cta}
                </div>
              </div>
            </Panel>
          );
        })}
      </div>
    </div>
  );
};
