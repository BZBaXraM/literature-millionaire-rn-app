import React from 'react';
import type { ViewProps } from 'react-native';
import { tva } from '@gluestack-ui/utils/nativewind-utils';
import { StyledView } from '../primitives';

const boxStyle = tva({
  base: '',
});

export interface BoxProps extends ViewProps {
  className?: string;
}

export function Box({ className, ...props }: BoxProps) {
  return <StyledView className={boxStyle({ class: className })} {...props} />;
}
