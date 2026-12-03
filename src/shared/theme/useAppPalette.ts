import { useColorScheme } from 'react-native';
import { useThemeStore } from '@application/stores/useThemeStore';
import { darkPalette, lightPalette, type AppPalette } from './tokens';

export function useResolvedColorScheme(): 'light' | 'dark' {
  const systemScheme = useColorScheme();
  const preference = useThemeStore((s) => s.preference);

  if (preference === 'light' || preference === 'dark') {
    return preference;
  }
  return systemScheme === 'light' ? 'light' : 'dark';
}

export function useAppPalette(): AppPalette {
  const resolved = useResolvedColorScheme();
  return resolved === 'light' ? lightPalette : darkPalette;
}
