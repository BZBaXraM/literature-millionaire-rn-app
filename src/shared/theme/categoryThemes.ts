import type { LucideIcon } from 'lucide-react-native';
import { BookOpen, Feather, Globe, Leaf, Sparkles, Sprout } from 'lucide-react-native';

export interface CategoryTheme {
  accent: string;
  softLight: string;
  softDark: string;
}

/**
 * Refined monochrome-first tints with subtle aura accents for category icons.
 */
export const categoryThemes: Record<string, CategoryTheme> = {
  'bilik-dunyasi': { accent: '#8FA0E8', softLight: '#E9EDF8', softDark: '#232631' },
  'ayin-kitabi': { accent: '#DDA57E', softLight: '#F9EDE2', softDark: '#2B2420' },
  'edebiyyat-dunyasi': { accent: '#BE93D9', softLight: '#F2EAF7', softDark: '#292330' },
  'yasil-baki': { accent: '#6FBF9B', softLight: '#E6F2EC', softDark: '#1E2A25' },
  'green-garden': { accent: '#8BBE8B', softLight: '#E9F1E9', softDark: '#212B22' },
};

export const bookCategories: ReadonlySet<string> = new Set(['ayin-kitabi']);

const FALLBACK_THEMES: readonly CategoryTheme[] = [
  { accent: '#8FA0E8', softLight: '#E9EDF8', softDark: '#232631' },
  { accent: '#DDA57E', softLight: '#F9EDE2', softDark: '#2B2420' },
  { accent: '#6FBF9B', softLight: '#E6F2EC', softDark: '#1E2A25' },
  { accent: '#BE93D9', softLight: '#F2EAF7', softDark: '#292330' },
];

export function getCategoryTheme(slug: string, index: number): CategoryTheme {
  return (
    categoryThemes[slug] ??
    FALLBACK_THEMES[index % FALLBACK_THEMES.length] ??
    FALLBACK_THEMES[0]!
  );
}

export function getCategoryIcon(iconKey: string): LucideIcon {
  switch (iconKey) {
    case 'globe':
      return Globe;
    case 'book':
    case 'open-book':
      return BookOpen;
    case 'feather':
      return Feather;
    case 'leaf':
      return Leaf;
    case 'sprout':
      return Sprout;
    default:
      return Sparkles;
  }
}
