import React, { useState } from 'react';
import { Plus, Trash2, Check, Minus } from 'lucide-react';
import { useLocalStorage } from '../../hooks/useLocalStorage';
import { Panel, FieldLabel, TextInput, PrimaryButton, SecondaryButton } from '../../components/ToolUI';

interface GoalStep {
  id: string;
  label: string;
  done: boolean;
}

interface Goal {
  id: string;
  title: string;
  category: string;
  current: number;
  target: number;
  unit: string;
  deadline: string;
  steps: GoalStep[];
}

const DEFAULT_GOALS: Goal[] = [
  {
    id: 'g-1',
    title: 'Lire 12 livres cette année',
    category: 'Culture',
    current: 4,
    target: 12,
    unit: 'livres',
    deadline: '2026-12-31',
    steps: [
      { id: 'gs-1', label: 'Choisir les 3 prochains titres', done: true },
      { id: 'gs-2', label: 'Lire 20 minutes par soir', done: false },
    ],
  },
  {
    id: 'g-2',
    title: 'Constituer une épargne de sécurité',
    category: 'Finance',
    current: 1800,
    target: 3000,
    unit: '€',
    deadline: '2027-06-01',
    steps: [
      { id: 'gs-3', label: 'Automatiser le virement mensuel', done: true },
    ],
  },
];

export const GoalTracker: React.FC = () => {
  const [goals, setGoals] = useLocalStorage<Goal[]>('quickly_goals', DEFAULT_GOALS);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Perso');
  const [target, setTarget] = useState('10');
  const [unit, setUnit] = useState('séances');
  const [deadline, setDeadline] = useState('');
  const [stepDrafts, setStepDrafts] = useState<Record<string, string>>({});

  const addGoal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const tgt = Math.max(1, Number(target) || 1);
    setGoals((prev) => [
      {
        id: `g-${Date.now()}`,
        title: title.trim(),
        category: category.trim() || 'Général',
        current: 0,
        target: tgt,
        unit: unit.trim(),
        deadline,
        steps: [],
      },
      ...prev,
    ]);
    setTitle('');
  };

  const adjustProgress = (id: string, delta: number) => {
    setGoals((prev) =>
      prev.map((g) => {
        if (g.id !== id) return g;
        const stepSize = g.target >= 100 ? 50 : 1;
        return { ...g, current: Math.max(0, Math.min(g.target, g.current + delta * stepSize)) };
      })
    );
  };

  const removeGoal = (id: string) => {
    setGoals((prev) => prev.filter((g) => g.id !== id));
  };

  const addStep = (goalId: string) => {
    const label = (stepDrafts[goalId] || '').trim();
    if (!label) return;
    setGoals((prev) =>
      prev.map((g) =>
        g.id === goalId
          ? { ...g, steps: [...g.steps, { id: `st-${Date.now()}`, label, done: false }] }
          : g
      )
    );
    setStepDrafts((d) => ({ ...d, [goalId]: '' }));
  };

  const toggleStep = (goalId: string, stepId: string) => {
    setGoals((prev) =>
      prev.map((g) =>
        g.id === goalId
          ? { ...g, steps: g.steps.map((s) => (s.id === stepId ? { ...s, done: !s.done } : s)) }
          : g
      )
    );
  };

  return (
    <div className="space-y-6">
      <Panel className="p-5">
        <form onSubmit={addGoal} className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
          <div className="md:col-span-4">
            <FieldLabel htmlFor="gt-title">Nouvel objectif</FieldLabel>
            <TextInput id="gt-title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Ex : Courir 100 km ce mois" />
          </div>
          <div className="md:col-span-2">
            <FieldLabel htmlFor="gt-cat">Catégorie</FieldLabel>
            <TextInput id="gt-cat" value={category} onChange={(e) => setCategory(e.target.value)} />
          </div>
          <div className="md:col-span-2">
            <FieldLabel htmlFor="gt-tgt">Cible</FieldLabel>
            <TextInput id="gt-tgt" type="number" min="1" value={target} onChange={(e) => setTarget(e.target.value)} className="tabular-nums" />
          </div>
          <div className="md:col-span-1">
            <FieldLabel htmlFor="gt-unit">Unité</FieldLabel>
            <TextInput id="gt-unit" value={unit} onChange={(e) => setUnit(e.target.value)} placeholder="km" />
          </div>
          <div className="md:col-span-2">
            <FieldLabel htmlFor="gt-due">Échéance</FieldLabel>
            <TextInput id="gt-due" type="date" value={deadline} onChange={(e) => setDeadline(e.target.value)} />
          </div>
          <div className="md:col-span-1">
            <PrimaryButton type="submit" className="w-full px-3" aria-label="Créer l'objectif">
              <Plus className="w-4 h-4" />
            </PrimaryButton>
          </div>
        </form>
      </Panel>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {goals.length === 0 ? (
          <Panel className="md:col-span-2 p-10 text-center text-sm text-slate-500">
            Aucun objectif enregistré. Créez votre premier objectif ci-dessus.
          </Panel>
        ) : (
          goals.map((goal) => {
            const pct = Math.min(100, Math.round((goal.current / goal.target) * 100));
            return (
              <Panel key={goal.id} className="p-5 space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="text-xs text-slate-400 dark:text-slate-500">
                      {goal.category}
                      {goal.deadline && ` · Échéance ${new Date(goal.deadline + 'T00:00:00').toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' })}`}
                    </div>
                    <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white mt-0.5">
                      {goal.title}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeGoal(goal.id)}
                    className="text-slate-400 hover:text-rose-600 p-1 cursor-pointer"
                    aria-label="Supprimer l'objectif"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-mono tabular-nums text-slate-700 dark:text-slate-300">
                      {goal.current} / {goal.target} {goal.unit}
                    </span>
                    <span className="font-mono font-semibold text-violet-600 dark:text-violet-400 tabular-nums">
                      {pct}%
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-200 ${
                        pct === 100 ? 'bg-emerald-500' : 'bg-gradient-to-r from-violet-600 to-blue-600'
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <div className="flex items-center gap-2 pt-1">
                    <SecondaryButton onClick={() => adjustProgress(goal.id, -1)} className="px-2.5 py-1 text-xs">
                      <Minus className="w-3.5 h-3.5" />
                    </SecondaryButton>
                    <SecondaryButton onClick={() => adjustProgress(goal.id, 1)} className="px-2.5 py-1 text-xs">
                      <Plus className="w-3.5 h-3.5" />
                    </SecondaryButton>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 dark:border-slate-800/80 space-y-2">
                  {goal.steps.map((step) => (
                    <button
                      key={step.id}
                      type="button"
                      onClick={() => toggleStep(goal.id, step.id)}
                      className="flex items-center gap-2 text-left text-xs w-full cursor-pointer"
                    >
                      <span
                        className={`w-4 h-4 rounded border flex items-center justify-center shrink-0 ${
                          step.done ? 'bg-violet-600 border-violet-600 text-white' : 'border-slate-300 dark:border-slate-600'
                        }`}
                      >
                        {step.done && <Check className="w-3 h-3" />}
                      </span>
                      <span className={step.done ? 'line-through text-slate-400' : 'text-slate-700 dark:text-slate-300'}>
                        {step.label}
                      </span>
                    </button>
                  ))}
                  <div className="flex gap-2 pt-1">
                    <TextInput
                      value={stepDrafts[goal.id] || ''}
                      onChange={(e) => setStepDrafts((d) => ({ ...d, [goal.id]: e.target.value }))}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          addStep(goal.id);
                        }
                      }}
                      placeholder="Ajouter une sous-étape..."
                      className="py-1.5 text-xs"
                    />
                    <SecondaryButton onClick={() => addStep(goal.id)} className="px-2.5 py-1 text-xs">
                      OK
                    </SecondaryButton>
                  </div>
                </div>
              </Panel>
            );
          })
        )}
      </div>
    </div>
  );
};
