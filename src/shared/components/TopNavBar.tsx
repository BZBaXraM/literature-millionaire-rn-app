import React, { type ReactNode } from 'react';
import { ArrowLeft } from 'lucide-react-native';
import { useAppPalette } from '@shared/theme/useAppPalette';
import { SERIF_FONT } from '@shared/theme/tokens';
import { Box, Heading, HStack, Pressable, Text, VStack } from '@shared/ui';

interface TopNavBarProps {
  title: string;
  subtitle?: string;
  onBack?: () => void;
  leftSlot?: ReactNode;
  rightSlot?: ReactNode;
  backTestID?: string;
}

/**
 * Clean navigation header:
 * - Root tabs (no back/leftSlot): left-aligned editorial title with optional right action.
 * - Detail screens (onBack): crisp back button left, centered title, optional right action.
 */
export function TopNavBar({
  title,
  subtitle,
  onBack,
  leftSlot,
  rightSlot,
  backTestID,
}: TopNavBarProps) {
  const palette = useAppPalette();
  const isRootTitle = !onBack && !leftSlot;

  if (isRootTitle) {
    return (
      <HStack className="items-center justify-between pt-2 pb-3 gap-3">
        <VStack className="flex-1">
          <Heading
            size="2xl"
            className="text-typography-950 font-semibold"
            style={{ fontFamily: SERIF_FONT }}
            numberOfLines={1}
          >
            {title}
          </Heading>
          {subtitle ? (
            <Text size="xs" muted numberOfLines={1} className="mt-0.5">
              {subtitle}
            </Text>
          ) : null}
        </VStack>
        {rightSlot ? <Box className="items-end">{rightSlot}</Box> : null}
      </HStack>
    );
  }

  return (
    <HStack className="items-center justify-between py-2">
      <Box className="w-10 items-start">
        {leftSlot ? (
          leftSlot
        ) : onBack ? (
          <Pressable
            testID={backTestID}
            accessibilityRole="button"
            accessibilityLabel="Geri"
            onPress={onBack}
            className="w-10 h-10 rounded-full bg-background-0 border border-outline-100 items-center justify-center active:opacity-75"
          >
            <ArrowLeft size={18} color={palette.text} strokeWidth={2} />
          </Pressable>
        ) : null}
      </Box>

      <Heading
        size="md"
        className="flex-1 text-center text-typography-950 font-semibold px-2"
        numberOfLines={1}
      >
        {title}
      </Heading>

      <Box className="w-10 items-end">{rightSlot ?? null}</Box>
    </HStack>
  );
}
