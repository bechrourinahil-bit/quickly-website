import React, { useMemo, useState } from 'react';
import { Plus, Trash2, Check, Search } from 'lucide-react';
import { useLocalStorage } from '../../hooks/useLocalStorage';
import {
  Panel,
  TextInput,
  SelectInput,
  PrimaryButton,
  SegmentedTabs,
} from '../../components/ToolUI';

type Priority = 'haute' | 'normale' | 'basse';
type Filter = 'all' | 'active' | 'done' | 'haute';

interface Task {
  id: string;
  title: string;
  priority: Priority;
  category: string;
  dueDate: string;
  done: boolean;
}

const PRIORITY_STYLE: Record<Priority, { label: string; color: string }> = {
  haute: { label: 'Haute', color: 'text-rose-600 dark:text-rose-400' },
  normale: { label: 'Normale', color: 'text-blue-600 dark:text-blue-400' },
  basse: { label: 'Basse', color: 'text-slate-500 dark:text-slate-400' },
};

const INITIAL_TASKS: Task[] = [
  { id: 't1', title: 'Finaliser la présentation client', priority: 'haute', category: 'Travail', dueDate: new Date().toISOString().slice(0, 10), done: false },
  { id: 't2', title: 'Répondre aux emails prioritaires', priority: 'normale', category: 'Travail', dueDate: '', done: true },
  { id: 't3', title: 'Planifier la semaine prochaine', priority: 'basse', category: 'Perso', dueDate: '', done: false },
];

export const TaskManager: React.FC = () => {
  const [tasks, setTasks] = useLocalStorage<Task[]>('quickly_tasks', INITIAL_TASKS);
  const [title, setTitle] = useState('');
  const [priority, setPriority] = useState<Priority>('normale');
  const [category, setCategory] = useState('Travail');
  const [dueDate, setDueDate] = useState('');
  const [filter, setFilter] = useState<Filter>('all');
  const [query, setQuery] = useState('');

  const addTask = (e: React.FormEvent) => {
    e.preventDefault();
    const t = title.trim();
    if (!t) return;
    setTasks((prev) => [
      { id: `t-${Date.now()}`, title: t, priority, category: category.trim() || 'Général', dueDate, done: false },
      ...prev,
    ]);
    setTitle('');
  };

  const toggle = (id: string) => {
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t)));
  };

  const remove = (id: string) => {
    setTasks((prev) => prev.filter((t) => t.id !== id));
  };

  const clearDone = () => {
    setTasks((prev) => prev.filter((t) => !t.done));
  };

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return tasks.filter((t) => {
      if (filter === 'active' && t.done) return false;
      if (filter === 'done' && !t.done) return false;
      if (filter === 'haute' && (t.priority !== 'haute' || t.done)) return false;
      if (q && !`${t.title} ${t.category}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [tasks, filter, query]);

  const doneCount = tasks.filter((t) => t.done).length;
  const pct = tasks.length ? Math.round((doneCount / tasks.length) * 100) : 0;

  return (
    <div className="space-y-5">
      {/* Summary */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <Panel className="p-4">
          <div className="text-xs text-slate-500">Total</div>
          <div className="font-mono text-2xl font-semibold text-slate-900 dark:text-white tabular-nums mt-0.5">{tasks.length}</div>
        </Panel>
        <Panel className="p-4">
          <div className="text-xs text-slate-500">En cours</div>
          <div className="font-mono text-2xl font-semibold text-slate-900 dark:text-white tabular-nums mt-0.5">{tasks.length - doneCount}</div>
        </Panel>
        <Panel className="p-4">
          <div className="text-xs text-slate-500">Terminées</div>
          <div className="font-mono text-2xl font-semibold text-emerald-600 dark:text-emerald-400 tabular-nums mt-0.5">{doneCount}</div>
        </Panel>
        <Panel className="p-4">
          <div className="text-xs text-slate-500">Avancement</div>
          <div className="font-mono text-2xl font-semibold text-violet-600 dark:text-violet-400 tabular-nums mt-0.5">{pct}%</div>
          <div className="h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 mt-2 overflow-hidden">
            <div className="h-full bg-violet-600 rounded-full transition-all" style={{ width: `${pct}%` }} />
          </div>
        </Panel>
      </div>

      {/* Add form */}
      <Panel className="p-4 sm:p-5">
        <form onSubmit={addTask} className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-5">
            <TextInput
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Nouvelle tâche à effectuer..."
              aria-label="Titre de la tâche"
            />
          </div>
          <div className="md:col-span-2">
            <SelectInput value={priority} onChange={(e) => setPriority(e.target.value as Priority)} aria-label="Priorité">
              <option value="haute">Haute</option>
              <option value="normale">Normale</option>
              <option value="basse">Basse</option>
            </SelectInput>
          </div>
          <div className="md:col-span-2">
            <TextInput value={category} onChange={(e) => setCategory(e.target.value)} placeholder="Catégorie" aria-label="Catégorie" />
          </div>
          <div className="md:col-span-3 lg:col-span-2">
            <TextInput type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} aria-label="Échéance" />
          </div>
          <div className="md:col-span-12 lg:col-span-1">
            <PrimaryButton type="submit" className="w-full px-3" aria-label="Ajouter la tâche">
              <Plus className="w-4 h-4" />
              <span className="lg:hidden">Ajouter la tâche</span>
            </PrimaryButton>
          </div>
        </form>
      </Panel>

      {/* Filters & list */}
      <Panel className="p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <SegmentedTabs<Filter>
            value={filter}
            onChange={setFilter}
            options={[
              { value: 'all', label: 'Toutes' },
              { value: 'active', label: 'Actives' },
              { value: 'done', label: 'Terminées' },
              { value: 'haute', label: 'Prioritaires' },
            ]}
          />
          <div className="flex items-center gap-3 flex-1 sm:flex-initial justify-end">
            <div className="relative w-full sm:w-52">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <TextInput
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Filtrer..."
                className="pl-8 py-1.5 text-xs"
              />
            </div>
            {doneCount > 0 && (
              <button
                type="button"
                onClick={clearDone}
                className="text-xs text-slate-500 hover:text-rose-600 whitespace-nowrap cursor-pointer"
              >
                Purger terminées
              </button>
            )}
          </div>
        </div>

        <div className="divide-y divide-slate-100 dark:divide-slate-800/80 border-t border-slate-100 dark:border-slate-800/80">
          {visible.length === 0 ? (
            <div className="py-10 text-center text-sm text-slate-500">
              Aucune tâche à afficher dans cette vue.
            </div>
          ) : (
            visible.map((task) => (
              <div key={task.id} className="flex items-center justify-between gap-3 py-3">
                <button
                  type="button"
                  onClick={() => toggle(task.id)}
                  className="flex items-start gap-3 text-left min-w-0 flex-1 cursor-pointer"
                >
                  <span
                    className={`mt-0.5 w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                      task.done
                        ? 'bg-violet-600 border-violet-600 text-white'
                        : 'border-slate-300 dark:border-slate-600'
                    }`}
                  >
                    {task.done && <Check className="w-3.5 h-3.5" />}
                  </span>
                  <div className="min-w-0">
                    <div
                      className={`text-sm font-medium ${
                        task.done
                          ? 'line-through text-slate-400 dark:text-slate-500'
                          : 'text-slate-900 dark:text-white'
                      }`}
                    >
                      {task.title}
                    </div>
                    <div className="flex flex-wrap items-center gap-x-2 text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      <span className={PRIORITY_STYLE[task.priority].color}>
                        {PRIORITY_STYLE[task.priority].label}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{task.category}</span>
                      {task.dueDate && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="tabular-nums">
                            {new Date(task.dueDate + 'T00:00:00').toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })}
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => remove(task.id)}
                  className="p-1.5 text-slate-400 hover:text-rose-600 cursor-pointer shrink-0"
                  aria-label="Supprimer la tâche"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))
          )}
        </div>
      </Panel>
    </div>
  );
};
