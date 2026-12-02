import React from 'react';
import type { ViewProps } from 'react-native';
import { tva, type VariantProps } from '@gluestack-ui/utils/nativewind-utils';
import { StyledView } from '../primitives';

const hstackStyle = tva({
  base: 'flex-row',
  variants: {
    space: {
      xs: 'gap-1',
      sm: 'gap-2',
      md: 'gap-3',
      lg: 'gap-4',
      xl: 'gap-5',
      '2xl': 'gap-6',
      '3xl': 'gap-7',
      '4xl': 'gap-8',
    },
    reversed: {
      true: 'flex-row-reverse',
    },
  },
});

export type HStackProps = ViewProps &
  VariantProps<typeof hstackStyle> & {
    className?: string;
  };

export function HStack({ className, space, reversed, ...props }: HStackProps) {
  return <StyledView className={hstackStyle({ space, reversed, class: className })} {...props} />;
}
