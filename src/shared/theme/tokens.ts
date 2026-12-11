import { Platform } from 'react-native';

export const SERIF_FONT = Platform.select({
  ios: 'Georgia',
  android: 'serif',
  default: 'Georgia',
});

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
  /** Primary CTA surface: soft champagne ivory in dark, deep forest emerald in light. */
  primary: string;
  primaryStrong: string;
  primarySoft: string;
  primaryBorder: string;
  /** Foreground color rendered on top of `primary` buttons/pills. */
  onPrimary: string;
  /** Muted antique gold — used sparingly for coins and literary accents. */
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
 * "Gecə Kitabxanası" (Midnight Emerald Library) — quiet slate-emerald surfaces,
 * warm ivory paper typography, and one restrained antique-gold accent.
 */
export const darkPalette: AppPalette = {
  mode: 'dark',
  canvas: '#0E1517',
  surface: '#151D20',
  surfaceMuted: '#1B2529',
  surfaceElevated: '#232E33',
  border: '#26343A',
  borderStrong: '#35474E',
  text: '#F4EFE6',
  textSecondary: '#BFB7AA',
  textMuted: '#8E8A81',
  primary: '#EFE3C8',
  primaryStrong: '#FFF6E0',
  primarySoft: '#1E2A2E',
  primaryBorder: '#39474D',
  onPrimary: '#16211F',
  accent: '#C9A24B',
  accentLight: '#E3C77E',
  accentSoft: '#262012',
  secondary: '#57C99A',
  secondarySoft: '#14251F',
  ribbon: '#C96F52',
  success: '#5FBF7A',
  successSoft: '#13241B',
  error: '#F0718A',
  errorSoft: '#2B171D',
  warning: '#E9B44C',
  warningSoft: '#2A2112',
  white: '#FFFFFF',
};

/**
 * "Krem Perqament" (Warm Parchment Atelier) — warm paper canvas, crisp cream
 * cards, deep library forest green CTAs, and the same muted gold accent.
 */
export const lightPalette: AppPalette = {
  mode: 'light',
  canvas: '#F4EFE6',
  surface: '#FBF8F1',
  surfaceMuted: '#EEE7DA',
  surfaceElevated: '#E7DECF',
  border: '#DDD2BE',
  borderStrong: '#C6B79B',
  text: '#211D19',
  textSecondary: '#5C554C',
  textMuted: '#857D71',
  primary: '#1F4A3A',
  primaryStrong: '#16352A',
  primarySoft: '#E4EEE8',
  primaryBorder: '#C3D4C9',
  onPrimary: '#FBF8F1',
  accent: '#A97A22',
  accentLight: '#C99B3F',
  accentSoft: '#F3EAD3',
  secondary: '#2E6B50',
  secondarySoft: '#E2EDE6',
  ribbon: '#BE5F42',
  success: '#1E7A46',
  successSoft: '#E3EFE5',
  error: '#BE3455',
  errorSoft: '#FBE9EE',
  warning: '#A96A12',
  warningSoft: '#F7ECD2',
  white: '#FFFFFF',
};
