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
  base: 'flex-row items-center rounded-full px-3 py-1 gap-1.5 self-start',
  variants: {
    action: {
      primary: 'bg-primary-600 border-primary-600',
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
      sm: 'px-2.5 py-0.5',
      md: 'px-3 py-1',
      lg: 'px-3.5 py-1.5',
    },
  },
  compoundVariants: [
    {
      action: 'primary',
      variant: 'outline',
      class: 'bg-background-100 border-outline-200',
    },
  ],
  defaultVariants: {
    action: 'muted',
    variant: 'solid',
    size: 'md',
  },
});

const badgeTextStyle = tva({
  base: 'font-medium tracking-tight',
  parentVariants: {
    action: {
      primary: 'text-typography-0',
      secondary: 'text-secondary-400',
      success: 'text-success-600',
      error: 'text-error-600',
      warning: 'text-warning-600',
      muted: 'text-typography-700',
    },
    variant: {
      solid: '',
      outline: '',
    },
    size: {
      sm: 'text-[11px]',
      md: 'text-xs',
      lg: 'text-sm',
    },
  },
  parentCompoundVariants: [
    {
      action: 'primary',
      variant: 'outline',
      class: 'text-typography-900',
    },
  ],
});

const ContextView = withStyleContext(StyledView, SCOPE);

export type BadgeProps = ViewProps &
  VariantProps<typeof badgeStyle> & {
    className?: string;
  };

export function Badge({
  className,
  action = 'muted',
  variant = 'solid',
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
  const { action, variant, size } = useStyleContext(SCOPE);
  return (
    <StyledText
      className={badgeTextStyle({
        parentVariants: { action, variant, size },
        class: className,
      })}
      {...props}
    />
  );
}
