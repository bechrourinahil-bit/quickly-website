import React, { useCallback, useEffect, useState } from 'react';
import {
  Search,
  Sun,
  Moon,
  Home,
  LayoutGrid,
  Star,
  User,
} from 'lucide-react';
import { AppView, CategoryId, ToolId } from './types/tools';
import { TOOLS_CATALOG, getToolById } from './data/toolsCatalog';
import { useLocalStorage } from './hooks/useLocalStorage';
import { QuicklyLogo } from './components/QuicklyLogo';
import { HomeView } from './components/HomeView';
import { ExploreView } from './components/ExploreView';
import { FavoritesView } from './components/FavoritesView';
import { WorkspaceView } from './components/WorkspaceView';
import { ToolWorkspace } from './components/ToolWorkspace';
import { CommandPalette } from './components/CommandPalette';

// Social media tools
import { BioGenerator } from './tools/social/BioGenerator';
import { UsernameGenerator } from './tools/social/UsernameGenerator';
import { HashtagGenerator } from './tools/social/HashtagGenerator';
import { TiktokIdeasGenerator } from './tools/social/TiktokIdeasGenerator';
import { CaptionGenerator } from './tools/social/CaptionGenerator';
import { CharacterCounter } from './tools/social/CharacterCounter';

// Document tools
import { CvBuilder } from './tools/documents/CvBuilder';
import { CoverLetterBuilder } from './tools/documents/CoverLetterBuilder';
import { BusinessLetterGenerator } from './tools/documents/BusinessLetterGenerator';
import { ListGenerator } from './tools/documents/ListGenerator';

// Productivity tools
import { TaskManager } from './tools/productivity/TaskManager';
import { ShoppingList } from './tools/productivity/ShoppingList';
import { CalendarTool } from './tools/productivity/CalendarTool';
import { StopwatchTool } from './tools/productivity/StopwatchTool';
import { TimerTool } from './tools/productivity/TimerTool';
import { GoalTracker } from './tools/productivity/GoalTracker';

// Calculation tools
import { CalculatorTool } from './tools/calculations/CalculatorTool';
import { PercentageCalculator } from './tools/calculations/PercentageCalculator';
import { UnitConverter } from './tools/calculations/UnitConverter';
import { TimeCalculator } from './tools/calculations/TimeCalculator';
import { BudgetCalculator } from './tools/calculations/BudgetCalculator';

// Creation tools
import { BrandNameGenerator } from './tools/creation/BrandNameGenerator';
import { SloganGenerator } from './tools/creation/SloganGenerator';
import { ColorPaletteGenerator } from './tools/creation/ColorPaletteGenerator';
import { HexColorGenerator } from './tools/creation/HexColorGenerator';
import { PasswordGenerator } from './tools/creation/PasswordGenerator';

function renderToolContent(id: ToolId): React.ReactNode {
  switch (id) {
    // Social
    case 'bio-generator': return <BioGenerator />;
    case 'username-generator': return <UsernameGenerator />;
    case 'hashtag-generator': return <HashtagGenerator />;
    case 'tiktok-ideas': return <TiktokIdeasGenerator />;
    case 'caption-generator': return <CaptionGenerator />;
    case 'character-counter': return <CharacterCounter />;
    // Documents
    case 'cv-builder': return <CvBuilder />;
    case 'cover-letter': return <CoverLetterBuilder />;
    case 'business-letter': return <BusinessLetterGenerator />;
    case 'list-generator': return <ListGenerator />;
    // Productivity
    case 'task-manager': return <TaskManager />;
    case 'shopping-list': return <ShoppingList />;
    case 'calendar': return <CalendarTool />;
    case 'stopwatch': return <StopwatchTool />;
    case 'timer': return <TimerTool />;
    case 'goal-tracker': return <GoalTracker />;
    // Calculations
    case 'calculator': return <CalculatorTool />;
    case 'percentage-calc': return <PercentageCalculator />;
    case 'unit-converter': return <UnitConverter />;
    case 'time-calculator': return <TimeCalculator />;
    case 'budget-calculator': return <BudgetCalculator />;
    // Creation
    case 'brand-name-generator': return <BrandNameGenerator />;
    case 'slogan-generator': return <SloganGenerator />;
    case 'color-palette': return <ColorPaletteGenerator />;
    case 'hex-generator': return <HexColorGenerator />;
    case 'password-generator': return <PasswordGenerator />;
  }
}

interface RouteState {
  view: AppView;
  toolId: ToolId | null;
}

function parseHashRoute(): RouteState {
  const hash = window.location.hash;
  if (hash.startsWith('#/tool/')) {
    const candidate = hash.slice('#/tool/'.length) as ToolId;
    if (TOOLS_CATALOG.some((t) => t.id === candidate)) {
      return { view: 'home', toolId: candidate };
    }
  }
  if (hash === '#/explorer') return { view: 'explore', toolId: null };
  if (hash === '#/favoris') return { view: 'favorites', toolId: null };
  if (hash === '#/mon-espace') return { view: 'workspace', toolId: null };
  return { view: 'home', toolId: null };
}

const NAV_ITEMS: { id: AppView; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'home', label: 'Accueil', icon: Home },
  { id: 'explore', label: 'Explorer', icon: LayoutGrid },
  { id: 'favorites', label: 'Favoris', icon: Star },
  { id: 'workspace', label: 'Mon espace', icon: User },
];

export default function App() {
  const [darkMode, setDarkMode] = useLocalStorage<boolean>('quickly_dark_mode', false);
  const [favorites, setFavorites] = useLocalStorage<ToolId[]>('quickly_favorites', [
    'cv-builder',
    'character-counter',
    'percentage-calc',
  ]);
  const [recentTools, setRecentTools] = useLocalStorage<ToolId[]>('quickly_recents', []);
  const [route, setRoute] = useState<RouteState>(() => parseHashRoute());
  const [homeSearch, setHomeSearch] = useState('');
  const [homeCategory, setHomeCategory] = useState<CategoryId | 'featured'>('featured');
  const [exploreCategory, setExploreCategory] = useState<CategoryId | 'all'>('all');
  const [paletteOpen, setPaletteOpen] = useState(false);

  // Sync Tailwind v4 class-based dark mode
  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [darkMode]);

  // Sync hash changes (browser back/forward)
  useEffect(() => {
    const onHash = () => setRoute(parseHashRoute());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  // Global Cmd/Ctrl + K shortcut
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const navigate = useCallback((view: AppView, category?: CategoryId | 'all') => {
    setRoute({ view, toolId: null });
    const hashMap: Record<AppView, string> = {
      home: '',
      explore: '/explorer',
      favorites: '/favoris',
      workspace: '/mon-espace',
    };
    window.location.hash = hashMap[view];
    if (view === 'explore' && category) {
      setExploreCategory(category);
    }
    if (view === 'home') {
      setHomeSearch('');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const openTool = useCallback(
    (id: ToolId) => {
      setRoute((prev) => ({ view: prev.view, toolId: id }));
      window.location.hash = `/tool/${id}`;
      setRecentTools((prev) => [id, ...prev.filter((item) => item !== id)].slice(0, 8));
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [setRecentTools]
  );

  const toggleFavorite = useCallback(
    (id: ToolId) => {
      setFavorites((prev) =>
        prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
      );
    },
    [setFavorites]
  );

  const clearRecents = useCallback(() => {
    setRecentTools([]);
  }, [setRecentTools]);

  const activeTool = route.toolId ? getToolById(route.toolId) : undefined;

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F7F9] text-slate-900 dark:bg-[#0A0D14] dark:text-slate-100 transition-colors duration-150 pb-[calc(64px+env(safe-area-inset-bottom,0px))] md:pb-0">
      {/* Top Bar: compact 52px on mobile, 60px on desktop */}
      <header className="no-print sticky top-0 z-40 h-13 md:h-15 bg-white/88 dark:bg-[#0A0D14]/88 backdrop-blur-lg border-b border-slate-200/80 dark:border-slate-800/80">
        <div className="max-w-[1240px] h-full mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-6">
          <button
            type="button"
            onClick={() => navigate('home')}
            className="cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 rounded-md"
            aria-label="Retour à l’accueil QUICKLY"
          >
            <QuicklyLogo size="md" />
          </button>

          {/* Desktop navigation */}
          <nav className="hidden md:flex items-center gap-7 text-[13.5px] font-medium text-slate-600 dark:text-slate-400">
            {NAV_ITEMS.map((item) => {
              const active = !activeTool && route.view === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigate(item.id, item.id === 'explore' ? 'all' : undefined)}
                  className={`transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'text-violet-700 dark:text-violet-400 font-semibold'
                      : 'hover:text-slate-950 dark:hover:text-white'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Single primary action */}
          <button
            type="button"
            onClick={() => setPaletteOpen(true)}
            className="inline-flex items-center gap-2 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-950 hover:bg-violet-700 dark:hover:bg-violet-100 h-9 px-3.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Search className="w-3.5 h-3.5" />
            <span>Rechercher</span>
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 min-w-0">
        {activeTool ? (
          <ToolWorkspace
            tool={activeTool}
            isFavorite={favorites.includes(activeTool.id)}
            onToggleFavorite={toggleFavorite}
            onBackHome={() => navigate(route.view)}
            onSelectTool={openTool}
            darkMode={darkMode}
            onToggleDarkMode={() => setDarkMode((d) => !d)}
          >
            {renderToolContent(activeTool.id)}
          </ToolWorkspace>
        ) : route.view === 'explore' ? (
          <ExploreView
            initialCategory={exploreCategory}
            onChangeCategory={setExploreCategory}
            favorites={favorites}
            onToggleFavorite={toggleFavorite}
            onOpenTool={openTool}
          />
        ) : route.view === 'favorites' ? (
          <FavoritesView
            favorites={favorites}
            onToggleFavorite={toggleFavorite}
            onOpenTool={openTool}
            onOpenExplore={() => navigate('explore', 'all')}
          />
        ) : route.view === 'workspace' ? (
          <WorkspaceView
            favorites={favorites}
            onToggleFavorite={toggleFavorite}
            recentTools={recentTools}
            onClearRecents={clearRecents}
            onOpenTool={openTool}
            darkMode={darkMode}
            onToggleDarkMode={() => setDarkMode((d) => !d)}
          />
        ) : (
          <HomeView
            searchQuery={homeSearch}
            onSearchChange={setHomeSearch}
            selectedCategory={homeCategory}
            onSelectCategory={setHomeCategory}
            favorites={favorites}
            onToggleFavorite={toggleFavorite}
            recentTools={recentTools}
            onOpenTool={openTool}
            onOpenExplore={(cat) => navigate('explore', cat || 'all')}
            onOpenFavorites={() => navigate('favorites')}
          />
        )}
      </main>

      {/* Desktop minimal footer */}
      <footer className="no-print hidden md:block border-t border-slate-200/80 dark:border-slate-800/80 bg-white/60 dark:bg-[#0A0D14]">
        <div className="max-w-[1240px] mx-auto px-6 lg:px-8 py-7 flex items-center justify-between gap-6">
          <div className="flex items-center gap-3">
            <QuicklyLogo size="sm" />
            <span className="text-xs text-slate-400">·</span>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              Everything you need. One place.
            </span>
          </div>
          <div className="flex items-center gap-5 text-xs text-slate-500 dark:text-slate-400">
            <button type="button" onClick={() => navigate('explore', 'all')} className="hover:text-slate-900 dark:hover:text-white cursor-pointer">
              {TOOLS_CATALOG.length} outils
            </button>
            <button type="button" onClick={() => navigate('favorites')} className="hover:text-slate-900 dark:hover:text-white cursor-pointer">
              Favoris ({favorites.length})
            </button>
            <button type="button" onClick={() => navigate('workspace')} className="hover:text-slate-900 dark:hover:text-white cursor-pointer">
              Mon espace
            </button>
            <button
              type="button"
              onClick={() => setDarkMode((d) => !d)}
              className="inline-flex items-center gap-1.5 hover:text-slate-900 dark:hover:text-white cursor-pointer"
            >
              {darkMode ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
              {darkMode ? 'Clair' : 'Sombre'}
            </button>
          </div>
        </div>
      </footer>

      {/* Mobile Fixed Bottom Navigation Bar (iPhone optimized) */}
      <nav
        aria-label="Navigation principale mobile"
        className="no-print md:hidden fixed bottom-0 inset-x-0 z-40 bg-white/92 dark:bg-[#0A0D14]/92 backdrop-blur-xl border-t border-slate-200/90 dark:border-slate-800/90 pb-safe"
      >
        <div className="grid grid-cols-4 h-16">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = !activeTool && route.view === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => navigate(item.id, item.id === 'explore' ? 'all' : undefined)}
                className={`flex flex-col items-center justify-center gap-1 min-h-[44px] transition-colors cursor-pointer active:scale-95 ${
                  active
                    ? 'text-violet-600 dark:text-violet-400'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span className="text-[10.5px] font-medium tracking-tight leading-none whitespace-nowrap">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      <CommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        onSelectTool={openTool}
        favorites={favorites}
      />
    </div>
  );
}
