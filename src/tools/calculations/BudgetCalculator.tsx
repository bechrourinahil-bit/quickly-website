import React, { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { useLocalStorage } from '../../hooks/useLocalStorage';
import { Panel, FieldLabel, TextInput, SelectInput, PrimaryButton } from '../../components/ToolUI';

type EntryType = 'income' | 'fixed' | 'variable';

interface BudgetEntry {
  id: string;
  label: string;
  amount: number;
  type: EntryType;
}

const DEFAULT_ENTRIES: BudgetEntry[] = [
  { id: 'b1', label: 'Salaire net', amount: 2400, type: 'income' },
  { id: 'b2', label: 'Loyer & charges', amount: 850, type: 'fixed' },
  { id: 'b3', label: 'Internet & téléphone', amount: 45, type: 'fixed' },
  { id: 'b4', label: 'Transports', amount: 75, type: 'fixed' },
  { id: 'b5', label: 'Courses alimentaires', amount: 340, type: 'variable' },
  { id: 'b6', label: 'Sorties & loisirs', amount: 180, type: 'variable' },
];

const euro = (v: number) =>
  v.toLocaleString('fr-FR', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 });

export const BudgetCalculator: React.FC = () => {
  const [entries, setEntries] = useLocalStorage<BudgetEntry[]>('quickly_budget', DEFAULT_ENTRIES);
  const [label, setLabel] = useState('');
  const [amount, setAmount] = useState('');
  const [type, setType] = useState<EntryType>('variable');

  const addEntry = (e: React.FormEvent) => {
    e.preventDefault();
    const num = Number(amount);
    if (!label.trim() || !Number.isFinite(num) || num <= 0) return;
    setEntries((prev) => [
      ...prev,
      { id: `b-${Date.now()}`, label: label.trim(), amount: num, type },
    ]);
    setLabel('');
    setAmount('');
  };

  const remove = (id: string) => setEntries((prev) => prev.filter((e) => e.id !== id));

  const income = entries.filter((e) => e.type === 'income').reduce((s, e) => s + e.amount, 0);
  const fixed = entries.filter((e) => e.type === 'fixed').reduce((s, e) => s + e.amount, 0);
  const variable = entries.filter((e) => e.type === 'variable').reduce((s, e) => s + e.amount, 0);
  const totalExpenses = fixed + variable;
  const balance = income - totalExpenses;
  const savingsRate = income > 0 ? (balance / income) * 100 : 0;

  const fixedPct = income > 0 ? Math.min(100, (fixed / income) * 100) : 0;
  const varPct = income > 0 ? Math.min(100, (variable / income) * 100) : 0;
  const savePct = income > 0 ? Math.max(0, (balance / income) * 100) : 0;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <Panel className="p-4">
          <div className="text-xs text-slate-500">Revenus mensuels</div>
          <div className="font-mono text-2xl font-semibold text-emerald-600 dark:text-emerald-400 tabular-nums mt-0.5">
            {euro(income)}
          </div>
        </Panel>
        <Panel className="p-4">
          <div className="text-xs text-slate-500">Dépenses totales</div>
          <div className="font-mono text-2xl font-semibold text-slate-900 dark:text-white tabular-nums mt-0.5">
            {euro(totalExpenses)}
          </div>
        </Panel>
        <Panel className="p-4">
          <div className="text-xs text-slate-500">Reste disponible</div>
          <div className={`font-mono text-2xl font-semibold tabular-nums mt-0.5 ${balance >= 0 ? 'text-violet-600 dark:text-violet-400' : 'text-rose-600 dark:text-rose-400'}`}>
            {euro(balance)}
          </div>
        </Panel>
        <Panel className="p-4">
          <div className="text-xs text-slate-500">Taux d’épargne</div>
          <div className="font-mono text-2xl font-semibold text-slate-900 dark:text-white tabular-nums mt-0.5">
            {savingsRate.toFixed(1)} %
          </div>
        </Panel>
      </div>

      {/* Distribution bar */}
      <Panel className="p-5 space-y-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
            Répartition vs repère 50 / 30 / 20
          </h3>
          <span className="text-xs text-slate-500">Besoins fixes 50% · Variables 30% · Épargne 20%</span>
        </div>
        <div className="h-3 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden flex">
          <div className="bg-blue-600 h-full transition-all" style={{ width: `${fixedPct}%` }} title={`Fixes : ${fixedPct.toFixed(1)}%`} />
          <div className="bg-violet-500 h-full transition-all" style={{ width: `${varPct}%` }} title={`Variables : ${varPct.toFixed(1)}%`} />
          <div className="bg-emerald-500 h-full transition-all" style={{ width: `${savePct}%` }} title={`Épargne : ${savePct.toFixed(1)}%`} />
        </div>
        <div className="flex flex-wrap gap-x-5 gap-y-1 text-xs text-slate-600 dark:text-slate-400 tabular-nums">
          <span>Fixes : <strong className="text-blue-600 dark:text-blue-400">{fixedPct.toFixed(1)}%</strong> ({euro(fixed)})</span>
          <span>Variables : <strong className="text-violet-600 dark:text-violet-400">{varPct.toFixed(1)}%</strong> ({euro(variable)})</span>
          <span>Épargne : <strong className="text-emerald-600 dark:text-emerald-400">{savePct.toFixed(1)}%</strong> ({euro(Math.max(0, balance))})</span>
        </div>
      </Panel>

      {/* Add form */}
      <Panel className="p-5">
        <form onSubmit={addEntry} className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
          <div className="md:col-span-5">
            <FieldLabel htmlFor="bg-lbl">Intitulé</FieldLabel>
            <TextInput id="bg-lbl" value={label} onChange={(e) => setLabel(e.target.value)} placeholder="Ex : Freelance, Assurance, Restaurants" />
          </div>
          <div className="md:col-span-3">
            <FieldLabel htmlFor="bg-amt">Montant (€)</FieldLabel>
            <TextInput id="bg-amt" type="number" min="1" step="any" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="150" className="font-mono tabular-nums" />
          </div>
          <div className="md:col-span-2">
            <FieldLabel htmlFor="bg-type">Type</FieldLabel>
            <SelectInput id="bg-type" value={type} onChange={(e) => setType(e.target.value as EntryType)}>
              <option value="income">Revenu</option>
              <option value="fixed">Charge fixe</option>
              <option value="variable">Variable</option>
            </SelectInput>
          </div>
          <div className="md:col-span-2">
            <PrimaryButton type="submit" className="w-full">
              <Plus className="w-4 h-4" />
              Ajouter
            </PrimaryButton>
          </div>
        </form>
      </Panel>

      {/* Entries grouped */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {[
          { key: 'income' as const, title: 'Revenus', total: income, color: 'text-emerald-600 dark:text-emerald-400' },
          { key: 'fixed' as const, title: 'Charges fixes', total: fixed, color: 'text-blue-600 dark:text-blue-400' },
          { key: 'variable' as const, title: 'Dépenses variables', total: variable, color: 'text-violet-600 dark:text-violet-400' },
        ].map((group) => {
          const list = entries.filter((e) => e.type === group.key);
          return (
            <Panel key={group.key} className="p-4 sm:p-5 space-y-3">
              <div className="flex items-baseline justify-between">
                <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white">{group.title}</h3>
                <span className={`font-mono text-sm font-semibold tabular-nums ${group.color}`}>{euro(group.total)}</span>
              </div>
              <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
                {list.length === 0 ? (
                  <p className="py-4 text-xs text-slate-400 text-center">Aucun poste</p>
                ) : (
                  list.map((item) => (
                    <div key={item.id} className="flex items-center justify-between gap-2 py-2">
                      <span className="text-sm text-slate-700 dark:text-slate-300 truncate">{item.label}</span>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="font-mono text-sm text-slate-900 dark:text-white tabular-nums">
                          {euro(item.amount)}
                        </span>
                        <button
                          type="button"
                          onClick={() => remove(item.id)}
                          className="text-slate-400 hover:text-rose-600 p-1 cursor-pointer"
                          aria-label="Supprimer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </Panel>
          );
        })}
      </div>
    </div>
  );
};
