import React, { type ReactNode } from 'react';
import {
  Platform,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import type { Edge } from 'react-native-safe-area-context';
import { useAppPalette } from '@shared/theme/useAppPalette';
import {
  StyledKeyboardAvoidingView,
  StyledSafeAreaView,
  StyledView,
} from '@shared/ui';

interface SafeScreenProps {
  children: ReactNode;
  keyboardAvoiding?: boolean;
  edges?: readonly Edge[];
  className?: string;
  style?: StyleProp<ViewStyle>;
}

export function SafeScreen({
  children,
  keyboardAvoiding = false,
  edges = ['top', 'bottom'],
  className,
  style,
}: SafeScreenProps) {
  const palette = useAppPalette();
  const content = (
    <StyledView className={`flex-1 ${className ?? ''}`.trim()} style={style}>
      {children}
    </StyledView>
  );

  return (
    <StyledSafeAreaView className="flex-1 bg-background-50" edges={edges}>
      <StatusBar style={palette.mode === 'dark' ? 'light' : 'dark'} />
      {keyboardAvoiding ? (
        <StyledKeyboardAvoidingView
          className="flex-1"
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
          {content}
        </StyledKeyboardAvoidingView>
      ) : (
        content
      )}
    </StyledSafeAreaView>
  );
}
