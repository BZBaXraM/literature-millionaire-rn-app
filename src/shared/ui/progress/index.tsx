import React, { type ComponentProps } from 'react';
import { createProgress } from '@gluestack-ui/core/progress/creator';
import {
  tva,
  useStyleContext,
  withStyleContext,
  type VariantProps,
} from '@gluestack-ui/utils/nativewind-utils';
import { StyledView } from '../primitives';

const SCOPE = 'PROGRESS';

const UIProgress = createProgress({
  Root: withStyleContext(StyledView, SCOPE),
  FilledTrack: StyledView,
});

const progressStyle = tva({
  base: 'w-full rounded-full bg-background-200 overflow-hidden',
  variants: {
    size: {
      xs: 'h-1',
      sm: 'h-1.5',
      md: 'h-2',
      lg: 'h-3',
    },
  },
  defaultVariants: {
    size: 'sm',
  },
});

const progressTrackStyle = tva({
  base: 'h-full rounded-full bg-secondary-500',
});

export type ProgressProps = Omit<ComponentProps<typeof UIProgress>, 'context'> &
  VariantProps<typeof progressStyle> & {
    className?: string;
  };

export function Progress({ className, size = 'sm', ...props }: ProgressProps) {
  return (
    <UIProgress
      className={progressStyle({ size, class: className })}
      context={{ size }}
      {...props}
    />
  );
}

export type ProgressFilledTrackProps = ComponentProps<typeof UIProgress.FilledTrack> & {
  className?: string;
};

export function ProgressFilledTrack({ className, ...props }: ProgressFilledTrackProps) {
  useStyleContext(SCOPE);
  return (
    <UIProgress.FilledTrack
      className={progressTrackStyle({ class: className })}
      {...props}
    />
  );
}
