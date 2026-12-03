import type { ComponentType } from 'react';
import {
  Image,
  KeyboardAvoidingView,
  Pressable,
  Text,
  TextInput,
  View,
  type ImageProps,
  type KeyboardAvoidingViewProps,
  type PressableProps,
  type TextInputProps,
  type TextProps,
  type ViewProps,
} from 'react-native';
import { styled } from 'nativewind';
import { SafeAreaView, type SafeAreaViewProps } from 'react-native-safe-area-context';

type WithClassName<P> = P & { className?: string };

const styledAny = styled as <P>(
  component: ComponentType<P>,
  mapping?: Record<string, unknown>,
) => ComponentType<WithClassName<P>>;

export const StyledView = styledAny<ViewProps>(View);
export const StyledText = styledAny<TextProps>(Text);
export const StyledPressable = styledAny<PressableProps>(Pressable);
export const StyledTextInput = styledAny<TextInputProps>(TextInput, {
  className: {
    target: 'style',
    nativeStyleMapping: {
      textAlign: 'textAlign',
    },
  },
});
export const StyledImage = styledAny<ImageProps>(Image);
export const StyledSafeAreaView = styledAny<SafeAreaViewProps>(SafeAreaView);
export const StyledKeyboardAvoidingView = styledAny<KeyboardAvoidingViewProps>(
  KeyboardAvoidingView,
);
