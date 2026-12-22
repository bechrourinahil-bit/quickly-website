import React, { useCallback, useEffect, useState } from 'react';
import { RefreshCw, ShieldCheck } from 'lucide-react';
import { useCopyToClipboard } from '../../hooks/useLocalStorage';
import { Panel, FieldLabel, PrimaryButton, CopyActionButton, SegmentedTabs } from '../../components/ToolUI';

type Mode = 'password' | 'passphrase';

const WORDS = [
  'atlas', 'brise', 'calme', 'delta', 'eclat', 'foret', 'grain', 'horizon', 'ivoire', 'jardin',
  'lagon', 'marbre', 'nuage', 'ocean', 'phare', 'quartz', 'riviere', 'soleil', 'tigre', 'vallee',
  'zenith', 'ambre', 'bolide', 'corail', 'dune', 'etincelle', 'falaise', 'galet', 'iris', 'jasmin',
  'lyre', 'mistral', 'nacelle', 'opale', 'plume', 'rayon', 'saphir', 'torche', 'vague', 'zephyr',
];

function secureRandomInt(max: number): number {
  const arr = new Uint32Array(1);
  window.crypto.getRandomValues(arr);
  return arr[0] % max;
}

export const PasswordGenerator: React.FC = () => {
  const [mode, setMode] = useState<Mode>('password');
  const [length, setLength] = useState(18);
  const [wordCount, setWordCount] = useState(4);
  const [upper, setUpper] = useState(true);
  const [lower, setLower] = useState(true);
  const [digits, setDigits] = useState(true);
  const [symbols, setSymbols] = useState(true);
  const [excludeAmbiguous, setExcludeAmbiguous] = useState(true);
  const [passwords, setPasswords] = useState<string[]>([]);
  const { copiedKey, copy } = useCopyToClipboard();

  const buildOne = useCallback((): string => {
    if (mode === 'passphrase') {
      const picked = Array.from({ length: wordCount }, () => {
        const w = WORDS[secureRandomInt(WORDS.length)];
        return w.charAt(0).toUpperCase() + w.slice(1);
      });
      return `${picked.join('-')}-${10 + secureRandomInt(89)}`;
    }

    let charset = '';
    if (lower) charset += excludeAmbiguous ? 'abcdefghjkmnpqrstuvwxyz' : 'abcdefghijklmnopqrstuvwxyz';
    if (upper) charset += excludeAmbiguous ? 'ABCDEFGHJKMNPQRSTUVWXYZ' : 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    if (digits) charset += excludeAmbiguous ? '23456789' : '0123456789';
    if (symbols) charset += '!@#$%&*-_=+?';
    if (!charset) charset = 'abcdefghjkmnpqrstuvwxyz23456789';

    return Array.from({ length }, () => charset[secureRandomInt(charset.length)]).join('');
  }, [mode, length, wordCount, upper, lower, digits, symbols, excludeAmbiguous]);

  const generateBatch = useCallback(() => {
    setPasswords(Array.from({ length: 5 }, () => buildOne()));
  }, [buildOne]);

  useEffect(() => {
    generateBatch();
  }, [generateBatch]);

  const entropyBits = (() => {
    if (mode === 'passphrase') {
      return Math.round(wordCount * Math.log2(WORDS.length) + Math.log2(90));
    }
    let pool = 0;
    if (lower) pool += excludeAmbiguous ? 23 : 26;
    if (upper) pool += excludeAmbiguous ? 23 : 26;
    if (digits) pool += excludeAmbiguous ? 8 : 10;
    if (symbols) pool += 12;
    if (pool === 0) pool = 31;
    return Math.round(length * Math.log2(pool));
  })();

  const strengthLabel =
    entropyBits >= 90 ? 'Très élevé' : entropyBits >= 65 ? 'Robuste' : entropyBits >= 45 ? 'Moyen' : 'Faible';
  const strengthColor =
    entropyBits >= 90
      ? 'text-emerald-600 dark:text-emerald-400'
      : entropyBits >= 65
      ? 'text-blue-600 dark:text-blue-400'
      : entropyBits >= 45
      ? 'text-amber-600 dark:text-amber-400'
      : 'text-rose-600 dark:text-rose-400';

  const mainPassword = passwords[0] || '';

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <Panel className="lg:col-span-5 p-5 sm:p-6 space-y-5">
        <SegmentedTabs<Mode>
          value={mode}
          onChange={setMode}
          options={[
            { value: 'password', label: 'Mot de passe' },
            { value: 'passphrase', label: 'Phrase secrète' },
          ]}
        />

        {mode === 'password' ? (
          <>
            <div>
              <FieldLabel hint={`${length} caractères`}>Longueur</FieldLabel>
              <input
                type="range"
                min={6}
                max={48}
                value={length}
                onChange={(e) => setLength(Number(e.target.value))}
                className="w-full accent-violet-600 cursor-pointer"
              />
            </div>

            <div className="space-y-2.5">
              {[
                { label: 'Majuscules (A–Z)', checked: upper, set: setUpper },
                { label: 'Minuscules (a–z)', checked: lower, set: setLower },
                { label: 'Chiffres (0–9)', checked: digits, set: setDigits },
                { label: 'Symboles (!@#$%&*)', checked: symbols, set: setSymbols },
                { label: 'Exclure les caractères ambigus (0, O, l, 1)', checked: excludeAmbiguous, set: setExcludeAmbiguous },
              ].map((opt) => (
                <label key={opt.label} className="flex items-center gap-2.5 text-sm text-slate-700 dark:text-slate-300 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={opt.checked}
                    onChange={(e) => opt.set(e.target.checked)}
                    className="rounded border-slate-300 text-violet-600 focus:ring-violet-500"
                  />
                  {opt.label}
                </label>
              ))}
            </div>
          </>
        ) : (
          <div>
            <FieldLabel hint={`${wordCount} mots`}>Nombre de mots</FieldLabel>
            <input
              type="range"
              min={3}
              max={7}
              value={wordCount}
              onChange={(e) => setWordCount(Number(e.target.value))}
              className="w-full accent-violet-600 cursor-pointer"
            />
          </div>
        )}

        <PrimaryButton onClick={generateBatch} className="w-full">
          <RefreshCw className="w-4 h-4" />
          Générer 5 nouvelles options
        </PrimaryButton>
      </Panel>

      <div className="lg:col-span-7 space-y-4">
        <Panel className="p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
              <ShieldCheck className="w-4 h-4 text-violet-600 dark:text-violet-400" />
              Généré localement (crypto.getRandomValues)
            </span>
            <span className={`text-xs font-medium tabular-nums ${strengthColor}`}>
              Niveau : {strengthLabel} ({entropyBits} bits)
            </span>
          </div>

          <div className="rounded-xl bg-slate-50 dark:bg-[#0D111A] border border-slate-200 dark:border-slate-800 p-4 flex items-center justify-between gap-3">
            <code className="font-mono text-base sm:text-lg font-semibold text-slate-950 dark:text-white break-all">
              {mainPassword}
            </code>
            <CopyActionButton
              copied={copiedKey === 'pw-main'}
              onClick={() => copy(mainPassword, 'pw-main')}
            />
          </div>
        </Panel>

        <Panel className="p-5 space-y-2">
          <div className="text-xs font-medium text-slate-500 mb-2">Autres propositions</div>
          <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
            {passwords.slice(1).map((pw, idx) => (
              <div key={`${idx}-${pw}`} className="flex items-center justify-between gap-3 py-2.5">
                <code className="font-mono text-sm text-slate-800 dark:text-slate-200 break-all">
                  {pw}
                </code>
                <CopyActionButton
                  copied={copiedKey === `pw-${idx}`}
                  onClick={() => copy(pw, `pw-${idx}`)}
                />
              </div>
            ))}
          </div>
        </Panel>
      </div>
    </div>
  );
};
