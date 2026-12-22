import React, { useState } from 'react';
import {
  ArrowLeft,
  Star,
  Sun,
  Moon,
  Menu,
  X,
} from 'lucide-react';
import { ToolId, ToolMeta } from '../types/tools';
import {
  CATEGORIES,
  getCategoryById,
  getToolsByCategory,
} from '../data/toolsCatalog';
import { ToolIcon } from './ToolIcon';

interface ToolWorkspaceProps {
  tool: ToolMeta;
  isFavorite: boolean;
  onToggleFavorite: (id: ToolId) => void;
  onBackHome: () => void;
  onSelectTool: (id: ToolId) => void;
  darkMode: boolean;
  onToggleDarkMode: () => void;
  children: React.ReactNode;
}

export const ToolWorkspace: React.FC<ToolWorkspaceProps> = ({
  tool,
  isFavorite,
  onToggleFavorite,
  onBackHome,
  onSelectTool,
  darkMode,
  onToggleDarkMode,
  children,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const category = getCategoryById(tool.categoryId);
  const siblingTools = getToolsByCategory(tool.categoryId);

  return (
    <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 animate-fade-in">
      {/* Contextual Top Bar */}
      <div className="no-print flex flex-wrap items-center justify-between gap-4 pb-6 mb-6 border-b border-slate-200/80 dark:border-slate-800/80">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-600 dark:text-slate-300 bg-white dark:bg-[#111520] border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Retour
          </button>
          <span className="text-slate-300 dark:text-slate-700 text-sm hidden sm:inline">/</span>
          <span className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 truncate hidden sm:inline">
            {category?.name}
          </span>
          <span className="text-slate-300 dark:text-slate-700 text-sm hidden sm:inline">/</span>
          <span className="text-xs sm:text-sm font-medium text-slate-900 dark:text-white truncate">
            {tool.name}
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            className="lg:hidden inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111520] text-slate-700 dark:text-slate-300 cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-3.5 h-3.5" /> : <Menu className="w-3.5 h-3.5" />}
            Outils
          </button>
          <button
            type="button"
            onClick={onToggleDarkMode}
            aria-label={darkMode ? 'Passer au thème clair' : 'Passer au thème sombre'}
            className="p-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111520] text-slate-600 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-700 transition-colors cursor-pointer"
          >
            {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
          <button
            type="button"
            onClick={() => onToggleFavorite(tool.id)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              isFavorite
                ? 'border-amber-300 dark:border-amber-700/70 bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300'
                : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111520] text-slate-700 dark:text-slate-300 hover:border-amber-300'
            }`}
          >
            <Star className={`w-3.5 h-3.5 ${isFavorite ? 'fill-amber-500 text-amber-500' : ''}`} />
            {isFavorite ? 'Favori' : 'Ajouter aux favoris'}
          </button>
        </div>
      </div>

      {/* Main Workspace Grid */}
      <div className="flex flex-col lg:flex-row items-start gap-8">
        {/* Sidebar Switcher */}
        <aside
          className={`no-print w-full lg:w-60 shrink-0 ${
            mobileMenuOpen ? 'block' : 'hidden lg:block'
          }`}
        >
          <div className="lg:sticky lg:top-20 space-y-6">
            <div>
              <div className="text-[12px] font-medium text-slate-500 dark:text-slate-400 mb-2 px-2.5">
                {category?.name}
              </div>
              <nav className="space-y-0.5">
                {siblingTools.map((t) => {
                  const active = t.id === tool.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => {
                        onSelectTool(t.id);
                        setMobileMenuOpen(false);
                      }}
                      className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-[13px] text-left transition-colors cursor-pointer ${
                        active
                          ? 'bg-violet-600/10 dark:bg-violet-500/15 text-violet-700 dark:text-violet-300 font-medium'
                          : 'text-slate-600 dark:text-slate-400 hover:bg-slate-200/50 dark:hover:bg-slate-800/50 hover:text-slate-900 dark:hover:text-white'
                      }`}
                    >
                      <ToolIcon name={t.iconName} className="w-4 h-4 shrink-0" />
                      <span className="truncate">{t.name}</span>
                    </button>
                  );
                })}
              </nav>
            </div>

            <div className="pt-4 border-t border-slate-200/80 dark:border-slate-800/80">
              <div className="text-[12px] font-medium text-slate-500 dark:text-slate-400 mb-2 px-2.5">
                Autres catégories
              </div>
              <div className="space-y-0.5">
                {CATEGORIES.filter((c) => c.id !== tool.categoryId).map((cat) => {
                  const first = getToolsByCategory(cat.id)[0];
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => {
                        if (first) {
                          onSelectTool(first.id);
                          setMobileMenuOpen(false);
                        }
                      }}
                      className="w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg text-[13px] text-left text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200/40 dark:hover:bg-slate-800/40 transition-colors cursor-pointer"
                    >
                      <ToolIcon name={cat.iconName} className="w-3.5 h-3.5 shrink-0" />
                      <span className="truncate">{cat.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </aside>

        {/* Active Tool Panel */}
        <div className="flex-1 min-w-0 w-full">
          <div className="no-print flex items-start gap-4 mb-6">
            <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-violet-600 to-blue-600 text-white flex items-center justify-center shrink-0 shadow-sm shadow-violet-600/20">
              <ToolIcon name={tool.iconName} className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h1 className="font-display text-2xl sm:text-[28px] font-semibold tracking-[-0.025em] text-slate-950 dark:text-white leading-tight">
                {tool.name}
              </h1>
              <p className="text-[14.5px] text-slate-600 dark:text-slate-400 mt-1 max-w-2xl">
                {tool.description}
              </p>
            </div>
          </div>

          <div className="min-w-0">{children}</div>
        </div>
      </div>
    </div>
  );
};
