import { colors } from './tokens';

export const categoryThemes: Record<string, { accent: string }> = {
  'bilik-dunyasi': { accent: '#6d54f0' },
  'ayin-kitabi': { accent: '#a81e52' },
  'edebiyyat-dunyasi': { accent: '#0d7b8c' },
  'yasil-baki': { accent: '#1b9560' },
  'green-garden': { accent: '#b4551f' },
};

export const bookCategories: ReadonlySet<string> = new Set(['ayin-kitabi']);

const FALLBACK_ACCENTS = [
  colors.brand,
  colors.optA,
  colors.optD,
  colors.optB,
  colors.optC,
] as const;

export function getCategoryAccent(slug: string, index: number): string {
  return categoryThemes[slug]?.accent ?? FALLBACK_ACCENTS[index % FALLBACK_ACCENTS.length] ?? colors.brand;
}

export function getCategoryGlyph(iconKey: string): string {
  switch (iconKey) {
    case 'globe':
      return '🌐';
    case 'book':
    case 'open-book':
      return '📖';
    case 'feather':
      return '🪶';
    case 'leaf':
      return '🌿';
    case 'sprout':
      return '🪴';
    default:
      return '✦';
  }
}
