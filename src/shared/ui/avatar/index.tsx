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
  base: 'rounded-full justify-center items-center relative bg-background-100 border border-outline-200',
  variants: {
    size: {
      xs: 'w-8 h-8',
      sm: 'w-10 h-10',
      md: 'w-12 h-12',
      lg: 'w-16 h-16',
      xl: 'w-20 h-20',
    },
  },
  defaultVariants: {
    size: 'md',
  },
});

const avatarFallbackTextStyle = tva({
  base: 'font-semibold text-typography-950 uppercase',
  parentVariants: {
    size: {
      xs: 'text-[11px]',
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

export type AvatarFallbackTextProps = ComponentProps<typeof StyledText> & {
  className?: string;
};

/**
 * Renders pre-formatted 2-letter initials (e.g. "K2", "LƏ") verbatim without
 * gluestack's space-splitting truncation dropping the second character.
 */
export function AvatarFallbackText({ className, children, ...props }: AvatarFallbackTextProps) {
  const { size } = useStyleContext(SCOPE);
  return (
    <StyledText
      className={avatarFallbackTextStyle({ parentVariants: { size }, class: className })}
      {...props}
    >
      {children}
    </StyledText>
  );
}

export const AvatarBadge = UIAvatar.Badge;
export const AvatarImage = UIAvatar.Image;
