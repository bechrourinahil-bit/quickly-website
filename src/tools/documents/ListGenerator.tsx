import React, { useState } from 'react';
import { Plus, Trash2, Check } from 'lucide-react';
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

interface ListItem {
  id: string;
  text: string;
  checked: boolean;
}

const TEMPLATES: Record<string, string[]> = {
  'Voyage week-end': [
    'Carte d’identité / passeport',
    'Billets et confirmations',
    'Chargeur téléphone et batterie externe',
    'Trousse de toilette',
    'Tenues adaptées à la météo',
    'Lunettes et écouteurs',
  ],
  'Lancement projet': [
    'Vérifier les textes et liens',
    'Tester l’affichage mobile',
    'Préparer les visuels de présentation',
    'Informer les premiers utilisateurs',
    'Programmer la publication de lancement',
    'Planifier un point de suivi à J+7',
  ],
  'Révisions examen': [
    'Regrouper tous les cours et fiches',
    'Lister les chapitres prioritaires',
    'Faire 2 sujets blancs chronométrés',
    'Revoir les erreurs fréquentes',
    'Préparer le matériel la veille',
  ],
  'Déménagement': [
    'Prévenir le fournisseur d’énergie',
    'Faire suivre le courrier',
    'Étiqueter chaque carton par pièce',
    'Garder un sac avec les essentiels',
    'Relever les compteurs le jour J',
  ],
};

export const ListGenerator: React.FC = () => {
  const [title, setTitle] = useLocalStorage('quickly_list_title', 'Ma checklist');
  const [items, setItems] = useLocalStorage<ListItem[]>('quickly_list_items', [
    { id: '1', text: 'Définir les objectifs principaux', checked: true },
    { id: '2', text: 'Rassembler les ressources nécessaires', checked: false },
    { id: '3', text: 'Valider la version finale avant envoi', checked: false },
  ]);
  const [singleInput, setSingleInput] = useState('');
  const [bulkInput, setBulkInput] = useState('');
  const { copiedKey, copy } = useCopyToClipboard();

  const addItem = () => {
    const t = singleInput.trim();
    if (!t) return;
    setItems((prev) => [...prev, { id: `li-${Date.now()}`, text: t, checked: false }]);
    setSingleInput('');
  };

  const importBulk = () => {
    const lines = bulkInput
      .split(/[\n,;]+/)
      .map((s) => s.trim().replace(/^[-*•]\s*/, ''))
      .filter(Boolean);
    if (!lines.length) return;
    setItems((prev) => [
      ...prev,
      ...lines.map((text, idx) => ({ id: `b-${Date.now()}-${idx}`, text, checked: false })),
    ]);
    setBulkInput('');
  };

  const applyTemplate = (name: string) => {
    setTitle(name);
    setItems(TEMPLATES[name].map((text, i) => ({ id: `tpl-${Date.now()}-${i}`, text, checked: false })));
  };

  const toggle = (id: string) => {
    setItems((prev) => prev.map((it) => (it.id === id ? { ...it, checked: !it.checked } : it)));
  };

  const remove = (id: string) => {
    setItems((prev) => prev.filter((it) => it.id !== id));
  };

  const doneCount = items.filter((i) => i.checked).length;

  const asMarkdown = `# ${title}\n${items.map((i) => `- [${i.checked ? 'x' : ' '}] ${i.text}`).join('\n')}`;
  const asPlain = `${title}\n${items.map((i) => `${i.checked ? '✓' : '○'} ${i.text}`).join('\n')}`;
  const asCsv = `Element,Statut\n${items.map((i) => `"${i.text.replace(/"/g, '""')}",${i.checked ? 'Fait' : 'A faire'}`).join('\n')}`;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-5 space-y-4">
        <Panel className="p-5 space-y-4">
          <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
            Modèles rapides
          </h3>
          <div className="grid grid-cols-2 gap-2">
            {Object.keys(TEMPLATES).map((name) => (
              <SecondaryButton
                key={name}
                onClick={() => applyTemplate(name)}
                className="justify-start text-xs px-3 py-2"
              >
                {name}
              </SecondaryButton>
            ))}
          </div>
        </Panel>

        <Panel className="p-5 space-y-3">
          <FieldLabel htmlFor="lg-bulk">Créer depuis un texte (une ligne ou virgule par élément)</FieldLabel>
          <TextArea
            id="lg-bulk"
            rows={4}
            value={bulkInput}
            onChange={(e) => setBulkInput(e.target.value)}
            placeholder="Exemple :&#10;Acheter des cahiers&#10;Imprimer le dossier&#10;Envoyer le mail"
          />
          <PrimaryButton onClick={importBulk} className="w-full" disabled={!bulkInput.trim()}>
            <Plus className="w-4 h-4" />
            Convertir en checklist
          </PrimaryButton>
        </Panel>
      </div>

      <Panel className="lg:col-span-7 p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <TextInput
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="font-display font-semibold text-base max-w-xs"
            aria-label="Titre de la liste"
          />
          <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            {doneCount} / {items.length} cochés
          </span>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            addItem();
          }}
          className="flex gap-2"
        >
          <TextInput
            value={singleInput}
            onChange={(e) => setSingleInput(e.target.value)}
            placeholder="Ajouter un élément à la liste..."
          />
          <PrimaryButton type="submit" disabled={!singleInput.trim()}>
            <Plus className="w-4 h-4" />
            Ajouter
          </PrimaryButton>
        </form>

        <div className="divide-y divide-slate-100 dark:divide-slate-800/80 border-t border-b border-slate-100 dark:border-slate-800/80">
          {items.length === 0 ? (
            <p className="py-8 text-center text-sm text-slate-500">
              Votre liste est vide. Ajoutez un élément ou choisissez un modèle.
            </p>
          ) : (
            items.map((item) => (
              <div key={item.id} className="flex items-center justify-between gap-3 py-2.5">
                <button
                  type="button"
                  onClick={() => toggle(item.id)}
                  className="flex items-center gap-3 text-left min-w-0 flex-1 cursor-pointer"
                >
                  <span
                    className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                      item.checked
                        ? 'bg-violet-600 border-violet-600 text-white'
                        : 'border-slate-300 dark:border-slate-600'
                    }`}
                  >
                    {item.checked && <Check className="w-3.5 h-3.5" />}
                  </span>
                  <span
                    className={`text-sm truncate ${
                      item.checked
                        ? 'line-through text-slate-400 dark:text-slate-500'
                        : 'text-slate-900 dark:text-slate-100'
                    }`}
                  >
                    {item.text}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => remove(item.id)}
                  className="text-slate-400 hover:text-rose-600 p-1 cursor-pointer shrink-0"
                  aria-label="Supprimer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-2">
            <CopyActionButton
              copied={copiedKey === 'lg-md'}
              onClick={() => copy(asMarkdown, 'lg-md')}
              label="Copier Markdown"
            />
            <CopyActionButton
              copied={copiedKey === 'lg-txt'}
              onClick={() => copy(asPlain, 'lg-txt')}
              label="Copier texte"
            />
            <CopyActionButton
              copied={copiedKey === 'lg-csv'}
              onClick={() => copy(asCsv, 'lg-csv')}
              label="Copier CSV"
            />
          </div>
          {items.length > 0 && (
            <button
              type="button"
              onClick={() => setItems([])}
              className="text-xs text-slate-500 hover:text-rose-600 cursor-pointer"
            >
              Vider la liste
            </button>
          )}
        </div>
      </Panel>
    </div>
  );
};
