import React from 'react';
import { ActivityIndicator, type ActivityIndicatorProps } from 'react-native';
import { useAppPalette } from '@shared/theme/useAppPalette';

export function Spinner({ color, size = 'small', ...props }: ActivityIndicatorProps) {
  const palette = useAppPalette();
  return (
    <ActivityIndicator
      color={color ?? palette.accent}
      size={size}
      accessibilityLabel="Yüklənir"
      {...props}
    />
  );
}
