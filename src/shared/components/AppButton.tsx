import React from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { colors, radii } from '../theme/tokens';

export type AppButtonVariant = 'primary' | 'brand' | 'secondary' | 'ghost' | 'danger';

interface AppButtonProps {
  title: string;
  onPress: () => void;
  variant?: AppButtonVariant;
  disabled?: boolean;
  loading?: boolean;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

export function AppButton({
  title,
  onPress,
  variant = 'primary',
  disabled = false,
  loading = false,
  style,
  testID,
}: AppButtonProps) {
  const isDisabled = disabled || loading;

  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      disabled={isDisabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        variantStyles[variant],
        pressed && !isDisabled && styles.pressed,
        isDisabled && styles.disabled,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator
          color={variant === 'primary' ? colors.sunInk : colors.fg}
          size="small"
        />
      ) : (
        <Text style={[styles.label, labelVariantStyles[variant]]}>{title}</Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: 50,
    borderRadius: radii.md,
    paddingHorizontal: 20,
    paddingVertical: 13,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 8,
  },
  pressed: {
    opacity: 0.88,
    transform: [{ scale: 0.985 }],
  },
  disabled: {
    opacity: 0.5,
  },
  label: {
    fontSize: 16,
    fontWeight: '800',
    letterSpacing: 0.2,
  },
});

const variantStyles = StyleSheet.create({
  primary: {
    backgroundColor: colors.sun,
    borderBottomWidth: 3,
    borderBottomColor: colors.sunDeep,
  },
  brand: {
    backgroundColor: colors.brand,
    borderBottomWidth: 3,
    borderBottomColor: colors.brandDeep,
  },
  secondary: {
    backgroundColor: colors.ink700,
    borderWidth: 1,
    borderColor: colors.borderStrong,
  },
  ghost: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: colors.borderSubtle,
  },
  danger: {
    backgroundColor: 'rgba(255, 122, 138, 0.16)',
    borderWidth: 1,
    borderColor: colors.bad,
  },
});

const labelVariantStyles = StyleSheet.create({
  primary: {
    color: colors.sunInk,
  },
  brand: {
    color: colors.white,
  },
  secondary: {
    color: colors.fg,
  },
  ghost: {
    color: colors.fg2,
  },
  danger: {
    color: colors.bad,
  },
});
