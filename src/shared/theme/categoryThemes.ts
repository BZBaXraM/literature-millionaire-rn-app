import type { LucideIcon } from 'lucide-react-native';
import { BookOpen, Feather, Globe, Leaf, Sparkles, Sprout } from 'lucide-react-native';

export interface CategoryTheme {
  accent: string;
  softLight: string;
  softDark: string;
}

/**
 * Refined editorial category accents paired with soft tinted icon wells.
 */
export const categoryThemes: Record<string, CategoryTheme> = {
  'bilik-dunyasi': { accent: '#6B84ED', softLight: '#EDF0FC', softDark: '#272E42' },
  'ayin-kitabi': { accent: '#D58C5E', softLight: '#FBF0E8', softDark: '#362B24' },
  'edebiyyat-dunyasi': { accent: '#A678DE', softLight: '#F3EDFA', softDark: '#31283D' },
  'yasil-baki': { accent: '#3DAF80', softLight: '#E8F6F0', softDark: '#21352D' },
  'green-garden': { accent: '#62AD6A', softLight: '#ECF5ED', softDark: '#253528' },
};

export const bookCategories: ReadonlySet<string> = new Set(['ayin-kitabi']);

const FALLBACK_THEMES: readonly CategoryTheme[] = [
  { accent: '#6B84ED', softLight: '#EDF0FC', softDark: '#272E42' },
  { accent: '#D58C5E', softLight: '#FBF0E8', softDark: '#362B24' },
  { accent: '#3DAF80', softLight: '#E8F6F0', softDark: '#21352D' },
  { accent: '#A678DE', softLight: '#F3EDFA', softDark: '#31283D' },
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
