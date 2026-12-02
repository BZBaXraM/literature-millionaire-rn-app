import React from 'react';
import type { ViewProps } from 'react-native';
import { tva, type VariantProps } from '@gluestack-ui/utils/nativewind-utils';
import { StyledView } from '../primitives';

const vstackStyle = tva({
  base: 'flex-col',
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
      true: 'flex-col-reverse',
    },
  },
});

export type VStackProps = ViewProps &
  VariantProps<typeof vstackStyle> & {
    className?: string;
  };

export function VStack({ className, space, reversed, ...props }: VStackProps) {
  return <StyledView className={vstackStyle({ space, reversed, class: className })} {...props} />;
}
