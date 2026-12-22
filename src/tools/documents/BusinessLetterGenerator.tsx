import React, { useEffect, useState } from 'react';
import { Printer, RefreshCw } from 'lucide-react';
import { useCopyToClipboard, useLocalStorage } from '../../hooks/useLocalStorage';
import {
  Panel,
  FieldLabel,
  TextInput,
  SelectInput,
  PrimaryButton,
  SecondaryButton,
  CopyActionButton,
} from '../../components/ToolUI';

type LetterType = 'resiliation' | 'reclamation' | 'conge' | 'relance' | 'attestation' | 'remerciement';

const LETTER_TYPES: { id: LetterType; label: string; detailLabel: string; defaultDetail: string }[] = [
  { id: 'resiliation', label: 'Résiliation d’abonnement', detailLabel: 'Référence contrat / service', defaultDetail: 'Contrat n° AB-20491' },
  { id: 'reclamation', label: 'Réclamation client', detailLabel: 'Référence commande / problème', defaultDetail: 'Commande n° CMD-8842 (colis incomplet)' },
  { id: 'conge', label: 'Demande de congés', detailLabel: 'Dates souhaitées', defaultDetail: 'du 12 au 23 août inclus' },
  { id: 'relance', label: 'Relance de facture', detailLabel: 'N° facture et montant', defaultDetail: 'Facture n° F-2026-041 de 1 250 € TTC' },
  { id: 'attestation', label: 'Demande d’attestation', detailLabel: 'Type d’attestation', defaultDetail: 'attestation d’emploi / de scolarité' },
  { id: 'remerciement', label: 'Lettre de remerciement', detailLabel: 'Motif de l’échange', defaultDetail: 'notre entretien du 14 mars' },
];

interface BusinessLetterData {
  type: LetterType;
  sender: string;
  recipient: string;
  city: string;
  detail: string;
}

const DEFAULT_LETTER: BusinessLetterData = {
  type: 'resiliation',
  sender: 'Sophie Bernard',
  recipient: 'Service Client – Société Exemple',
  city: 'Bordeaux',
  detail: LETTER_TYPES[0].defaultDetail,
};

function composeBusinessLetter(d: BusinessLetterData): string {
  const today = new Date().toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
  const map: Record<LetterType, { subject: string; content: string }> = {
    resiliation: {
      subject: `Résiliation — ${d.detail}`,
      content: `Madame, Monsieur,\n\nPar la présente, je vous informe de ma décision de résilier mon abonnement (${d.detail}) à compter de la date d’échéance prévue par les conditions générales.\n\nJe vous remercie de bien vouloir me confirmer par écrit la prise en compte de cette résiliation ainsi que la date effective de clôture.`,
    },
    reclamation: {
      subject: `Réclamation concernant ${d.detail}`,
      content: `Madame, Monsieur,\n\nJe me permets de vous contacter au sujet de ${d.detail}, pour lequel je rencontre une difficulté non résolue.\n\nConformément à vos engagements de service, je vous remercie de bien vouloir examiner ce dossier dans les meilleurs délais et de m’indiquer la solution retenue (remboursement, remplacement ou régularisation).`,
    },
    conge: {
      subject: `Demande de congés (${d.detail})`,
      content: `Madame, Monsieur,\n\nJe souhaite par la présente solliciter une période de congés ${d.detail}.\n\nJe m’assurerai en amont que l’ensemble de mes dossiers en cours soit correctement suivi et transmis afin de garantir la continuité de l’activité.\n\nDans l’attente de votre accord, je reste disponible pour en discuter.`,
    },
    relance: {
      subject: `Relance amiable — ${d.detail}`,
      content: `Madame, Monsieur,\n\nSauf erreur ou omission de ma part, le règlement relatif à ${d.detail} ne m’est pas encore parvenu à ce jour.\n\nJe vous remercie de bien vouloir procéder à sa régularisation dans les prochains jours, ou de me confirmer la date de virement si le paiement est déjà en cours.`,
    },
    attestation: {
      subject: `Demande de ${d.detail}`,
      content: `Madame, Monsieur,\n\nDans le cadre de démarches administratives, je vous serais reconnaissant(e) de bien vouloir me délivrer une ${d.detail}.\n\nJe vous remercie par avance de bien vouloir me la transmettre par courrier électronique ou en format papier dès que possible.`,
    },
    remerciement: {
      subject: `Remerciements suite à ${d.detail}`,
      content: `Madame, Monsieur,\n\nJe tiens à vous remercier chaleureusement pour le temps accordé lors de ${d.detail}.\n\nCet échange a été particulièrement enrichissant et confirme tout l’intérêt que je porte à notre collaboration future. Je reste bien entendu à votre disposition pour toute précision complémentaire.`,
    },
  };

  const chosen = map[d.type];
  return `${d.sender}\n\n${d.city}, le ${today}\n\nÀ l’attention de : ${d.recipient}\nObjet : ${chosen.subject}\n\n${chosen.content}\n\nVeuillez agréer, Madame, Monsieur, l’expression de mes salutations distinguées.\n\n${d.sender}`;
}

export const BusinessLetterGenerator: React.FC = () => {
  const [data, setData] = useLocalStorage<BusinessLetterData>('quickly_business_letter', DEFAULT_LETTER);
  const [body, setBody] = useState(() => composeBusinessLetter(data));
  const { copiedKey, copy } = useCopyToClipboard();

  const meta = LETTER_TYPES.find((l) => l.id === data.type) || LETTER_TYPES[0];

  useEffect(() => {
    setBody(composeBusinessLetter(data));
  }, [data]);

  const update = <K extends keyof BusinessLetterData>(k: K, v: BusinessLetterData[K]) => {
    setData((prev) => ({ ...prev, [k]: v }));
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start print:block">
      <Panel className="no-print lg:col-span-5 p-5 sm:p-6 space-y-4">
        <div>
          <FieldLabel htmlFor="bl-type">Modèle de lettre</FieldLabel>
          <SelectInput
            id="bl-type"
            value={data.type}
            onChange={(e) => {
              const next = e.target.value as LetterType;
              const found = LETTER_TYPES.find((l) => l.id === next);
              setData((prev) => ({
                ...prev,
                type: next,
                detail: found ? found.defaultDetail : prev.detail,
              }));
            }}
          >
            {LETTER_TYPES.map((l) => (
              <option key={l.id} value={l.id}>
                {l.label}
              </option>
            ))}
          </SelectInput>
        </div>

        <div>
          <FieldLabel htmlFor="bl-sender">Expéditeur</FieldLabel>
          <TextInput id="bl-sender" value={data.sender} onChange={(e) => update('sender', e.target.value)} />
        </div>

        <div>
          <FieldLabel htmlFor="bl-rec">Destinataire</FieldLabel>
          <TextInput id="bl-rec" value={data.recipient} onChange={(e) => update('recipient', e.target.value)} />
        </div>

        <div>
          <FieldLabel htmlFor="bl-city">Ville</FieldLabel>
          <TextInput id="bl-city" value={data.city} onChange={(e) => update('city', e.target.value)} />
        </div>

        <div>
          <FieldLabel htmlFor="bl-detail">{meta.detailLabel}</FieldLabel>
          <TextInput id="bl-detail" value={data.detail} onChange={(e) => update('detail', e.target.value)} />
        </div>
      </Panel>

      <div className="lg:col-span-7 space-y-3">
        <div className="no-print flex flex-wrap items-center justify-between gap-2 px-1">
          <span className="text-xs text-slate-500 dark:text-slate-400">
            Modèle : {meta.label}
          </span>
          <div className="flex flex-wrap items-center gap-2">
            <SecondaryButton onClick={() => setBody(composeBusinessLetter(data))} className="px-3 py-1.5 text-xs">
              <RefreshCw className="w-3.5 h-3.5" />
              Régénérer
            </SecondaryButton>
            <CopyActionButton copied={copiedKey === 'bl-copy'} onClick={() => copy(body, 'bl-copy')} />
            <PrimaryButton onClick={() => window.print()} className="px-3.5 py-1.5 text-xs">
              <Printer className="w-3.5 h-3.5" />
              Imprimer
            </PrimaryButton>
          </div>
        </div>
        <div className="print-only-area rounded-xl bg-white dark:bg-[#111520] border border-slate-200 dark:border-slate-800 p-6 sm:p-8">
          <textarea
            value={body}
            onChange={(e) => setBody(e.target.value)}
            rows={18}
            className="print:hidden w-full bg-transparent text-[14.5px] leading-relaxed text-slate-900 dark:text-slate-100 focus:outline-none resize-y"
          />
          <div className="hidden print:block whitespace-pre-line text-[14px] leading-relaxed text-slate-900">
            {body}
          </div>
        </div>
      </div>
    </div>
  );
};
