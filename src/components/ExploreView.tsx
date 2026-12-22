import React, { useMemo, useState } from 'react';
import { Search, X } from 'lucide-react';
import { CategoryId, ToolId } from '../types/tools';
import {
  CATEGORIES,
  TOOLS_CATALOG,
  getCategoryById,
} from '../data/toolsCatalog';
import { normalizeText } from '../hooks/useLocalStorage';
import { ToolCard } from './ToolCard';
import { ToolIcon } from './ToolIcon';

type SortMode = 'category' | 'az' | 'popular' | 'new';

interface ExploreViewProps {
  initialCategory: CategoryId | 'all';
  onChangeCategory: (cat: CategoryId | 'all') => void;
  favorites: ToolId[];
  onToggleFavorite: (id: ToolId) => void;
  onOpenTool: (id: ToolId) => void;
}

export const ExploreView: React.FC<ExploreViewProps> = ({
  initialCategory,
  onChangeCategory,
  favorites,
  onToggleFavorite,
  onOpenTool,
}) => {
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState<SortMode>('category');

  const normalizedQuery = normalizeText(query.trim());

  const filtered = useMemo(() => {
    const base = TOOLS_CATALOG.filter((tool) => {
      if (initialCategory !== 'all' && tool.categoryId !== initialCategory) {
        return false;
      }
      if (!normalizedQuery) return true;
      const cat = getCategoryById(tool.categoryId);
      const haystack = normalizeText(
        `${tool.name} ${tool.shortDesc} ${tool.description} ${cat?.name ?? ''} ${tool.keywords.join(' ')}`
      );
      return haystack.includes(normalizedQuery);
    });

    if (sort === 'az') {
      return [...base].sort((a, b) => a.name.localeCompare(b.name, 'fr'));
    }
    if (sort === 'popular') {
      return [...base].sort((a, b) => Number(Boolean(b.popular)) - Number(Boolean(a.popular)) || a.name.localeCompare(b.name, 'fr'));
    }
    if (sort === 'new') {
      return [...base].sort((a, b) => Number(Boolean(b.isNew)) - Number(Boolean(a.isNew)) || a.name.localeCompare(b.name, 'fr'));
    }
    return base;
  }, [initialCategory, normalizedQuery, sort]);

  const showGrouped = sort === 'category' && initialCategory === 'all' && !normalizedQuery;

  return (
    <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-12 sm:pt-9 space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-[-0.03em] text-slate-950 dark:text-white">
            Tous les outils
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 tabular-nums">
            {filtered.length} outil{filtered.length > 1 ? 's' : ''} affiché{filtered.length > 1 ? 's' : ''} sur {TOOLS_CATALOG.length} · Recherche et filtrage instantanés
          </p>
        </div>

        {/* Sort selector */}
        <div className="flex items-center gap-2 shrink-0">
          <label htmlFor="explore-sort" className="text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap">
            Trier :
          </label>
          <select
            id="explore-sort"
            value={sort}
            onChange={(e) => setSort(e.target.value as SortMode)}
            className="h-9 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111520] px-3 text-xs font-medium text-slate-800 dark:text-slate-200 focus:outline-none focus:border-violet-500 cursor-pointer"
          >
            <option value="category">Par catégorie</option>
            <option value="az">Alphabétique (A–Z)</option>
            <option value="popular">Populaires d’abord</option>
            <option value="new">Nouveautés d’abord</option>
          </select>
        </div>
      </div>

      {/* Instant Search */}
      <div className="relative">
        <Search className="w-[18px] h-[18px] text-slate-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && filtered[0]) {
              e.preventDefault();
              onOpenTool(filtered[0].id);
            }
          }}
          placeholder="Filtrer les 26 outils (CV, hashtags, budget, chronomètre...)"
          aria-label="Filtrer tous les outils"
          className="w-full h-12 pl-11 pr-11 rounded-2xl bg-white dark:bg-[#111520] border border-slate-200/95 dark:border-slate-700/90 text-[15px] text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-violet-500 focus:ring-4 focus:ring-violet-500/12 transition-all"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery('')}
            className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
            aria-label="Effacer le filtre"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Horizontal Category Filter Strip */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 -mx-4 px-4 sm:mx-0 sm:px-0 sm:flex-wrap">
        <button
          type="button"
          onClick={() => onChangeCategory('all')}
          className={`h-10 px-4 rounded-xl border text-[13px] font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
            initialCategory === 'all'
              ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-950 border-slate-900 dark:border-white'
              : 'bg-white dark:bg-[#111520] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:border-violet-400/70'
          }`}
        >
          Tous ({TOOLS_CATALOG.length})
        </button>

        {CATEGORIES.map((cat) => {
          const active = initialCategory === cat.id;
          const count = TOOLS_CATALOG.filter((t) => t.categoryId === cat.id).length;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => onChangeCategory(cat.id)}
              className={`inline-flex items-center gap-1.5 h-10 px-3.5 rounded-xl border text-[13px] font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                active
                  ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-950 border-slate-900 dark:border-white'
                  : 'bg-white dark:bg-[#111520] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:border-violet-400/70'
              }`}
            >
              <ToolIcon name={cat.iconName} className="w-3.5 h-3.5 shrink-0" />
              <span>{cat.name}</span>
              <span className="font-mono text-[11px] opacity-60 tabular-nums">{count}</span>
            </button>
          );
        })}
      </div>

      {/* Results Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111520] p-12 text-center">
          <p className="text-sm font-medium text-slate-900 dark:text-white mb-1">
            Aucun outil ne correspond à votre filtre
          </p>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mb-4">
            Modifiez la recherche ou réinitialisez la catégorie.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              onChangeCategory('all');
            }}
            className="h-10 px-4 rounded-xl bg-violet-600 hover:bg-violet-700 text-xs sm:text-sm font-medium text-white cursor-pointer"
          >
            Réinitialiser
          </button>
        </div>
      ) : showGrouped ? (
        <div className="space-y-9">
          {CATEGORIES.map((cat) => {
            const tools = filtered.filter((t) => t.categoryId === cat.id);
            if (!tools.length) return null;
            return (
              <section key={cat.id} className="space-y-3.5">
                <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-200/75 dark:border-slate-800/80">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="w-7 h-7 rounded-lg bg-violet-50 dark:bg-violet-500/15 text-violet-600 dark:text-violet-300 flex items-center justify-center shrink-0">
                      <ToolIcon name={cat.iconName} className="w-4 h-4" />
                    </span>
                    <h2 className="font-display text-base sm:text-lg font-semibold text-slate-900 dark:text-white truncate">
                      {cat.name}
                    </h2>
                  </div>
                  <span className="text-xs font-mono text-slate-400 tabular-nums shrink-0">
                    {tools.length} outils
                  </span>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
                  {tools.map((tool) => (
                    <ToolCard
                      key={tool.id}
                      tool={tool}
                      isFavorite={favorites.includes(tool.id)}
                      onToggleFavorite={onToggleFavorite}
                      onOpen={onOpenTool}
                    />
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
          {filtered.map((tool) => (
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
    </div>
  );
};
