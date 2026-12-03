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
  /** High-contrast monochrome primary CTA surface (crisp off-white in dark, obsidian in light). */
  primary: string;
  primaryStrong: string;
  primarySoft: string;
  primaryBorder: string;
  /** Foreground color rendered on top of `primary` buttons/pills. */
  onPrimary: string;
  /** Periwinkle aura highlight used for active analytics bars & subtle glow indicators. */
  accent: string;
  accentLight: string;
  accentSoft: string;
  secondary: string;
  secondarySoft: string;
  success: string;
  successSoft: string;
  error: string;
  errorSoft: string;
  warning: string;
  warningSoft: string;
  white: string;
}

/**
 * Signature Obsidian Matte Dark palette — pure charcoal layers, crisp off-white
 * primary CTAs, and soft periwinkle aura accents.
 */
export const darkPalette: AppPalette = {
  mode: 'dark',
  canvas: '#0D0D0F',
  surface: '#1C1C1F',
  surfaceMuted: '#252529',
  surfaceElevated: '#2E2E34',
  border: '#2A2A30',
  borderStrong: '#3B3B44',
  text: '#F5F5F7',
  textSecondary: '#A1A1A6',
  textMuted: '#8E8E93',
  primary: '#F5F5F7',
  primaryStrong: '#FFFFFF',
  primarySoft: '#24252C',
  primaryBorder: '#3C3E4A',
  onPrimary: '#0D0D0F',
  accent: '#8B98FF',
  accentLight: '#BDC6FF',
  accentSoft: '#1E2033',
  secondary: '#93A0FF',
  secondarySoft: '#1E2033',
  success: '#4ADE80',
  successSoft: '#12261C',
  error: '#FB7185',
  errorSoft: '#2B141A',
  warning: '#FBBF24',
  warningSoft: '#292011',
  white: '#FFFFFF',
};

/**
 * Optional monochrome light mode paired with the same obsidian ink & periwinkle aura.
 */
export const lightPalette: AppPalette = {
  mode: 'light',
  canvas: '#F4F4F6',
  surface: '#FFFFFF',
  surfaceMuted: '#EAEAEE',
  surfaceElevated: '#DCDCE2',
  border: '#E1E1E8',
  borderStrong: '#CFCFE0',
  text: '#0D0D0F',
  textSecondary: '#5A5A63',
  textMuted: '#73737D',
  primary: '#0D0D0F',
  primaryStrong: '#000000',
  primarySoft: '#EDEDF2',
  primaryBorder: '#CECED8',
  onPrimary: '#FFFFFF',
  accent: '#6F7FF5',
  accentLight: '#9CA8FF',
  accentSoft: '#EEF0FF',
  secondary: '#6F7FF5',
  secondarySoft: '#EEF0FF',
  success: '#16A34A',
  successSoft: '#EAFAF1',
  error: '#E11D48',
  errorSoft: '#FFF0F3',
  warning: '#D97706',
  warningSoft: '#FFFBEB',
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
