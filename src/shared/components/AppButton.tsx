import React, { type ReactNode } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';
import { useAppPalette } from '@shared/theme/useAppPalette';
import { Button, ButtonSpinner, ButtonText } from '@shared/ui';

export type AppButtonVariant = 'primary' | 'brand' | 'secondary' | 'ghost' | 'danger';
export type AppButtonSize = 'xs' | 'sm' | 'md' | 'lg';

interface AppButtonProps {
  title: string;
  onPress: () => void;
  variant?: AppButtonVariant;
  size?: AppButtonSize;
  disabled?: boolean;
  loading?: boolean;
  leftIcon?: ReactNode;
  className?: string;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

const VARIANT_MAP: Record<
  AppButtonVariant,
  { action: 'primary' | 'secondary' | 'negative' | 'default'; variant: 'solid' | 'outline' | 'link' }
> = {
  primary: { action: 'primary', variant: 'solid' },
  brand: { action: 'primary', variant: 'solid' },
  secondary: { action: 'secondary', variant: 'outline' },
  ghost: { action: 'secondary', variant: 'solid' },
  danger: { action: 'negative', variant: 'outline' },
};

export function AppButton({
  title,
  onPress,
  variant = 'primary',
  size = 'md',
  disabled = false,
  loading = false,
  leftIcon,
  className,
  style,
  testID,
}: AppButtonProps) {
  const palette = useAppPalette();
  const isDisabled = disabled || loading;
  const mapped = VARIANT_MAP[variant];
  const spinnerColor =
    variant === 'primary' || variant === 'brand'
      ? palette.white
      : variant === 'danger'
        ? palette.error
        : palette.text;

  return (
    <Button
      testID={testID}
      accessibilityRole="button"
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      action={mapped.action}
      variant={mapped.variant}
      size={size}
      isDisabled={isDisabled}
      onPress={onPress}
      className={className}
      style={style}
    >
      {loading ? (
        <ButtonSpinner color={spinnerColor} size="small" />
      ) : (
        <>
          {leftIcon}
          <ButtonText>{title}</ButtonText>
        </>
      )}
    </Button>
  );
}
