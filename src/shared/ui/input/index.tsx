import React, { type ComponentProps } from 'react';
import { createInput } from '@gluestack-ui/core/input/creator';
import {
  tva,
  useStyleContext,
  withStyleContext,
  type VariantProps,
} from '@gluestack-ui/utils/nativewind-utils';
import { StyledPressable, StyledTextInput, StyledView } from '../primitives';

const SCOPE = 'INPUT';

const UIInput = createInput({
  Root: withStyleContext(StyledView, SCOPE),
  Icon: StyledView,
  Slot: StyledPressable,
  Input: StyledTextInput,
});

const inputStyle = tva({
  base: 'flex-row items-center rounded-[14px] bg-background-100 border border-outline-100 overflow-hidden',
  variants: {
    size: {
      sm: 'min-h-[42px]',
      md: 'min-h-[50px]',
      lg: 'min-h-[58px]',
    },
    isInvalid: {
      true: 'border-error-500',
    },
    isDisabled: {
      true: 'opacity-50',
    },
  },
  defaultVariants: {
    size: 'md',
  },
});

const inputFieldStyle = tva({
  base: 'flex-1 text-typography-950 font-normal px-4 py-3.5',
  parentVariants: {
    size: {
      sm: 'text-sm py-2.5',
      md: 'text-[15px] py-3.5',
      lg: 'text-lg py-4',
    },
  },
});

export type InputProps = Omit<ComponentProps<typeof UIInput>, 'context'> &
  VariantProps<typeof inputStyle> & {
    className?: string;
  };

export function Input({
  className,
  size = 'md',
  isInvalid,
  isDisabled,
  ...props
}: InputProps) {
  return (
    <UIInput
      isInvalid={isInvalid}
      isDisabled={isDisabled}
      className={inputStyle({ size, isInvalid, isDisabled, class: className })}
      context={{ size }}
      {...props}
    />
  );
}

export type InputFieldProps = ComponentProps<typeof UIInput.Input> & {
  className?: string;
};

export function InputField({ className, ...props }: InputFieldProps) {
  const { size } = useStyleContext(SCOPE);
  return (
    <UIInput.Input
      className={inputFieldStyle({ parentVariants: { size }, class: className })}
      {...props}
    />
  );
}

export const InputSlot = UIInput.Slot;
export const InputIcon = UIInput.Icon;
