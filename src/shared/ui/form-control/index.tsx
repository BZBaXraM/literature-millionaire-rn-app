import React, { type ComponentProps } from 'react';
import { createFormControl } from '@gluestack-ui/core/form-control/creator';
import { tva } from '@gluestack-ui/utils/nativewind-utils';
import { StyledText, StyledView } from '../primitives';

const UIFormControl = createFormControl({
  Root: StyledView,
  Error: StyledView,
  ErrorText: StyledText,
  ErrorIcon: StyledView,
  Label: StyledView,
  LabelText: StyledText,
  LabelAstrick: StyledText,
  Helper: StyledView,
  HelperText: StyledText,
});

const formControlStyle = tva({
  base: 'flex-col gap-1.5',
});

const formControlLabelTextStyle = tva({
  base: 'text-xs font-bold uppercase tracking-wider text-typography-500',
});

const formControlHelperTextStyle = tva({
  base: 'text-xs text-typography-500',
});

const formControlErrorTextStyle = tva({
  base: 'text-xs font-semibold text-error-600',
});

export function FormControl({
  className,
  ...props
}: ComponentProps<typeof UIFormControl> & { className?: string }) {
  return <UIFormControl className={formControlStyle({ class: className })} {...props} />;
}

export const FormControlLabel = UIFormControl.Label;

export function FormControlLabelText({
  className,
  ...props
}: ComponentProps<typeof UIFormControl.Label.Text> & { className?: string }) {
  return (
    <UIFormControl.Label.Text
      className={formControlLabelTextStyle({ class: className })}
      {...props}
    />
  );
}

export const FormControlHelper = UIFormControl.Helper;

export function FormControlHelperText({
  className,
  ...props
}: ComponentProps<typeof UIFormControl.Helper.Text> & { className?: string }) {
  return (
    <UIFormControl.Helper.Text
      className={formControlHelperTextStyle({ class: className })}
      {...props}
    />
  );
}

export const FormControlError = UIFormControl.Error;

export function FormControlErrorText({
  className,
  ...props
}: ComponentProps<typeof UIFormControl.Error.Text> & { className?: string }) {
  return (
    <UIFormControl.Error.Text
      className={formControlErrorTextStyle({ class: className })}
      {...props}
    />
  );
}
