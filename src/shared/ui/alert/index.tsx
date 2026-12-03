import React, { type ComponentProps } from 'react';
import { createAlert } from '@gluestack-ui/core/alert/creator';
import {
  tva,
  useStyleContext,
  withStyleContext,
  type VariantProps,
} from '@gluestack-ui/utils/nativewind-utils';
import { StyledText, StyledView } from '../primitives';

const SCOPE = 'ALERT';

const UIAlert = createAlert({
  Root: withStyleContext(StyledView, SCOPE),
  Text: StyledText,
  Icon: StyledView,
});

const alertStyle = tva({
  base: 'rounded-[18px] px-4 py-3.5 flex-row items-center gap-3 border',
  variants: {
    action: {
      info: 'bg-secondary-50 border-secondary-100',
      success: 'bg-success-50 border-success-200',
      error: 'bg-error-50 border-error-200',
      warning: 'bg-warning-50 border-warning-200',
      muted: 'bg-background-100 border-outline-200',
    },
  },
  defaultVariants: {
    action: 'info',
  },
});

const alertTextStyle = tva({
  base: 'flex-1 text-sm font-medium leading-5',
  parentVariants: {
    action: {
      info: 'text-typography-900',
      success: 'text-success-600',
      error: 'text-error-600',
      warning: 'text-warning-600',
      muted: 'text-typography-700',
    },
  },
});

export type AlertProps = Omit<ComponentProps<typeof UIAlert>, 'context'> &
  VariantProps<typeof alertStyle> & {
    className?: string;
  };

export function Alert({ className, action = 'info', ...props }: AlertProps) {
  return (
    <UIAlert
      className={alertStyle({ action, class: className })}
      context={{ action }}
      {...props}
    />
  );
}

export type AlertTextProps = ComponentProps<typeof UIAlert.Text> & {
  className?: string;
};

export function AlertText({ className, ...props }: AlertTextProps) {
  const { action } = useStyleContext(SCOPE);
  return (
    <UIAlert.Text
      className={alertTextStyle({ parentVariants: { action }, class: className })}
      {...props}
    />
  );
}

export const AlertIcon = UIAlert.Icon;
