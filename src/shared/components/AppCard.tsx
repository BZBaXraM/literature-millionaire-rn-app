import React, { type ReactNode } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';
import { Card } from '@shared/ui';

interface AppCardProps {
  children: ReactNode;
  className?: string;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

export function AppCard({ children, className, style, testID }: AppCardProps) {
  return (
    <Card testID={testID} variant="elevated" size="md" className={className} style={style}>
      {children}
    </Card>
  );
}
