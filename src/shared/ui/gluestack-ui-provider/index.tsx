import React, { useEffect, type ReactNode } from 'react';
import { Appearance, useColorScheme, View, type ViewProps } from 'react-native';
import { OverlayProvider } from '@gluestack-ui/core/overlay/creator';
import { VariableContextProvider } from 'nativewind';
import { config } from './config';

export type ModeType = 'light' | 'dark' | 'system';

interface GluestackUIProviderProps extends ViewProps {
  mode?: ModeType;
  children?: ReactNode;
}

export function GluestackUIProvider({
  mode = 'system',
  children,
  style,
  ...props
}: GluestackUIProviderProps) {
  const systemScheme = useColorScheme();
  const resolvedMode = mode === 'system' ? (systemScheme === 'dark' ? 'dark' : 'light') : mode;

  useEffect(() => {
    if (typeof Appearance.setColorScheme === 'function') {
      Appearance.setColorScheme(mode === 'system' ? 'unspecified' : mode);
    }
  }, [mode]);

  return (
    <VariableContextProvider value={config[resolvedMode]}>
      <View style={[{ flex: 1, height: '100%', width: '100%' }, style]} {...props}>
        <OverlayProvider>{children}</OverlayProvider>
      </View>
    </VariableContextProvider>
  );
}
