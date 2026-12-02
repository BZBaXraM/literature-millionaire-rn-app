import React from 'react';
import type { ViewProps } from 'react-native';
import { tva, type VariantProps } from '@gluestack-ui/utils/nativewind-utils';
import { StyledView } from '../primitives';

const cardStyle = tva({
  base: 'rounded-3xl',
  variants: {
    size: {
      sm: 'p-3 rounded-2xl',
      md: 'p-4 rounded-3xl',
      lg: 'p-5 rounded-3xl',
    },
    variant: {
      elevated: 'bg-background-0 border border-outline-200 shadow-sm',
      outline: 'bg-background-0 border border-outline-200',
      filled: 'bg-background-100',
      ghost: 'bg-transparent',
    },
  },
  defaultVariants: {
    size: 'md',
    variant: 'elevated',
  },
});

export type CardProps = ViewProps &
  VariantProps<typeof cardStyle> & {
    className?: string;
  };

export function Card({
  className,
  size = 'md',
  variant = 'elevated',
  ...props
}: CardProps) {
  return <StyledView className={cardStyle({ size, variant, class: className })} {...props} />;
}
