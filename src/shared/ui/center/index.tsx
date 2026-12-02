import React from 'react';
import type { ViewProps } from 'react-native';
import { tva } from '@gluestack-ui/utils/nativewind-utils';
import { StyledView } from '../primitives';

const centerStyle = tva({
  base: 'justify-center items-center',
});

export interface CenterProps extends ViewProps {
  className?: string;
}

export function Center({ className, ...props }: CenterProps) {
  return <StyledView className={centerStyle({ class: className })} {...props} />;
}
