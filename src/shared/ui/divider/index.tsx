import React from 'react';
import type { ViewProps } from 'react-native';
import { tva, type VariantProps } from '@gluestack-ui/utils/nativewind-utils';
import { StyledView } from '../primitives';

const dividerStyle = tva({
  base: 'bg-outline-200',
  variants: {
    orientation: {
      vertical: 'w-px h-full',
      horizontal: 'h-px w-full',
    },
  },
  defaultVariants: {
    orientation: 'horizontal',
  },
});

export type DividerProps = ViewProps &
  VariantProps<typeof dividerStyle> & {
    className?: string;
  };

export function Divider({ className, orientation = 'horizontal', ...props }: DividerProps) {
  return <StyledView className={dividerStyle({ orientation, class: className })} {...props} />;
}
