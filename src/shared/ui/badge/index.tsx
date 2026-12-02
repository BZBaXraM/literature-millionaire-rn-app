import React from 'react';
import type { TextProps, ViewProps } from 'react-native';
import {
  tva,
  useStyleContext,
  withStyleContext,
  type VariantProps,
} from '@gluestack-ui/utils/nativewind-utils';
import { StyledText, StyledView } from '../primitives';

const SCOPE = 'BADGE';

const badgeStyle = tva({
  base: 'flex-row items-center rounded-full px-2.5 py-1 gap-1 self-start',
  variants: {
    action: {
      primary: 'bg-primary-50 border-primary-200',
      secondary: 'bg-secondary-50 border-secondary-100',
      success: 'bg-success-50 border-success-200',
      error: 'bg-error-50 border-error-200',
      warning: 'bg-warning-50 border-warning-200',
      muted: 'bg-background-100 border-outline-200',
    },
    variant: {
      solid: '',
      outline: 'border',
    },
    size: {
      sm: 'px-2 py-0.5',
      md: 'px-2.5 py-1',
      lg: 'px-3 py-1.5',
    },
  },
  defaultVariants: {
    action: 'muted',
    variant: 'outline',
    size: 'md',
  },
});

const badgeTextStyle = tva({
  base: 'font-semibold tracking-tight',
  parentVariants: {
    action: {
      primary: 'text-primary-600',
      secondary: 'text-secondary-600',
      success: 'text-success-600',
      error: 'text-error-600',
      warning: 'text-warning-600',
      muted: 'text-typography-600',
    },
    size: {
      sm: 'text-[11px]',
      md: 'text-xs',
      lg: 'text-sm',
    },
  },
});

const ContextView = withStyleContext(StyledView, SCOPE);

export type BadgeProps = ViewProps &
  VariantProps<typeof badgeStyle> & {
    className?: string;
  };

export function Badge({
  className,
  action = 'muted',
  variant = 'outline',
  size = 'md',
  ...props
}: BadgeProps) {
  return (
    <ContextView
      className={badgeStyle({ action, variant, size, class: className })}
      context={{ action, variant, size }}
      {...props}
    />
  );
}

export type BadgeTextProps = TextProps & {
  className?: string;
};

export function BadgeText({ className, ...props }: BadgeTextProps) {
  const { action, size } = useStyleContext(SCOPE);
  return (
    <StyledText
      className={badgeTextStyle({
        parentVariants: { action, size },
        class: className,
      })}
      {...props}
    />
  );
}
