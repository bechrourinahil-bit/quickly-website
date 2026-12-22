import React, { useState } from 'react';
import { useCopyToClipboard } from '../../hooks/useLocalStorage';
import { Panel, FieldLabel, TextInput, CopyActionButton } from '../../components/ToolUI';

const fmt = (n: number) =>
  Number.isFinite(n)
    ? n.toLocaleString('fr-FR', { maximumFractionDigits: 4 })
    : '—';

export const PercentageCalculator: React.FC = () => {
  // 1. X% of Y
  const [p1, setP1] = useState('20');
  const [v1, setV1] = useState('150');

  // 2. X is what % of Y
  const [part, setPart] = useState('45');
  const [total, setTotal] = useState('180');

  // 3. Variation between A and B
  const [fromVal, setFromVal] = useState('120');
  const [toVal, setToVal] = useState('156');

  // 4. Add / Subtract % (TVA / remise)
  const [base, setBase] = useState('100');
  const [rate, setRate] = useState('20');

  const { copiedKey, copy } = useCopyToClipboard();

  const res1 = (Number(p1) / 100) * Number(v1);
  const res2 = Number(total) !== 0 ? (Number(part) / Number(total)) * 100 : NaN;
  const res3 =
    Number(fromVal) !== 0
      ? ((Number(toVal) - Number(fromVal)) / Number(fromVal)) * 100
      : NaN;
  const added = Number(base) * (1 + Number(rate) / 100);
  const removed = Number(base) * (1 - Number(rate) / 100);

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
      {/* Mode 1 */}
      <Panel className="p-5 sm:p-6 space-y-4">
        <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
          Calculer X % d’un nombre
        </h3>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <FieldLabel htmlFor="pc-p1">Pourcentage (%)</FieldLabel>
            <TextInput id="pc-p1" type="number" value={p1} onChange={(e) => setP1(e.target.value)} className="font-mono tabular-nums" />
          </div>
          <div>
            <FieldLabel htmlFor="pc-v1">Valeur totale</FieldLabel>
            <TextInput id="pc-v1" type="number" value={v1} onChange={(e) => setV1(e.target.value)} className="font-mono tabular-nums" />
          </div>
        </div>
        <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3">
          <div>
            <div className="text-xs text-slate-500">Résultat</div>
            <div className="font-mono text-2xl font-semibold text-violet-600 dark:text-violet-400 tabular-nums">
              {fmt(res1)}
            </div>
          </div>
          <CopyActionButton copied={copiedKey === 'r1'} onClick={() => copy(fmt(res1), 'r1')} />
        </div>
      </Panel>

      {/* Mode 2 */}
      <Panel className="p-5 sm:p-6 space-y-4">
        <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
          Part en pourcentage
        </h3>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <FieldLabel htmlFor="pc-part">Valeur partielle</FieldLabel>
            <TextInput id="pc-part" type="number" value={part} onChange={(e) => setPart(e.target.value)} className="font-mono tabular-nums" />
          </div>
          <div>
            <FieldLabel htmlFor="pc-tot">Valeur totale</FieldLabel>
            <TextInput id="pc-tot" type="number" value={total} onChange={(e) => setTotal(e.target.value)} className="font-mono tabular-nums" />
          </div>
        </div>
        <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3">
          <div>
            <div className="text-xs text-slate-500">Proportion</div>
            <div className="font-mono text-2xl font-semibold text-violet-600 dark:text-violet-400 tabular-nums">
              {fmt(res2)} %
            </div>
          </div>
          <CopyActionButton copied={copiedKey === 'r2'} onClick={() => copy(`${fmt(res2)} %`, 'r2')} />
        </div>
      </Panel>

      {/* Mode 3 */}
      <Panel className="p-5 sm:p-6 space-y-4">
        <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
          Variation en pourcentage
        </h3>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <FieldLabel htmlFor="pc-from">Valeur initiale</FieldLabel>
            <TextInput id="pc-from" type="number" value={fromVal} onChange={(e) => setFromVal(e.target.value)} className="font-mono tabular-nums" />
          </div>
          <div>
            <FieldLabel htmlFor="pc-to">Valeur finale</FieldLabel>
            <TextInput id="pc-to" type="number" value={toVal} onChange={(e) => setToVal(e.target.value)} className="font-mono tabular-nums" />
          </div>
        </div>
        <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3">
          <div>
            <div className="text-xs text-slate-500">Évolution</div>
            <div
              className={`font-mono text-2xl font-semibold tabular-nums ${
                res3 > 0
                  ? 'text-emerald-600 dark:text-emerald-400'
                  : res3 < 0
                  ? 'text-rose-600 dark:text-rose-400'
                  : 'text-slate-900 dark:text-white'
              }`}
            >
              {Number.isFinite(res3) && res3 > 0 ? '+' : ''}
              {fmt(res3)} %
            </div>
          </div>
          <CopyActionButton copied={copiedKey === 'r3'} onClick={() => copy(`${fmt(res3)} %`, 'r3')} />
        </div>
      </Panel>

      {/* Mode 4 */}
      <Panel className="p-5 sm:p-6 space-y-4">
        <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
          Ajouter ou retirer un taux (TVA / remise)
        </h3>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <FieldLabel htmlFor="pc-base">Montant initial</FieldLabel>
            <TextInput id="pc-base" type="number" value={base} onChange={(e) => setBase(e.target.value)} className="font-mono tabular-nums" />
          </div>
          <div>
            <FieldLabel htmlFor="pc-rate">Taux (%)</FieldLabel>
            <TextInput id="pc-rate" type="number" value={rate} onChange={(e) => setRate(e.target.value)} className="font-mono tabular-nums" />
          </div>
        </div>
        <div className="pt-3 border-t border-slate-100 dark:border-slate-800 grid grid-cols-2 gap-4">
          <div>
            <div className="text-xs text-slate-500">Avec +{rate || 0} %</div>
            <div className="font-mono text-xl font-semibold text-emerald-600 dark:text-emerald-400 tabular-nums mt-0.5">
              {fmt(added)}
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-500">Avec −{rate || 0} %</div>
            <div className="font-mono text-xl font-semibold text-rose-600 dark:text-rose-400 tabular-nums mt-0.5">
              {fmt(removed)}
            </div>
          </div>
        </div>
      </Panel>
    </div>
  );
};
