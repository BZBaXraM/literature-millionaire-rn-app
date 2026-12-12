import React from 'react';
import { Platform } from 'react-native';
import { useAppPalette } from '@shared/theme/useAppPalette';
import { HStack, Pressable, Text } from '@shared/ui';

export interface SegmentedPillOption<T extends string> {
  id: T;
  label: string;
  testID?: string;
}

interface SegmentedPillProps<T extends string> {
  options: readonly SegmentedPillOption<T>[];
  value: T;
  onChange: (value: T) => void;
  surface?: 'card' | 'inset';
  className?: string;
  testID?: string;
}

/**
 * Clean iOS-inspired segmented control: muted inset track with a crisp elevated
 * surface pill for the active segment so primary CTAs stay visually dominant.
 */
export function SegmentedPill<T extends string>({
  options,
  value,
  onChange,
  surface = 'card',
  className,
  testID,
}: SegmentedPillProps<T>) {
  const palette = useAppPalette();
  const trackBg = surface === 'inset' ? 'bg-background-100' : 'bg-background-100';

  return (
    <HStack
      testID={testID}
      className={`${trackBg} rounded-[14px] p-1 gap-1 ${className ?? ''}`.trim()}
    >
      {options.map((opt) => {
        const active = value === opt.id;
        return (
          <Pressable
            key={opt.id}
            testID={opt.testID}
            accessibilityRole="tab"
            accessibilityState={{ selected: active }}
            onPress={() => onChange(opt.id)}
            android_ripple={{ color: palette.border }}
            className={`flex-1 flex-row items-center justify-center py-2.5 px-3 rounded-[10px] ${
              active ? 'bg-background-0 border border-outline-100' : 'bg-transparent'
            }`}
            style={
              active && palette.mode === 'light'
                ? Platform.select({
                    ios: {
                      shadowColor: '#000000',
                      shadowOffset: { width: 0, height: 1 },
                      shadowOpacity: 0.06,
                      shadowRadius: 3,
                    },
                    android: { elevation: 1 },
                  })
                : undefined
            }
          >
            <Text
              size="sm"
              semibold={active}
              className={active ? 'text-typography-950' : 'text-typography-500'}
              numberOfLines={1}
            >
              {opt.label}
            </Text>
          </Pressable>
        );
      })}
    </HStack>
  );
}
