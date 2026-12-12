import React, { type ReactNode } from 'react';
import { useAppPalette } from '@shared/theme/useAppPalette';
import { HStack, Pressable, Text } from '@shared/ui';

export interface ActionTileItem {
  id: string;
  label?: string;
  icon: ReactNode;
  primary?: boolean;
  disabled?: boolean;
  onPress: () => void;
  testID?: string;
  accessibilityLabel?: string;
}

interface ActionTileRowProps {
  items: readonly ActionTileItem[];
  compact?: boolean;
  testID?: string;
}

/**
 * Clean horizontal action strip: inline icon + label buttons with a single
 * high-contrast primary CTA and quiet bordered secondary actions.
 */
export function ActionTileRow({ items, compact = false, testID }: ActionTileRowProps) {
  const palette = useAppPalette();

  return (
    <HStack space="sm" className="w-full" testID={testID}>
      {items.map((item) => {
        const isPrimary = Boolean(item.primary);
        const isDisabled = Boolean(item.disabled);
        return (
          <Pressable
            key={item.id}
            testID={item.testID}
            accessibilityRole="button"
            accessibilityLabel={item.accessibilityLabel ?? item.label ?? item.id}
            accessibilityState={{ disabled: isDisabled }}
            disabled={isDisabled}
            onPress={item.onPress}
            android_ripple={{ color: isPrimary ? palette.primaryBorder : palette.border }}
            className={`flex-1 flex-row items-center justify-center rounded-[14px] gap-2 active:opacity-80 ${
              compact ? 'h-[48px] px-3' : 'h-[52px] px-4'
            } ${
              isPrimary ? 'bg-primary-600' : 'bg-background-0 border border-outline-100'
            } ${isDisabled ? 'opacity-45' : ''}`}
          >
            {item.icon}
            {item.label ? (
              <Text
                size="sm"
                semibold
                className={isPrimary ? 'text-typography-0' : 'text-typography-950'}
                numberOfLines={1}
              >
                {item.label}
              </Text>
            ) : null}
          </Pressable>
        );
      })}
    </HStack>
  );
}
