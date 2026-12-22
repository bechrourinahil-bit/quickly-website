import React from 'react';
import { Plus, Trash2, Printer, RotateCcw } from 'lucide-react';
import { useLocalStorage, useCopyToClipboard } from '../../hooks/useLocalStorage';
import {
  Panel,
  FieldLabel,
  TextInput,
  TextArea,
  PrimaryButton,
  SecondaryButton,
  CopyActionButton,
} from '../../components/ToolUI';

interface Experience {
  id: string;
  role: string;
  company: string;
  period: string;
  description: string;
}

interface Education {
  id: string;
  degree: string;
  school: string;
  period: string;
}

interface CvData {
  fullName: string;
  title: string;
  email: string;
  phone: string;
  location: string;
  website: string;
  summary: string;
  skills: string;
  languages: string;
  accent: 'violet' | 'blue' | 'slate';
  experiences: Experience[];
  education: Education[];
}

const DEFAULT_CV: CvData = {
  fullName: 'Camille Laurent',
  title: 'Chef de projet digital',
  email: 'camille.laurent@email.fr',
  phone: '06 12 34 56 78',
  location: 'Lyon, France',
  website: 'camillelaurent.fr',
  summary:
    'Chef de projet digital avec 4 ans d’expérience dans la conception de produits web et la coordination d’équipes pluridisciplinaires. Orientée clarté, qualité d’exécution et satisfaction utilisateur.',
  skills: 'Gestion de projet, Figma, Notion, Analyse UX, SEO, HTML/CSS, Méthode Agile',
  languages: 'Français (natif), Anglais (C1), Espagnol (B1)',
  accent: 'violet',
  experiences: [
    {
      id: 'exp-1',
      role: 'Chef de projet digital',
      company: 'Atelier Nord',
      period: '2023 – Aujourd’hui',
      description:
        'Pilotage de la refonte de 8 sites clients. Coordination design et développement, suivi des délais et amélioration continue du taux de conversion.',
    },
    {
      id: 'exp-2',
      role: 'Assistante chef de projet web',
      company: 'Studio Horizon',
      period: '2021 – 2023',
      description:
        'Rédaction de cahiers des charges, recette fonctionnelle et accompagnement client sur des projets e-commerce et vitrines.',
    },
  ],
  education: [
    {
      id: 'edu-1',
      degree: 'Master Stratégie & Création Digitale',
      school: 'Université Lyon 2',
      period: '2019 – 2021',
    },
  ],
};

const ACCENT_STYLES = {
  violet: { text: 'text-violet-700', border: 'border-violet-600' },
  blue: { text: 'text-blue-700', border: 'border-blue-600' },
  slate: { text: 'text-slate-900', border: 'border-slate-900' },
};

export const CvBuilder: React.FC = () => {
  const [cv, setCv] = useLocalStorage<CvData>('quickly_cv_data', DEFAULT_CV);
  const { copiedKey, copy } = useCopyToClipboard();

  const updateField = <K extends keyof CvData>(key: K, value: CvData[K]) => {
    setCv((prev) => ({ ...prev, [key]: value }));
  };

  const addExperience = () => {
    updateField('experiences', [
      ...cv.experiences,
      {
        id: `exp-${Date.now()}`,
        role: '',
        company: '',
        period: '',
        description: '',
      },
    ]);
  };

  const updateExp = (id: string, patch: Partial<Experience>) => {
    updateField(
      'experiences',
      cv.experiences.map((e) => (e.id === id ? { ...e, ...patch } : e))
    );
  };

  const removeExp = (id: string) => {
    updateField(
      'experiences',
      cv.experiences.filter((e) => e.id !== id)
    );
  };

  const addEducation = () => {
    updateField('education', [
      ...cv.education,
      { id: `edu-${Date.now()}`, degree: '', school: '', period: '' },
    ]);
  };

  const updateEdu = (id: string, patch: Partial<Education>) => {
    updateField(
      'education',
      cv.education.map((e) => (e.id === id ? { ...e, ...patch } : e))
    );
  };

  const removeEdu = (id: string) => {
    updateField(
      'education',
      cv.education.filter((e) => e.id !== id)
    );
  };

  const plainText = [
    `${cv.fullName} — ${cv.title}`,
    [cv.email, cv.phone, cv.location, cv.website].filter(Boolean).join(' · '),
    '',
    'PROFIL',
    cv.summary,
    '',
    'EXPÉRIENCES',
    ...cv.experiences.map((e) => `${e.role} · ${e.company} (${e.period})\n${e.description}`),
    '',
    'FORMATION',
    ...cv.education.map((e) => `${e.degree} — ${e.school} (${e.period})`),
    '',
    'COMPÉTENCES',
    cv.skills,
    '',
    'LANGUES',
    cv.languages,
  ].join('\n');

  const accent = ACCENT_STYLES[cv.accent];
  const skillsList = cv.skills.split(',').map((s) => s.trim()).filter(Boolean);

  return (
    <div className="space-y-4">
      <div className="no-print flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-500 dark:text-slate-400">Couleur d’accent :</span>
          {(['violet', 'blue', 'slate'] as const).map((color) => (
            <button
              key={color}
              type="button"
              onClick={() => updateField('accent', color)}
              aria-label={`Accent ${color}`}
              className={`w-6 h-6 rounded-full cursor-pointer border-2 transition-transform ${
                cv.accent === color ? 'scale-110 border-slate-900 dark:border-white' : 'border-transparent'
              } ${
                color === 'violet' ? 'bg-violet-600' : color === 'blue' ? 'bg-blue-600' : 'bg-slate-800'
              }`}
            />
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <CopyActionButton
            copied={copiedKey === 'cv-text'}
            onClick={() => copy(plainText, 'cv-text')}
            label="Copier le texte"
          />
          <SecondaryButton onClick={() => setCv(DEFAULT_CV)} className="px-3 py-1.5 text-xs">
            <RotateCcw className="w-3.5 h-3.5" />
            Réinitialiser
          </SecondaryButton>
          <PrimaryButton onClick={() => window.print()} className="px-3.5 py-1.5 text-xs">
            <Printer className="w-3.5 h-3.5" />
            Exporter en PDF
          </PrimaryButton>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Form */}
        <div className="no-print xl:col-span-5 space-y-4">
          <Panel className="p-5 space-y-4">
            <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
              Informations personnelles
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <FieldLabel htmlFor="cv-name">Nom complet</FieldLabel>
                <TextInput id="cv-name" value={cv.fullName} onChange={(e) => updateField('fullName', e.target.value)} />
              </div>
              <div>
                <FieldLabel htmlFor="cv-title">Titre / Poste</FieldLabel>
                <TextInput id="cv-title" value={cv.title} onChange={(e) => updateField('title', e.target.value)} />
              </div>
              <div>
                <FieldLabel htmlFor="cv-email">Email</FieldLabel>
                <TextInput id="cv-email" value={cv.email} onChange={(e) => updateField('email', e.target.value)} />
              </div>
              <div>
                <FieldLabel htmlFor="cv-phone">Téléphone</FieldLabel>
                <TextInput id="cv-phone" value={cv.phone} onChange={(e) => updateField('phone', e.target.value)} />
              </div>
              <div>
                <FieldLabel htmlFor="cv-loc">Ville</FieldLabel>
                <TextInput id="cv-loc" value={cv.location} onChange={(e) => updateField('location', e.target.value)} />
              </div>
              <div>
                <FieldLabel htmlFor="cv-web">Site / LinkedIn</FieldLabel>
                <TextInput id="cv-web" value={cv.website} onChange={(e) => updateField('website', e.target.value)} />
              </div>
            </div>
            <div>
              <FieldLabel htmlFor="cv-sum">Résumé professionnel</FieldLabel>
              <TextArea id="cv-sum" rows={3} value={cv.summary} onChange={(e) => updateField('summary', e.target.value)} />
            </div>
          </Panel>

          <Panel className="p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
                Expériences
              </h3>
              <SecondaryButton onClick={addExperience} className="px-2.5 py-1 text-xs">
                <Plus className="w-3.5 h-3.5" />
                Ajouter
              </SecondaryButton>
            </div>
            <div className="space-y-4">
              {cv.experiences.map((exp, idx) => (
                <div key={exp.id} className={`${idx > 0 ? 'pt-4 border-t border-slate-200/70 dark:border-slate-800' : ''} space-y-2.5`}>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-slate-500">Expérience {idx + 1}</span>
                    <button
                      type="button"
                      onClick={() => removeExp(exp.id)}
                      className="text-slate-400 hover:text-rose-600 p-1 cursor-pointer"
                      aria-label="Supprimer l'expérience"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <TextInput placeholder="Poste" value={exp.role} onChange={(e) => updateExp(exp.id, { role: e.target.value })} />
                    <TextInput placeholder="Entreprise" value={exp.company} onChange={(e) => updateExp(exp.id, { company: e.target.value })} />
                  </div>
                  <TextInput placeholder="Période (ex: 2022 – 2025)" value={exp.period} onChange={(e) => updateExp(exp.id, { period: e.target.value })} />
                  <TextArea rows={2} placeholder="Missions et résultats clés" value={exp.description} onChange={(e) => updateExp(exp.id, { description: e.target.value })} />
                </div>
              ))}
            </div>
          </Panel>

          <Panel className="p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
                Formation
              </h3>
              <SecondaryButton onClick={addEducation} className="px-2.5 py-1 text-xs">
                <Plus className="w-3.5 h-3.5" />
                Ajouter
              </SecondaryButton>
            </div>
            <div className="space-y-3">
              {cv.education.map((edu, idx) => (
                <div key={edu.id} className={`${idx > 0 ? 'pt-3 border-t border-slate-200/70 dark:border-slate-800' : ''} space-y-2`}>
                  <div className="flex items-center gap-2">
                    <TextInput placeholder="Diplôme" value={edu.degree} onChange={(e) => updateEdu(edu.id, { degree: e.target.value })} />
                    <button
                      type="button"
                      onClick={() => removeEdu(edu.id)}
                      className="text-slate-400 hover:text-rose-600 p-1.5 cursor-pointer shrink-0"
                      aria-label="Supprimer la formation"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <TextInput placeholder="École / Université" value={edu.school} onChange={(e) => updateEdu(edu.id, { school: e.target.value })} />
                    <TextInput placeholder="Période" value={edu.period} onChange={(e) => updateEdu(edu.id, { period: e.target.value })} />
                  </div>
                </div>
              ))}
            </div>
          </Panel>

          <Panel className="p-5 space-y-3">
            <div>
              <FieldLabel htmlFor="cv-skills" hint="séparées par des virgules">
                Compétences
              </FieldLabel>
              <TextInput id="cv-skills" value={cv.skills} onChange={(e) => updateField('skills', e.target.value)} />
            </div>
            <div>
              <FieldLabel htmlFor="cv-lang">Langues</FieldLabel>
              <TextInput id="cv-lang" value={cv.languages} onChange={(e) => updateField('languages', e.target.value)} />
            </div>
          </Panel>
        </div>

        {/* Live A4 Preview */}
        <div className="xl:col-span-7 xl:sticky xl:top-20">
          <div className="print-only-area rounded-xl bg-white text-slate-900 border border-slate-200 dark:border-slate-700 shadow-sm p-8 sm:p-10 min-h-[720px]">
            <header className={`pb-5 mb-6 border-b-2 ${accent.border}`}>
              <h2 className="font-display text-3xl font-bold tracking-[-0.02em] text-slate-950">
                {cv.fullName || 'Votre nom'}
              </h2>
              <p className={`text-base font-medium mt-1 ${accent.text}`}>
                {cv.title || 'Votre titre professionnel'}
              </p>
              <div className="mt-3 flex flex-wrap gap-x-3 gap-y-1 text-[12.5px] text-slate-600">
                {[cv.email, cv.phone, cv.location, cv.website].filter(Boolean).map((item, i) => (
                  <span key={i}>
                    {i > 0 && <span className="mr-3 text-slate-300">·</span>}
                    {item}
                  </span>
                ))}
              </div>
            </header>

            {cv.summary && (
              <section className="mb-6">
                <h3 className={`text-xs font-bold tracking-[0.06em] uppercase mb-2 ${accent.text}`}>
                  Profil
                </h3>
                <p className="text-[13.5px] leading-relaxed text-slate-700">{cv.summary}</p>
              </section>
            )}

            {cv.experiences.length > 0 && (
              <section className="mb-6">
                <h3 className={`text-xs font-bold tracking-[0.06em] uppercase mb-3 ${accent.text}`}>
                  Expériences professionnelles
                </h3>
                <div className="space-y-4">
                  {cv.experiences.map((exp) => (
                    <div key={exp.id}>
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <div className="text-[14.5px] font-semibold text-slate-900">
                          {exp.role || 'Poste'}{' '}
                          {exp.company && (
                            <span className="font-normal text-slate-600">· {exp.company}</span>
                          )}
                        </div>
                        <span className="text-[12px] text-slate-500 tabular-nums">{exp.period}</span>
                      </div>
                      {exp.description && (
                        <p className="text-[13px] leading-relaxed text-slate-700 mt-1 whitespace-pre-line">
                          {exp.description}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </section>
            )}

            {cv.education.length > 0 && (
              <section className="mb-6">
                <h3 className={`text-xs font-bold tracking-[0.06em] uppercase mb-3 ${accent.text}`}>
                  Formation
                </h3>
                <div className="space-y-2.5">
                  {cv.education.map((edu) => (
                    <div key={edu.id} className="flex flex-wrap items-baseline justify-between gap-2">
                      <div>
                        <span className="text-[14px] font-semibold text-slate-900">
                          {edu.degree || 'Diplôme'}
                        </span>
                        {edu.school && (
                          <span className="text-[13px] text-slate-600"> — {edu.school}</span>
                        )}
                      </div>
                      <span className="text-[12px] text-slate-500 tabular-nums">{edu.period}</span>
                    </div>
                  ))}
                </div>
              </section>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-4 border-t border-slate-200">
              {skillsList.length > 0 && (
                <section>
                  <h3 className={`text-xs font-bold tracking-[0.06em] uppercase mb-2 ${accent.text}`}>
                    Compétences
                  </h3>
                  <p className="text-[13px] leading-relaxed text-slate-700">
                    {skillsList.join(' · ')}
                  </p>
                </section>
              )}
              {cv.languages && (
                <section>
                  <h3 className={`text-xs font-bold tracking-[0.06em] uppercase mb-2 ${accent.text}`}>
                    Langues
                  </h3>
                  <p className="text-[13px] leading-relaxed text-slate-700">{cv.languages}</p>
                </section>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
