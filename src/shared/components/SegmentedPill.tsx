import React from 'react';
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
 * Full-width pill segmented switcher with high-contrast active pill.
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
  const trackBg = surface === 'inset' ? 'bg-background-100' : 'bg-background-0';

  return (
    <HStack
      testID={testID}
      className={`${trackBg} rounded-full p-1 gap-1 border border-outline-100 ${
        className ?? ''
      }`.trim()}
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
            android_ripple={{ color: active ? palette.primaryBorder : palette.border }}
            className={`flex-1 flex-row items-center justify-center py-3 px-3 rounded-full ${
              active ? 'bg-primary-600' : 'bg-transparent'
            }`}
          >
            <Text
              size="sm"
              semibold={active}
              className={active ? 'text-typography-0' : 'text-typography-600'}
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
