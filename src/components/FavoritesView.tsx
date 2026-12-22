import React from 'react';
import { Star, LayoutGrid } from 'lucide-react';
import { ToolId, ToolMeta } from '../types/tools';
import { TOOLS_CATALOG } from '../data/toolsCatalog';
import { ToolCard } from './ToolCard';

interface FavoritesViewProps {
  favorites: ToolId[];
  onToggleFavorite: (id: ToolId) => void;
  onOpenTool: (id: ToolId) => void;
  onOpenExplore: () => void;
}

export const FavoritesView: React.FC<FavoritesViewProps> = ({
  favorites,
  onToggleFavorite,
  onOpenTool,
  onOpenExplore,
}) => {
  const favoriteTools = favorites
    .map((id) => TOOLS_CATALOG.find((t) => t.id === id))
    .filter((t): t is ToolMeta => Boolean(t));

  const suggestions = TOOLS_CATALOG.filter(
    (t) => !favorites.includes(t.id) && (t.popular || t.isNew)
  ).slice(0, 4);

  return (
    <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-12 sm:pt-9 space-y-8 animate-fade-in">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-[-0.03em] text-slate-950 dark:text-white">
            Favoris
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 tabular-nums">
            {favoriteTools.length} outil{favoriteTools.length > 1 ? 's' : ''} épinglé{favoriteTools.length > 1 ? 's' : ''} pour un accès immédiat
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenExplore}
          className="inline-flex items-center gap-1.5 h-10 px-3.5 rounded-xl bg-white dark:bg-[#111520] border border-slate-200 dark:border-slate-800 text-xs sm:text-sm font-medium text-slate-700 dark:text-slate-200 hover:border-violet-400/70 transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <LayoutGrid className="w-4 h-4 text-violet-600 dark:text-violet-400" />
          <span>Explorer</span>
        </button>
      </div>

      {favoriteTools.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111520] p-10 text-center">
          <Star className="w-8 h-8 text-slate-300 dark:text-slate-600 mx-auto mb-3" />
          <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white mb-1">
            Aucun favori pour le moment
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mb-5 max-w-sm mx-auto">
            Touchez l’étoile d’un outil pour le retrouver instantanément ici, sur iPhone comme sur ordinateur.
          </p>
          <button
            type="button"
            onClick={onOpenExplore}
            className="h-10 px-4 rounded-xl bg-violet-600 hover:bg-violet-700 text-sm font-medium text-white cursor-pointer"
          >
            Découvrir les outils
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
          {favoriteTools.map((tool) => (
            <ToolCard
              key={tool.id}
              tool={tool}
              isFavorite={true}
              onToggleFavorite={onToggleFavorite}
              onOpen={onOpenTool}
            />
          ))}
        </div>
      )}

      {suggestions.length > 0 && (
        <section className="space-y-3.5 pt-4 border-t border-slate-200/80 dark:border-slate-800/80">
          <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
            Suggestions à ajouter
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
            {suggestions.map((tool) => (
              <ToolCard
                key={tool.id}
                tool={tool}
                isFavorite={false}
                onToggleFavorite={onToggleFavorite}
                onOpen={onOpenTool}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
