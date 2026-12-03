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
  'bilik-dunyasi': { accent: '#A8B3FF', softLight: '#ECEEFF', softDark: '#252630' },
  'ayin-kitabi': { accent: '#F2B892', softLight: '#FDF1E8', softDark: '#2B2421' },
  'edebiyyat-dunyasi': { accent: '#D8A8F0', softLight: '#F6EEFB', softDark: '#2A2330' },
  'yasil-baki': { accent: '#7CD6AF', softLight: '#EBF8F2', softDark: '#1F2B26' },
  'green-garden': { accent: '#9CD39E', softLight: '#EEF7EE', softDark: '#222B23' },
};

export const bookCategories: ReadonlySet<string> = new Set(['ayin-kitabi']);

const FALLBACK_THEMES: readonly CategoryTheme[] = [
  { accent: '#A8B3FF', softLight: '#ECEEFF', softDark: '#252630' },
  { accent: '#F2B892', softLight: '#FDF1E8', softDark: '#2B2421' },
  { accent: '#7CD6AF', softLight: '#EBF8F2', softDark: '#1F2B26' },
  { accent: '#D8A8F0', softLight: '#F6EEFB', softDark: '#2A2330' },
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
