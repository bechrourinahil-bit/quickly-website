import React, { useMemo, useRef } from 'react';
import {
  Search,
  Star,
  Clock,
  X,
  ArrowRight,
  LayoutGrid,
} from 'lucide-react';
import { CategoryId, ToolId, ToolMeta } from '../types/tools';
import {
  CATEGORIES,
  TOOLS_CATALOG,
  getCategoryById,
} from '../data/toolsCatalog';
import { normalizeText } from '../hooks/useLocalStorage';
import { ToolIcon } from './ToolIcon';
import { ToolCard } from './ToolCard';

interface HomeViewProps {
  searchQuery: string;
  onSearchChange: (q: string) => void;
  selectedCategory: CategoryId | 'featured';
  onSelectCategory: (cat: CategoryId | 'featured') => void;
  favorites: ToolId[];
  onToggleFavorite: (id: ToolId) => void;
  recentTools: ToolId[];
  onOpenTool: (id: ToolId) => void;
  onOpenExplore: (category?: CategoryId | 'all') => void;
  onOpenFavorites: () => void;
}

const FEATURED_IDS: ToolId[] = [
  'cv-builder',
  'bio-generator',
  'username-generator',
  'percentage-calc',
  'character-counter',
  'task-manager',
  'color-palette',
  'password-generator',
  'calculator',
  'unit-converter',
  'timer',
  'budget-calculator',
];

export const HomeView: React.FC<HomeViewProps> = ({
  searchQuery,
  onSearchChange,
  selectedCategory,
  onSelectCategory,
  favorites,
  onToggleFavorite,
  recentTools,
  onOpenTool,
  onOpenExplore,
  onOpenFavorites,
}) => {
  const searchRef = useRef<HTMLInputElement>(null);
  const recentSectionRef = useRef<HTMLDivElement>(null);

  const normalizedQuery = normalizeText(searchQuery.trim());
  const isSearching = normalizedQuery.length > 0;

  const recentToolObjects = useMemo(
    () =>
      recentTools
        .map((id) => TOOLS_CATALOG.find((t) => t.id === id))
        .filter((t): t is ToolMeta => Boolean(t))
        .slice(0, 6),
    [recentTools]
  );

  const displayedTools = useMemo(() => {
    if (isSearching) {
      return TOOLS_CATALOG.filter((tool) => {
        const cat = getCategoryById(tool.categoryId);
        const haystack = normalizeText(
          `${tool.name} ${tool.shortDesc} ${tool.description} ${cat?.name ?? ''} ${tool.keywords.join(' ')}`
        );
        return haystack.includes(normalizedQuery);
      });
    }
    if (selectedCategory === 'featured') {
      return FEATURED_IDS.map((id) => TOOLS_CATALOG.find((t) => t.id === id)).filter(
        (t): t is ToolMeta => Boolean(t)
      );
    }
    return TOOLS_CATALOG.filter((t) => t.categoryId === selectedCategory);
  }, [isSearching, normalizedQuery, selectedCategory]);

  const activeCategoryMeta =
    selectedCategory !== 'featured' ? getCategoryById(selectedCategory) : undefined;

  return (
    <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-10 sm:pt-9 sm:pb-14 space-y-6 sm:space-y-8 animate-fade-in">
      {/* Compact Command Header */}
      <section className="space-y-4 sm:space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
          <div>
            <p className="text-[12.5px] font-medium text-violet-600 dark:text-violet-400 mb-1">
              Everything you need. One place.
            </p>
            <h1
              className="font-display font-bold tracking-[-0.03em] text-slate-950 dark:text-white leading-[1.12]"
              style={{
                fontSize: 'clamp(1.65rem, 3.2vw, 2.5rem)',
                textWrap: 'balance',
              }}
            >
              Que souhaitez-vous faire aujourd’hui ?
            </h1>
          </div>

          {/* Direct quick access to Favorites & Recents */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onOpenFavorites}
              className="inline-flex items-center gap-1.5 h-10 px-3.5 rounded-xl bg-white dark:bg-[#111520] border border-slate-200/90 dark:border-slate-800 text-[13px] font-medium text-slate-700 dark:text-slate-200 hover:border-amber-400/70 dark:hover:border-amber-500/60 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500/80" />
              <span>Favoris</span>
              <span className="font-mono text-xs text-slate-400 tabular-nums">
                {favorites.length}
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                if (recentToolObjects.length > 0) {
                  recentSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                } else {
                  onOpenExplore('all');
                }
              }}
              className="inline-flex items-center gap-1.5 h-10 px-3.5 rounded-xl bg-white dark:bg-[#111520] border border-slate-200/90 dark:border-slate-800 text-[13px] font-medium text-slate-700 dark:text-slate-200 hover:border-violet-400/70 dark:hover:border-violet-500/60 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Clock className="w-3.5 h-3.5 text-slate-400" />
              <span>Récents</span>
              {recentToolObjects.length > 0 && (
                <span className="font-mono text-xs text-slate-400 tabular-nums">
                  {recentToolObjects.length}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Central Search Bar */}
        <div className="relative">
          <Search className="w-[18px] h-[18px] text-slate-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            ref={searchRef}
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && isSearching && displayedTools[0]) {
                e.preventDefault();
                onOpenTool(displayedTools[0].id);
              }
            }}
            placeholder="Quel outil recherchez-vous ?"
            aria-label="Quel outil recherchez-vous ?"
            className="w-full h-12 sm:h-13 pl-11 pr-20 rounded-2xl bg-white dark:bg-[#111520] border border-slate-200/95 dark:border-slate-700/90 text-[15px] text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 shadow-[0_6px_24px_-16px_rgba(15,23,42,0.2)] focus:outline-none focus:border-violet-500 focus:ring-4 focus:ring-violet-500/12 transition-all"
          />
          <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1.5">
            {searchQuery && (
              <button
                type="button"
                onClick={() => {
                  onSearchChange('');
                  searchRef.current?.focus();
                }}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
                aria-label="Effacer la recherche"
              >
                <X className="w-4 h-4" />
              </button>
            )}
            <kbd className="hidden sm:inline-flex items-center px-2 py-1 text-[11px] font-mono text-slate-400 dark:text-slate-500 border border-slate-200 dark:border-slate-700 rounded-md">
              ⌘K
            </kbd>
          </div>
        </div>
      </section>

      {/* Immediately Visible Horizontal Categories */}
      <section aria-label="Catégories d’outils">
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 -mx-4 px-4 sm:mx-0 sm:px-0 sm:flex-wrap snap-x">
          {CATEGORIES.map((cat) => {
            const active = !isSearching && selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => {
                  if (isSearching) onSearchChange('');
                  onSelectCategory(active ? 'featured' : cat.id);
                }}
                className={`snap-start inline-flex items-center gap-2 h-11 px-4 rounded-xl border text-[13.5px] font-medium transition-all cursor-pointer whitespace-nowrap shrink-0 active:scale-[0.98] ${
                  active
                    ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-950 border-slate-900 dark:border-white shadow-sm'
                    : 'bg-white dark:bg-[#111520] text-slate-700 dark:text-slate-200 border-slate-200/85 dark:border-slate-800 hover:border-violet-400/70 dark:hover:border-violet-500/60'
                }`}
              >
                <ToolIcon
                  name={cat.iconName}
                  className={`w-4 h-4 shrink-0 ${
                    active ? 'text-violet-300 dark:text-violet-600' : 'text-violet-600 dark:text-violet-400'
                  }`}
                />
                <span>{cat.name}</span>
              </button>
            );
          })}

          <button
            type="button"
            onClick={() => onOpenExplore('all')}
            className="snap-start inline-flex items-center gap-2 h-11 px-4 rounded-xl border border-violet-200 dark:border-violet-800/70 bg-violet-50 dark:bg-violet-950/35 text-[13.5px] font-medium text-violet-700 dark:text-violet-300 hover:bg-violet-100 dark:hover:bg-violet-900/45 transition-all cursor-pointer whitespace-nowrap shrink-0 active:scale-[0.98]"
          >
            <LayoutGrid className="w-4 h-4 shrink-0" />
            <span>Tous les outils</span>
            <span className="font-mono text-xs opacity-75 tabular-nums">
              {TOOLS_CATALOG.length}
            </span>
          </button>
        </div>
      </section>

      {/* Recently Used Compact Rail */}
      {!isSearching && recentToolObjects.length > 0 && (
        <section ref={recentSectionRef} className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-sm font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-2">
              <Clock className="w-4 h-4 text-slate-400" />
              Récemment utilisés
            </h2>
          </div>
          <div className="flex items-center gap-2.5 overflow-x-auto no-scrollbar pb-1 -mx-4 px-4 sm:mx-0 sm:px-0 sm:grid sm:grid-cols-3 lg:grid-cols-6">
            {recentToolObjects.map((tool) => (
              <button
                key={tool.id}
                type="button"
                onClick={() => onOpenTool(tool.id)}
                className="group flex items-center gap-2.5 h-12 px-3 rounded-xl bg-white dark:bg-[#111520] border border-slate-200/80 dark:border-slate-800 hover:border-violet-400/70 dark:hover:border-violet-500/60 transition-colors cursor-pointer shrink-0 sm:shrink min-w-[175px] sm:min-w-0 text-left"
              >
                <span className="w-7 h-7 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 group-hover:bg-violet-600 group-hover:text-white flex items-center justify-center shrink-0 transition-colors">
                  <ToolIcon name={tool.iconName} className="w-3.5 h-3.5" />
                </span>
                <span className="text-[12.5px] font-medium text-slate-800 dark:text-slate-100 truncate">
                  {tool.name}
                </span>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Main Tools Grid (2 cols mobile, 3 cols md, 4 cols lg) */}
      <section className="space-y-4">
        <div className="flex items-baseline justify-between gap-4">
          <div className="min-w-0">
            <h2 className="font-display text-lg sm:text-xl font-semibold tracking-[-0.02em] text-slate-900 dark:text-white truncate">
              {isSearching
                ? `Résultats pour « ${searchQuery} »`
                : activeCategoryMeta
                ? activeCategoryMeta.name
                : 'Outils essentiels'}
            </h2>
            <p className="text-xs sm:text-[13px] text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
              {isSearching
                ? `${displayedTools.length} outil${displayedTools.length > 1 ? 's' : ''} trouvé${displayedTools.length > 1 ? 's' : ''}`
                : activeCategoryMeta
                ? `${activeCategoryMeta.description} · ${displayedTools.length} outils`
                : 'Les plus utilisés pour démarrer rapidement'}
            </p>
          </div>

          {!isSearching && selectedCategory !== 'featured' ? (
            <button
              type="button"
              onClick={() => onSelectCategory('featured')}
              className="text-xs sm:text-sm font-medium text-violet-600 dark:text-violet-400 hover:underline whitespace-nowrap shrink-0 cursor-pointer"
            >
              Réinitialiser
            </button>
          ) : !isSearching ? (
            <button
              type="button"
              onClick={() => onOpenExplore('all')}
              className="inline-flex items-center gap-1 text-xs sm:text-sm font-medium text-violet-600 dark:text-violet-400 hover:underline whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Voir tout ({TOOLS_CATALOG.length})</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              className="text-xs sm:text-sm font-medium text-violet-600 dark:text-violet-400 hover:underline whitespace-nowrap shrink-0 cursor-pointer"
            >
              Effacer
            </button>
          )}
        </div>

        {displayedTools.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111520] p-10 text-center">
            <p className="text-sm font-medium text-slate-900 dark:text-white mb-1">
              Aucun outil trouvé pour « {searchQuery} »
            </p>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mb-4">
              Essayez un mot-clé simple comme « CV », « pseudo », « budget » ou « palette ».
            </p>
            <button
              type="button"
              onClick={() => {
                onSearchChange('');
                onOpenExplore('all');
              }}
              className="h-10 px-4 rounded-xl bg-violet-600 hover:bg-violet-700 text-xs sm:text-sm font-medium text-white cursor-pointer"
            >
              Parcourir les 26 outils
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
            {displayedTools.map((tool) => (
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

        {/* Bottom CTA to dedicated Explorer page */}
        {!isSearching && (
          <div className="pt-2 flex justify-center">
            <button
              type="button"
              onClick={() =>
                onOpenExplore(activeCategoryMeta ? activeCategoryMeta.id : 'all')
              }
              className="inline-flex items-center justify-center gap-2 h-11 px-5 rounded-xl bg-white dark:bg-[#111520] border border-slate-200 dark:border-slate-800 hover:border-violet-400/70 dark:hover:border-violet-500/60 text-[13.5px] font-medium text-slate-800 dark:text-slate-100 transition-colors cursor-pointer"
            >
              <LayoutGrid className="w-4 h-4 text-violet-600 dark:text-violet-400" />
              <span>
                {activeCategoryMeta
                  ? `Explorer les ${TOOLS_CATALOG.length} outils`
                  : `Afficher les ${TOOLS_CATALOG.length} outils`}
              </span>
              <ArrowRight className="w-4 h-4 text-slate-400" />
            </button>
          </div>
        )}
      </section>
    </div>
  );
};
