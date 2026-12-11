import React, { type ReactNode } from 'react';
import { ArrowLeft } from 'lucide-react-native';
import { useAppPalette } from '@shared/theme/useAppPalette';
import { Box, Heading, HStack, Pressable } from '@shared/ui';

interface TopNavBarProps {
  title: string;
  onBack?: () => void;
  leftSlot?: ReactNode;
  rightSlot?: ReactNode;
  backTestID?: string;
}

/**
 * Minimal navigation header: quiet circular icon button left, centered title,
 * optional circular icon button right. No borders — soft surface only.
 */
export function TopNavBar({
  title,
  onBack,
  leftSlot,
  rightSlot,
  backTestID,
}: TopNavBarProps) {
  const palette = useAppPalette();

  return (
    <HStack className="items-center justify-between py-2">
      <Box className="w-11 items-start">
        {leftSlot ? (
          leftSlot
        ) : onBack ? (
          <Pressable
            testID={backTestID}
            accessibilityRole="button"
            accessibilityLabel="Geri"
            onPress={onBack}
            className="w-11 h-11 rounded-full bg-background-100 items-center justify-center active:opacity-75"
          >
            <ArrowLeft size={19} color={palette.text} strokeWidth={2} />
          </Pressable>
        ) : null}
      </Box>

      <Heading size="md" className="flex-1 text-center text-typography-950 font-medium" numberOfLines={1}>
        {title}
      </Heading>

      <Box className="w-11 items-end">{rightSlot ?? null}</Box>
    </HStack>
  );
}
