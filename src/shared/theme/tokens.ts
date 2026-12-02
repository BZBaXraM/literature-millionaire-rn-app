export interface AppPalette {
  mode: 'light' | 'dark';
  canvas: string;
  surface: string;
  surfaceMuted: string;
  border: string;
  borderStrong: string;
  text: string;
  textSecondary: string;
  textMuted: string;
  primary: string;
  primaryStrong: string;
  primarySoft: string;
  primaryBorder: string;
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
 * Light-first Porcelain / Electric Violet / Sky Cyan palette
 * derived directly from frontend/public/favicon.svg.
 */
export const lightPalette: AppPalette = {
  mode: 'light',
  canvas: '#F7F7FB',
  surface: '#FFFFFF',
  surfaceMuted: '#EFEFF6',
  border: '#E2E4F0',
  borderStrong: '#CBD0E2',
  text: '#0F172A',
  textSecondary: '#475569',
  textMuted: '#64748B',
  primary: '#7C3AED',
  primaryStrong: '#6D28D9',
  primarySoft: '#F4F0FF',
  primaryBorder: '#D5C4FF',
  secondary: '#0EA5E9',
  secondarySoft: '#EFFAFF',
  success: '#059669',
  successSoft: '#ECFDF5',
  error: '#E11D48',
  errorSoft: '#FFF1F2',
  warning: '#D97706',
  warningSoft: '#FFFBEB',
  white: '#FFFFFF',
};

/**
 * Neutral OLED Charcoal dark mode — deliberately distinct from the web client's indigo arena.
 */
export const darkPalette: AppPalette = {
  mode: 'dark',
  canvas: '#09090B',
  surface: '#141418',
  surfaceMuted: '#1E1E24',
  border: '#2A2A34',
  borderStrong: '#3B3B47',
  text: '#FAFAFA',
  textSecondary: '#A1A1AA',
  textMuted: '#8E8E98',
  primary: '#9B5CFF',
  primaryStrong: '#863BFF',
  primarySoft: '#1E1433',
  primaryBorder: '#442B75',
  secondary: '#38BDF8',
  secondarySoft: '#0C2233',
  success: '#34D399',
  successSoft: '#06281E',
  error: '#FB7185',
  errorSoft: '#2F0D16',
  warning: '#FBBF24',
  warningSoft: '#2B1D06',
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
  sm: 10,
  md: 16,
  lg: 24,
  xl: 28,
  pill: 999,
} as const;
