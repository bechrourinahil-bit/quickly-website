import React from 'react';
import { Star, ArrowUpRight } from 'lucide-react';
import { CategoryId, ToolId, ToolMeta } from '../types/tools';
import { ToolIcon } from './ToolIcon';

const CATEGORY_ICON_STYLE: Record<CategoryId, string> = {
  social:
    'bg-violet-50 text-violet-600 dark:bg-violet-500/15 dark:text-violet-300 group-hover:bg-violet-600 group-hover:text-white',
  documents:
    'bg-blue-50 text-blue-600 dark:bg-blue-500/15 dark:text-blue-300 group-hover:bg-blue-600 group-hover:text-white',
  productivity:
    'bg-indigo-50 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-300 group-hover:bg-indigo-600 group-hover:text-white',
  calculations:
    'bg-slate-100 text-slate-700 dark:bg-slate-700/40 dark:text-slate-200 group-hover:bg-slate-900 group-hover:text-white dark:group-hover:bg-white dark:group-hover:text-slate-950',
  creation:
    'bg-fuchsia-50 text-fuchsia-600 dark:bg-fuchsia-500/15 dark:text-fuchsia-300 group-hover:bg-fuchsia-600 group-hover:text-white',
};

interface ToolCardProps {
  tool: ToolMeta;
  isFavorite: boolean;
  onToggleFavorite: (id: ToolId) => void;
  onOpen: (id: ToolId) => void;
}

export const ToolCard: React.FC<ToolCardProps> = ({
  tool,
  isFavorite,
  onToggleFavorite,
  onOpen,
}) => {
  const iconTone = CATEGORY_ICON_STYLE[tool.categoryId];

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => onOpen(tool.id)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onOpen(tool.id);
        }
      }}
      className="group relative flex flex-col justify-between rounded-2xl bg-white dark:bg-[#111520] border border-slate-200/85 dark:border-slate-800/90 p-3.5 sm:p-4 text-left transition-all duration-150 hover:border-violet-400/75 dark:hover:border-violet-500/60 hover:-translate-y-0.5 active:scale-[0.985] hover:shadow-[0_10px_24px_-14px_rgba(109,40,217,0.22)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 h-full"
    >
      <div>
        <div className="flex items-start justify-between gap-2 mb-3">
          <span
            className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 transition-colors duration-150 ${iconTone}`}
          >
            <ToolIcon name={tool.iconName} className="w-[18px] h-[18px]" />
          </span>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleFavorite(tool.id);
            }}
            aria-label={
              isFavorite
                ? `Retirer ${tool.name} des favoris`
                : `Ajouter ${tool.name} aux favoris`
            }
            className={`min-w-[32px] min-h-[32px] -mr-1.5 -mt-1.5 rounded-lg flex items-center justify-center transition-colors cursor-pointer ${
              isFavorite
                ? 'text-amber-500 hover:bg-amber-50 dark:hover:bg-amber-950/40'
                : 'text-slate-300 dark:text-slate-600 hover:text-amber-500 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <Star className={`w-4 h-4 ${isFavorite ? 'fill-amber-500' : ''}`} />
          </button>
        </div>

        <h3 className="font-display text-[13.5px] sm:text-[14.5px] font-semibold leading-snug tracking-[-0.015em] text-slate-900 dark:text-white group-hover:text-violet-700 dark:group-hover:text-violet-300 transition-colors line-clamp-2">
          {tool.name}
        </h3>
        <p className="mt-1 text-[12px] sm:text-[12.5px] leading-relaxed text-slate-500 dark:text-slate-400 line-clamp-2">
          {tool.shortDesc}
        </p>
      </div>

      <div className="mt-3 pt-2.5 border-t border-slate-100 dark:border-slate-800/70 flex items-center justify-between gap-2 text-[11.5px] text-slate-400 dark:text-slate-500">
        <span className="truncate font-medium">
          {tool.isNew ? 'Nouveau' : tool.popular ? 'Populaire' : 'Ouvrir'}
        </span>
        <ArrowUpRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-violet-600 dark:group-hover:text-violet-400 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 shrink-0" />
      </div>
    </div>
  );
};
