import React, { type ComponentProps } from 'react';
import { ActivityIndicator } from 'react-native';
import { createButton } from '@gluestack-ui/core/button/creator';
import {
  tva,
  useStyleContext,
  withStyleContext,
  type VariantProps,
} from '@gluestack-ui/utils/nativewind-utils';
import { StyledPressable, StyledText, StyledView } from '../primitives';

const SCOPE = 'BUTTON';

const Root = withStyleContext(StyledPressable, SCOPE);

const UIButton = createButton({
  Root,
  Text: StyledText,
  Group: StyledView,
  Spinner: ActivityIndicator,
  Icon: StyledView,
});

const buttonStyle = tva({
  base: 'flex-row items-center justify-center rounded-2xl gap-2 active:opacity-85',
  variants: {
    action: {
      primary: 'bg-primary-600 border border-primary-600',
      secondary: 'bg-background-100 border border-outline-200',
      positive: 'bg-success-600 border border-success-600',
      negative: 'bg-error-50 border border-error-200',
      default: 'bg-transparent',
    },
    variant: {
      solid: '',
      outline: 'bg-background-0 border border-outline-300',
      link: 'bg-transparent border-0 px-0',
    },
    size: {
      xs: 'min-h-[36px] px-3 py-2 rounded-xl',
      sm: 'min-h-[42px] px-4 py-2.5 rounded-xl',
      md: 'min-h-[48px] px-5 py-3 rounded-2xl',
      lg: 'min-h-[54px] px-6 py-3.5 rounded-2xl',
    },
  },
  compoundVariants: [
    {
      action: 'primary',
      variant: 'outline',
      class: 'bg-primary-50 border-primary-200',
    },
    {
      action: 'secondary',
      variant: 'outline',
      class: 'bg-background-0 border-outline-200',
    },
    {
      action: 'negative',
      variant: 'outline',
      class: 'bg-error-50 border-error-200',
    },
  ],
  defaultVariants: {
    action: 'primary',
    variant: 'solid',
    size: 'md',
  },
});

const buttonTextStyle = tva({
  base: 'font-bold tracking-tight',
  parentVariants: {
    action: {
      primary: 'text-typography-0',
      secondary: 'text-typography-900',
      positive: 'text-typography-0',
      negative: 'text-error-600',
      default: 'text-typography-700',
    },
    variant: {
      solid: '',
      outline: 'text-typography-900',
      link: 'text-primary-600',
    },
    size: {
      xs: 'text-xs',
      sm: 'text-sm',
      md: 'text-[15px]',
      lg: 'text-base',
    },
  },
  parentCompoundVariants: [
    {
      action: 'primary',
      variant: 'outline',
      class: 'text-primary-600',
    },
    {
      action: 'negative',
      variant: 'outline',
      class: 'text-error-600',
    },
  ],
});

export type ButtonProps = Omit<ComponentProps<typeof UIButton>, 'context'> &
  VariantProps<typeof buttonStyle> & {
    className?: string;
  };

export function Button({
  className,
  action = 'primary',
  variant = 'solid',
  size = 'md',
  isDisabled,
  disabled,
  ...props
}: ButtonProps) {
  const inactive = Boolean(isDisabled || disabled);
  return (
    <UIButton
      isDisabled={inactive}
      disabled={inactive}
      className={buttonStyle({
        action,
        variant,
        size,
        class: `${inactive ? 'opacity-50' : ''} ${className ?? ''}`.trim(),
      })}
      context={{ action, variant, size }}
      {...props}
    />
  );
}

export type ButtonTextProps = ComponentProps<typeof UIButton.Text> & {
  className?: string;
};

export function ButtonText({ className, ...props }: ButtonTextProps) {
  const { action, variant, size } = useStyleContext(SCOPE);
  return (
    <UIButton.Text
      className={buttonTextStyle({
        parentVariants: { action, variant, size },
        class: className,
      })}
      {...props}
    />
  );
}

export const ButtonSpinner = UIButton.Spinner;
export const ButtonGroup = UIButton.Group;
