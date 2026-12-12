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
  /** Primary CTA surface: crisp ivory in dark, deep forest ink in light. */
  primary: string;
  primaryStrong: string;
  primarySoft: string;
  primaryBorder: string;
  /** Foreground color rendered on top of `primary` buttons/pills. */
  onPrimary: string;
  /** Warm burnished gold — used sparingly for coins and literary highlights. */
  accent: string;
  accentLight: string;
  accentSoft: string;
  /** Fresh emerald accent for live timer sync and reading progress. */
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
 * "Gecə Oxusu" (Soft Reading Charcoal) — lifted slate-charcoal surfaces,
 * low-glare warm off-white ink, and gentle muted accents built for long reading.
 */
export const darkPalette: AppPalette = {
  mode: 'dark',
  canvas: '#181B1F',
  surface: '#21252B',
  surfaceMuted: '#292E36',
  surfaceElevated: '#323842',
  border: '#313740',
  borderStrong: '#424A56',
  text: '#F3F2EE',
  textSecondary: '#C5C8D0',
  textMuted: '#A2A7B2',
  primary: '#EAE8E1',
  primaryStrong: '#F5F4F0',
  primarySoft: '#2B313A',
  primaryBorder: '#444D5A',
  onPrimary: '#14171A',
  accent: '#E2BE6F',
  accentLight: '#EED08B',
  accentSoft: '#2E281B',
  secondary: '#54B889',
  secondarySoft: '#1D3028',
  ribbon: '#C97257',
  success: '#5DC284',
  successSoft: '#1D3025',
  error: '#E57A8E',
  errorSoft: '#342026',
  warning: '#E0B056',
  warningSoft: '#332A1A',
  white: '#F2F0EB',
};

/**
 * "Təmiz Kağız" (Modern Editorial Alabaster) — airy warm-white canvas,
 * pure white cards, deep forest-ink CTAs, and burnished gold accents.
 */
export const lightPalette: AppPalette = {
  mode: 'light',
  canvas: '#F5F4F0',
  surface: '#FFFFFF',
  surfaceMuted: '#EEEDE8',
  surfaceElevated: '#E4E2DA',
  border: '#DFDDD5',
  borderStrong: '#C9C5B9',
  text: '#111211',
  textSecondary: '#42433E',
  textMuted: '#5C5D56',
  primary: '#163D32',
  primaryStrong: '#0F2B23',
  primarySoft: '#E8F2EE',
  primaryBorder: '#C0D8CE',
  onPrimary: '#FFFFFF',
  accent: '#8C6112',
  accentLight: '#A6751C',
  accentSoft: '#FAF1DD',
  secondary: '#167450',
  secondarySoft: '#E5F3EC',
  ribbon: '#B85235',
  success: '#146C3E',
  successSoft: '#E6F4EC',
  error: '#B82542',
  errorSoft: '#FBEAED',
  warning: '#965A0A',
  warningSoft: '#FDF2DE',
  white: '#FFFFFF',
};
