import React from 'react';
import type { TextProps as RNTextProps } from 'react-native';
import { tva, type VariantProps } from '@gluestack-ui/utils/nativewind-utils';
import { StyledText } from '../primitives';

const textStyle = tva({
  base: 'text-typography-700 font-normal',
  variants: {
    size: {
      '2xs': 'text-[10px] leading-3',
      xs: 'text-xs leading-4',
      sm: 'text-sm leading-5',
      md: 'text-base leading-6',
      lg: 'text-lg leading-7',
      xl: 'text-xl leading-7',
      '2xl': 'text-2xl leading-8',
    },
    bold: {
      true: 'font-bold',
    },
    semibold: {
      true: 'font-semibold',
    },
    muted: {
      true: 'text-typography-500',
    },
  },
  defaultVariants: {
    size: 'md',
  },
});

export type TextProps = RNTextProps &
  VariantProps<typeof textStyle> & {
    className?: string;
  };

export function Text({ className, size = 'md', bold, semibold, muted, ...props }: TextProps) {
  return (
    <StyledText
      className={textStyle({ size, bold, semibold, muted, class: className })}
      {...props}
    />
  );
}
