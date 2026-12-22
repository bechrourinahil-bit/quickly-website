import React, { useEffect, useState } from 'react';
import { Printer, RefreshCw } from 'lucide-react';
import { useCopyToClipboard, useLocalStorage } from '../../hooks/useLocalStorage';
import {
  Panel,
  FieldLabel,
  TextInput,
  TextArea,
  PrimaryButton,
  SecondaryButton,
  CopyActionButton,
  SegmentedTabs,
} from '../../components/ToolUI';

type Tone = 'classique' | 'dynamique' | 'concis';

interface CoverLetterData {
  name: string;
  contact: string;
  city: string;
  company: string;
  role: string;
  experience: string;
  motivation: string;
  strengths: string;
  tone: Tone;
}

const DEFAULT_DATA: CoverLetterData = {
  name: 'Lucas Martin',
  contact: 'lucas.martin@email.fr · 06 45 78 90 12',
  city: 'Paris',
  company: 'Nova Digital',
  role: 'Développeur Front-End',
  experience: '3 ans d’expérience en React, TypeScript et conception d’interfaces accessibles',
  motivation: 'votre exigence produit et la clarté de vos outils web',
  strengths: 'rigueur, autonomie et esprit d’équipe',
  tone: 'classique',
};

function composeLetter(d: CoverLetterData): string {
  const today = new Date().toLocaleDateString('fr-FR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  const opening =
    d.tone === 'classique'
      ? `Madame, Monsieur,\n\nC’est avec un vif intérêt que je vous soumets ma candidature pour le poste de ${d.role} au sein de ${d.company}.`
      : d.tone === 'dynamique'
      ? `Bonjour l’équipe ${d.company},\n\nVotre recherche pour le poste de ${d.role} a immédiatement retenu mon attention.`
      : `Madame, Monsieur,\n\nJe souhaite rejoindre ${d.company} en tant que ${d.role}.`;

  const middle =
    d.tone === 'concis'
      ? `Avec ${d.experience}, j’apporte ${d.strengths}. Je suis particulièrement motivé par ${d.motivation}.`
      : `Avec ${d.experience}, j’ai appris à livrer des solutions fiables et centrées sur l’utilisateur. Votre entreprise m’attire tout particulièrement pour ${d.motivation}.\n\nMes qualités clés (${d.strengths}) me permettent de m’investir pleinement dans vos prochains projets et de contribuer concrètement à vos objectifs.`;

  const closing =
    d.tone === 'dynamique'
      ? `Je serais ravi d’échanger rapidement avec vous lors d’un entretien.\n\nÀ très bientôt,\n${d.name}`
      : `Je reste à votre entière disposition pour convenir d’un entretien afin de vous présenter plus en détail mon parcours.\n\nVeuillez agréer, Madame, Monsieur, l’expression de mes salutations distinguées.\n\n${d.name}`;

  return `${d.name}\n${d.contact}\n\n${d.city}, le ${today}\n\nÀ l’attention de ${d.company}\nObjet : Candidature au poste de ${d.role}\n\n${opening}\n\n${middle}\n\n${closing}`;
}

export const CoverLetterBuilder: React.FC = () => {
  const [data, setData] = useLocalStorage<CoverLetterData>('quickly_cover_letter', DEFAULT_DATA);
  const [editedText, setEditedText] = useState(() => composeLetter(data));
  const { copiedKey, copy } = useCopyToClipboard();

  useEffect(() => {
    setEditedText(composeLetter(data));
  }, [data]);

  const update = <K extends keyof CoverLetterData>(k: K, v: CoverLetterData[K]) => {
    setData((prev) => ({ ...prev, [k]: v }));
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start print:block">
      <Panel className="no-print lg:col-span-5 p-5 sm:p-6 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <FieldLabel htmlFor="cl-name">Votre nom</FieldLabel>
            <TextInput id="cl-name" value={data.name} onChange={(e) => update('name', e.target.value)} />
          </div>
          <div>
            <FieldLabel htmlFor="cl-city">Ville</FieldLabel>
            <TextInput id="cl-city" value={data.city} onChange={(e) => update('city', e.target.value)} />
          </div>
        </div>
        <div>
          <FieldLabel htmlFor="cl-contact">Coordonnées</FieldLabel>
          <TextInput id="cl-contact" value={data.contact} onChange={(e) => update('contact', e.target.value)} />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <FieldLabel htmlFor="cl-company">Entreprise</FieldLabel>
            <TextInput id="cl-company" value={data.company} onChange={(e) => update('company', e.target.value)} />
          </div>
          <div>
            <FieldLabel htmlFor="cl-role">Poste visé</FieldLabel>
            <TextInput id="cl-role" value={data.role} onChange={(e) => update('role', e.target.value)} />
          </div>
        </div>
        <div>
          <FieldLabel htmlFor="cl-exp">Expérience clé</FieldLabel>
          <TextArea id="cl-exp" rows={2} value={data.experience} onChange={(e) => update('experience', e.target.value)} />
        </div>
        <div>
          <FieldLabel htmlFor="cl-mot">Pourquoi cette entreprise ?</FieldLabel>
          <TextInput id="cl-mot" value={data.motivation} onChange={(e) => update('motivation', e.target.value)} />
        </div>
        <div>
          <FieldLabel htmlFor="cl-str">Qualités principales</FieldLabel>
          <TextInput id="cl-str" value={data.strengths} onChange={(e) => update('strengths', e.target.value)} />
        </div>
        <div>
          <FieldLabel>Ton de la lettre</FieldLabel>
          <SegmentedTabs<Tone>
            value={data.tone}
            onChange={(t) => update('tone', t)}
            options={[
              { value: 'classique', label: 'Classique' },
              { value: 'dynamique', label: 'Dynamique' },
              { value: 'concis', label: 'Concis' },
            ]}
          />
        </div>
      </Panel>

      <div className="lg:col-span-7 space-y-3">
        <div className="no-print flex flex-wrap items-center justify-between gap-2 px-1">
          <span className="text-xs text-slate-500 dark:text-slate-400">
            Lettre sauvegardée localement et éditable avant impression
          </span>
          <div className="flex flex-wrap items-center gap-2">
            <SecondaryButton onClick={() => setEditedText(composeLetter(data))} className="px-3 py-1.5 text-xs">
              <RefreshCw className="w-3.5 h-3.5" />
              Régénérer
            </SecondaryButton>
            <CopyActionButton
              copied={copiedKey === 'cl-copy'}
              onClick={() => copy(editedText, 'cl-copy')}
            />
            <PrimaryButton onClick={() => window.print()} className="px-3.5 py-1.5 text-xs">
              <Printer className="w-3.5 h-3.5" />
              Imprimer / PDF
            </PrimaryButton>
          </div>
        </div>
        <div className="print-only-area rounded-xl bg-white dark:bg-[#111520] border border-slate-200 dark:border-slate-800 p-6 sm:p-8">
          <textarea
            value={editedText}
            onChange={(e) => setEditedText(e.target.value)}
            rows={20}
            className="print:hidden w-full bg-transparent text-[14.5px] leading-relaxed text-slate-900 dark:text-slate-100 focus:outline-none resize-y"
          />
          <div className="hidden print:block whitespace-pre-line text-[14px] leading-relaxed text-slate-900">
            {editedText}
          </div>
        </div>
      </div>
    </div>
  );
};
