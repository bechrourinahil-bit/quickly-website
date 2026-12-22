import React, { useMemo } from 'react';
import {
  CheckSquare,
  ShoppingCart,
  CalendarDays,
  Target,
  Wallet,
  Briefcase,
  MailOpen,
  FileSignature,
  Sun,
  Moon,
  Clock,
  Trash2,
  ArrowUpRight,
} from 'lucide-react';
import { ToolId, ToolMeta } from '../types/tools';
import { TOOLS_CATALOG } from '../data/toolsCatalog';
import { ToolCard } from './ToolCard';

interface WorkspaceViewProps {
  favorites: ToolId[];
  onToggleFavorite: (id: ToolId) => void;
  recentTools: ToolId[];
  onClearRecents: () => void;
  onOpenTool: (id: ToolId) => void;
  darkMode: boolean;
  onToggleDarkMode: () => void;
}

function readJson<T>(key: string): T | null {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

export const WorkspaceView: React.FC<WorkspaceViewProps> = ({
  favorites,
  onToggleFavorite,
  recentTools,
  onClearRecents,
  onOpenTool,
  darkMode,
  onToggleDarkMode,
}) => {
  const summaries = useMemo(() => {
    const tasks = readJson<{ done?: boolean }[]>('quickly_tasks') ?? [];
    const activeTasks = tasks.filter((t) => !t.done).length;

    const shopping = readJson<{ checked?: boolean }[]>('quickly_shopping_list') ?? [];
    const remainingShop = shopping.filter((s) => !s.checked).length;

    const events = readJson<unknown[]>('quickly_calendar_events') ?? [];
    const goals = readJson<unknown[]>('quickly_goals') ?? [];

    const budget = readJson<{ amount: number; type: 'income' | 'fixed' | 'variable' }[]>('quickly_budget') ?? [];
    const income = budget.filter((e) => e.type === 'income').reduce((s, e) => s + e.amount, 0);
    const expenses = budget.filter((e) => e.type !== 'income').reduce((s, e) => s + e.amount, 0);
    const hasBudget = budget.length > 0;
    const balance = income - expenses;

    const cv = readJson<{ fullName?: string }>('quickly_cv_data');
    const coverLetter = readJson<{ role?: string; company?: string }>('quickly_cover_letter');
    const bizLetter = readJson<{ type?: string }>('quickly_business_letter');

    return [
      {
        id: 'task-manager' as ToolId,
        label: 'Tâches',
        value: tasks.length ? `${activeTasks} active${activeTasks > 1 ? 's' : ''}` : 'Aucune',
        detail: tasks.length ? `${tasks.length - activeTasks} terminée(s)` : 'Créer une tâche',
        icon: CheckSquare,
      },
      {
        id: 'shopping-list' as ToolId,
        label: 'Courses',
        value: shopping.length ? `${remainingShop} restant${remainingShop > 1 ? 's' : ''}` : 'Vide',
        detail: shopping.length ? `${shopping.length} article(s)` : 'Préparer une liste',
        icon: ShoppingCart,
      },
      {
        id: 'calendar' as ToolId,
        label: 'Calendrier',
        value: `${events.length} év.`,
        detail: events.length ? 'Événements enregistrés' : 'Ajouter une date',
        icon: CalendarDays,
      },
      {
        id: 'goal-tracker' as ToolId,
        label: 'Objectifs',
        value: `${goals.length} suivi${goals.length > 1 ? 's' : ''}`,
        detail: goals.length ? 'Progression locale' : 'Fixer un objectif',
        icon: Target,
      },
      {
        id: 'budget-calculator' as ToolId,
        label: 'Budget',
        value: hasBudget
          ? `${balance >= 0 ? '+' : ''}${balance.toLocaleString('fr-FR', { maximumFractionDigits: 0 })} €`
          : 'Non défini',
        detail: hasBudget ? `Revenus ${income.toLocaleString('fr-FR', { maximumFractionDigits: 0 })} €` : 'Suivre vos finances',
        icon: Wallet,
      },
      {
        id: 'cv-builder' as ToolId,
        label: 'CV enregistré',
        value: cv?.fullName ? cv.fullName : 'Prêt',
        detail: cv?.fullName ? 'Sauvegarde automatique' : 'Créer votre CV',
        icon: Briefcase,
      },
      {
        id: 'cover-letter' as ToolId,
        label: 'Lettre motivation',
        value: coverLetter?.company ? coverLetter.company : 'Modèle prêt',
        detail: coverLetter?.role ? coverLetter.role : 'Personnaliser',
        icon: MailOpen,
      },
      {
        id: 'business-letter' as ToolId,
        label: 'Lettre pro',
        value: bizLetter?.type ? 'Brouillon actif' : '6 modèles',
        detail: 'Prête à imprimer',
        icon: FileSignature,
      },
    ];
  }, []);

  const recentToolObjects = useMemo(
    () =>
      recentTools
        .map((id) => TOOLS_CATALOG.find((t) => t.id === id))
        .filter((t): t is ToolMeta => Boolean(t))
        .slice(0, 8),
    [recentTools]
  );

  return (
    <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-12 sm:pt-9 space-y-8 animate-fade-in">
      {/* Header + Theme Toggle */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-[-0.03em] text-slate-950 dark:text-white">
            Mon espace
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Retrouvez vos données sauvegardées localement dans votre navigateur.
          </p>
        </div>

        <button
          type="button"
          onClick={onToggleDarkMode}
          className="inline-flex items-center justify-center gap-2 h-10 px-4 rounded-xl bg-white dark:bg-[#111520] border border-slate-200 dark:border-slate-800 hover:border-violet-400/70 text-xs sm:text-sm font-medium text-slate-700 dark:text-slate-200 transition-colors cursor-pointer w-fit shrink-0"
        >
          {darkMode ? <Sun className="w-4 h-4 text-amber-500" /> : <Moon className="w-4 h-4 text-violet-600" />}
          <span>{darkMode ? 'Passer au thème clair' : 'Passer au thème sombre'}</span>
        </button>
      </div>

      {/* Saved Tools Grid */}
      <section className="space-y-3.5">
        <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
          Données enregistrées
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
          {summaries.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onOpenTool(item.id)}
                className="group rounded-2xl bg-white dark:bg-[#111520] border border-slate-200/85 dark:border-slate-800/90 p-4 text-left hover:border-violet-400/70 dark:hover:border-violet-500/60 transition-all active:scale-[0.985] cursor-pointer flex flex-col justify-between gap-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 group-hover:bg-violet-600 group-hover:text-white flex items-center justify-center transition-colors shrink-0">
                    <Icon className="w-4 h-4" />
                  </span>
                  <ArrowUpRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-violet-600 dark:group-hover:text-violet-400" />
                </div>
                <div className="min-w-0">
                  <div className="text-[11.5px] text-slate-500 dark:text-slate-400">
                    {item.label}
                  </div>
                  <div className="font-display text-[15px] font-semibold text-slate-900 dark:text-white truncate tabular-nums mt-0.5">
                    {item.value}
                  </div>
                  <div className="text-[11.5px] text-slate-400 dark:text-slate-500 truncate mt-0.5">
                    {item.detail}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Recently Used Grid */}
      <section className="space-y-3.5">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white flex items-center gap-2">
            <Clock className="w-4 h-4 text-slate-400" />
            Récemment utilisés
          </h2>
          {recentToolObjects.length > 0 && (
            <button
              type="button"
              onClick={onClearRecents}
              className="inline-flex items-center gap-1.5 text-xs text-slate-500 hover:text-rose-600 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Effacer l’historique
            </button>
          )}
        </div>

        {recentToolObjects.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111520] p-8 text-center text-sm text-slate-500 dark:text-slate-400">
            Les outils que vous ouvrez apparaîtront automatiquement ici.
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
            {recentToolObjects.map((tool) => (
              <ToolCard
                key={tool.id}
                tool={tool}
                isFavorite={favorites.includes(tool.id)}
                onToggleFavorite={onToggleFavorite}
                onOpen={onOpenTool}
              />
            ))}
          </div>
        )}
      </section>

      {/* Privacy & Local Storage Note */}
      <div className="rounded-2xl bg-slate-100/75 dark:bg-[#111520] border border-slate-200/70 dark:border-slate-800/80 p-5 text-xs sm:text-[13px] leading-relaxed text-slate-600 dark:text-slate-400">
        <strong className="font-semibold text-slate-900 dark:text-white">Confidentialité totale :</strong>{' '}
        QUICKLY fonctionne sans compte ni serveur externe. Vos favoris, tâches, listes, CV, lettres, objectifs et budget restent stockés exclusivement sur cet appareil.
      </div>
    </div>
  );
};
