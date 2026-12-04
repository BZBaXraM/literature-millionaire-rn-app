export interface AppPalette {
  mode: 'light' | 'dark';
  canvas: string;
  surface: string;
  surfaceMuted: string;
  surfaceElevated: string;
  border: string;
  borderStrong: string;
  text: string;
  textSecondary: string;
  textMuted: string;
  /** High-contrast literary primary CTA surface (antique champagne ivory in dark, deep forest emerald in light). */
  primary: string;
  primaryStrong: string;
  primarySoft: string;
  primaryBorder: string;
  /** Foreground color rendered on top of `primary` buttons/pills. */
  onPrimary: string;
  /** Burnished antique gold used for coins, bookbinding highlights & literary accents. */
  accent: string;
  accentLight: string;
  accentSoft: string;
  /** Emerald / sage accent for reading progress & live timer sync. */
  secondary: string;
  secondarySoft: string;
  /** Warm terracotta bookmark ribbon highlight. */
  ribbon: string;
  success: string;
  successSoft: string;
  error: string;
  errorSoft: string;
  warning: string;
  warningSoft: string;
  white: string;
}

/**
 * "Gecə Kitabxanası" (Midnight Emerald Library) — deep library slate-jade surfaces,
 * warm ivory paper typography, and burnished antique gold highlights.
 */
export const darkPalette: AppPalette = {
  mode: 'dark',
  canvas: '#0B1315',
  surface: '#131E21',
  surfaceMuted: '#1A282C',
  surfaceElevated: '#223338',
  border: '#23343A',
  borderStrong: '#344B52',
  text: '#F6F2E9',
  textSecondary: '#C4BCB0',
  textMuted: '#8D877E',
  primary: '#F3E7CE',
  primaryStrong: '#FFF8E8',
  primarySoft: '#1D2B2F',
  primaryBorder: '#3B4E54',
  onPrimary: '#0E191B',
  accent: '#E0AE52',
  accentLight: '#F3CF82',
  accentSoft: '#292316',
  secondary: '#4ADEA8',
  secondarySoft: '#122922',
  ribbon: '#E07A5F',
  success: '#4ADE80',
  successSoft: '#10261C',
  error: '#FB7185',
  errorSoft: '#2D141B',
  warning: '#FBBF24',
  warningSoft: '#2B2111',
  white: '#FFFFFF',
};

/**
 * "Krem Perqament" (Warm Parchment Atelier) — tactile book-paper ivory canvas,
 * crisp cream cards, deep library forest green CTAs, and burnished gold accents.
 */
export const lightPalette: AppPalette = {
  mode: 'light',
  canvas: '#F6F1E7',
  surface: '#FFFDF8',
  surfaceMuted: '#EFE8DA',
  surfaceElevated: '#E5DCC9',
  border: '#E4DAC8',
  borderStrong: '#D3C5AC',
  text: '#1C1917',
  textSecondary: '#57534E',
  textMuted: '#78716C',
  primary: '#1B4332',
  primaryStrong: '#133024',
  primarySoft: '#E6EFEA',
  primaryBorder: '#C1D6CA',
  onPrimary: '#FFFDF8',
  accent: '#B88424',
  accentLight: '#D9A74A',
  accentSoft: '#FBF3E1',
  secondary: '#2D6A4F',
  secondarySoft: '#E7F3EC',
  ribbon: '#C85A3B',
  success: '#15803D',
  successSoft: '#E8F7EE',
  error: '#BE123C',
  errorSoft: '#FFF0F3',
  warning: '#B45309',
  warningSoft: '#FEF7E6',
  white: '#FFFFFF',
};

export const spacing = {
  xs: 6,
  sm: 10,
  md: 16,
  lg: 22,
  xl: 28,
} as const;

export const radii = {
  sm: 12,
  md: 18,
  lg: 24,
  xl: 28,
  pill: 999,
} as const;
