export const colors = {
  // Surfaces (darkest to lightest) — "Bilik Arenası" palette
  ink950: '#0a0720',
  ink900: '#110c2c',
  ink800: '#191340',
  ink700: '#231b54',
  ink600: '#32296e',

  // Text on dark surfaces (WCAG AA >= 4.5:1)
  fg: '#f7f5ff',
  fg2: '#cdc7ec',
  fg3: '#a39bcf',

  // Brand, reward gold, semantic feedback
  brand: '#6d54f0',
  brandDeep: '#4a33c9',
  brandSoft: '#b3a3ff',
  sun: '#ffc93d',
  sunDeep: '#d99a00',
  sunInk: '#201300',
  ok: '#3ddc97',
  bad: '#ff7a8a',

  // Jewel-toned answer options
  optA: '#c42f66',
  optB: '#2c5fd8',
  optC: '#a55f00',
  optD: '#0b7a8a',

  // Glass borders & overlays
  borderSubtle: 'rgba(255, 255, 255, 0.12)',
  borderStrong: 'rgba(255, 255, 255, 0.24)',
  surfaceGlass: 'rgba(25, 19, 64, 0.88)',
  surfaceSoft: 'rgba(255, 255, 255, 0.06)',
  white: '#ffffff',
} as const;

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
  lg: 22,
  xl: 28,
  pill: 999,
} as const;
