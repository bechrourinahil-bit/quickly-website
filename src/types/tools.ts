export type AppView = 'home' | 'explore' | 'favorites' | 'workspace';

export type CategoryId =
  | 'social'
  | 'documents'
  | 'productivity'
  | 'calculations'
  | 'creation';

export type ToolId =
  // Réseaux sociaux
  | 'bio-generator'
  | 'username-generator'
  | 'hashtag-generator'
  | 'tiktok-ideas'
  | 'caption-generator'
  | 'character-counter'
  // Documents
  | 'cv-builder'
  | 'cover-letter'
  | 'business-letter'
  | 'list-generator'
  // Productivité
  | 'task-manager'
  | 'shopping-list'
  | 'calendar'
  | 'stopwatch'
  | 'timer'
  | 'goal-tracker'
  // Calculs
  | 'calculator'
  | 'percentage-calc'
  | 'unit-converter'
  | 'time-calculator'
  | 'budget-calculator'
  // Création
  | 'brand-name-generator'
  | 'slogan-generator'
  | 'color-palette'
  | 'hex-generator'
  | 'password-generator';

export interface CategoryMeta {
  id: CategoryId;
  name: string;
  description: string;
  iconName: string;
}

export interface ToolMeta {
  id: ToolId;
  name: string;
  shortDesc: string;
  description: string;
  categoryId: CategoryId;
  iconName: string;
  keywords: string[];
  popular?: boolean;
  isNew?: boolean;
}
