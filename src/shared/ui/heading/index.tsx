import React from 'react';
import type { TextProps } from 'react-native';
import { tva, type VariantProps } from '@gluestack-ui/utils/nativewind-utils';
import { StyledText } from '../primitives';

const headingStyle = tva({
  base: 'text-typography-950 font-semibold tracking-tight',
  variants: {
    size: {
      xs: 'text-sm leading-5',
      sm: 'text-base leading-6',
      md: 'text-lg leading-6',
      lg: 'text-xl leading-7',
      xl: 'text-2xl leading-8',
      '2xl': 'text-[28px] leading-9',
      '3xl': 'text-4xl leading-10',
    },
  },
  defaultVariants: {
    size: 'lg',
  },
});

export type HeadingProps = TextProps &
  VariantProps<typeof headingStyle> & {
    className?: string;
  };

export function Heading({ className, size = 'lg', ...props }: HeadingProps) {
  return (
    <StyledText
      accessibilityRole="header"
      className={headingStyle({ size, class: className })}
      {...props}
    />
  );
}
