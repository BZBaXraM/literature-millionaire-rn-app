import React, { type ComponentProps } from 'react';
import { createAvatar } from '@gluestack-ui/core/avatar/creator';
import {
  tva,
  useStyleContext,
  withStyleContext,
  type VariantProps,
} from '@gluestack-ui/utils/nativewind-utils';
import { StyledImage, StyledText, StyledView } from '../primitives';

const SCOPE = 'AVATAR';

const UIAvatar = createAvatar({
  Root: withStyleContext(StyledView, SCOPE),
  Badge: StyledView,
  Group: StyledView,
  Image: StyledImage,
  FallbackText: StyledText,
});

const avatarStyle = tva({
  base: 'rounded-full justify-center items-center relative bg-primary-100',
  variants: {
    size: {
      xs: 'w-7 h-7',
      sm: 'w-9 h-9',
      md: 'w-11 h-11',
      lg: 'w-14 h-14',
      xl: 'w-20 h-20',
    },
  },
  defaultVariants: {
    size: 'md',
  },
});

const avatarFallbackTextStyle = tva({
  base: 'font-bold text-primary-700 uppercase',
  parentVariants: {
    size: {
      xs: 'text-[10px]',
      sm: 'text-xs',
      md: 'text-sm',
      lg: 'text-lg',
      xl: 'text-2xl',
    },
  },
});

export type AvatarProps = Omit<ComponentProps<typeof UIAvatar>, 'context'> &
  VariantProps<typeof avatarStyle> & {
    className?: string;
  };

export function Avatar({ className, size = 'md', ...props }: AvatarProps) {
  return (
    <UIAvatar
      className={avatarStyle({ size, class: className })}
      context={{ size }}
      {...props}
    />
  );
}

export type AvatarFallbackTextProps = ComponentProps<typeof UIAvatar.FallbackText> & {
  className?: string;
};

export function AvatarFallbackText({ className, ...props }: AvatarFallbackTextProps) {
  const { size } = useStyleContext(SCOPE);
  return (
    <UIAvatar.FallbackText
      className={avatarFallbackTextStyle({ parentVariants: { size }, class: className })}
      {...props}
    />
  );
}

export const AvatarBadge = UIAvatar.Badge;
export const AvatarImage = UIAvatar.Image;
