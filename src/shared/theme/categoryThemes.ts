import type { LucideIcon } from 'lucide-react-native';
import { BookOpen, Feather, Globe, Leaf, Sparkles, Sprout } from 'lucide-react-native';

export interface CategoryTheme {
  accent: string;
  softLight: string;
  softDark: string;
}

export const categoryThemes: Record<string, CategoryTheme> = {
  'bilik-dunyasi': { accent: '#7C3AED', softLight: '#F3EEFF', softDark: '#23163B' },
  'ayin-kitabi': { accent: '#E11D48', softLight: '#FFF1F2', softDark: '#33121C' },
  'edebiyyat-dunyasi': { accent: '#0284C7', softLight: '#EFFAFF', softDark: '#0D2536' },
  'yasil-baki': { accent: '#059669', softLight: '#ECFDF5', softDark: '#0A291F' },
  'green-garden': { accent: '#D97706', softLight: '#FFFBEB', softDark: '#2D1E08' },
};

export const bookCategories: ReadonlySet<string> = new Set(['ayin-kitabi']);

const FALLBACK_THEMES: readonly CategoryTheme[] = [
  { accent: '#7C3AED', softLight: '#F3EEFF', softDark: '#23163B' },
  { accent: '#0284C7', softLight: '#EFFAFF', softDark: '#0D2536' },
  { accent: '#059669', softLight: '#ECFDF5', softDark: '#0A291F' },
  { accent: '#E11D48', softLight: '#FFF1F2', softDark: '#33121C' },
  { accent: '#D97706', softLight: '#FFFBEB', softDark: '#2D1E08' },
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
