import React, { type ComponentProps } from 'react';
import type { Tabs } from 'expo-router';
import { BookOpen, ShoppingBag, Trophy, UserRound } from 'lucide-react-native';
import { useAppPalette } from '@shared/theme/useAppPalette';
import { Center, HStack, Pressable, Text } from '@shared/ui';

type TabBarRenderer = NonNullable<ComponentProps<typeof Tabs>['tabBar']>;
export type FloatingTabBarProps = Parameters<TabBarRenderer>[0];

/**
 * Clean modern bottom tab bar: crisp surface with hairline top border,
 * soft tonal pill around the active icon, and clear active typography.
 */
export function FloatingTabBar({
  state,
  descriptors,
  emitter,
  navigateToTab,
  insets,
}: FloatingTabBarProps) {
  const palette = useAppPalette();

  return (
    <HStack
      testID="floating-tab-bar"
      accessibilityRole="tablist"
      className="w-full px-3 pt-2 items-center justify-between bg-background-0"
      style={{
        paddingBottom: Math.max(insets.bottom, 10),
        borderTopWidth: 1,
        borderTopColor: palette.border,
      }}
    >
      {state.routes.map((route, index) => {
        const isFocused = state.index === index;
        const descriptor = descriptors[route.key];
        const options = descriptor?.options ?? {};
        const label =
          typeof options.tabBarLabel === 'string'
            ? options.tabBarLabel
            : typeof options.title === 'string'
              ? options.title
              : route.name;

        const onPress = () => {
          const event = emitter.emit({
            type: 'tabPress',
            target: route.key,
            canPreventDefault: true,
          });
          if (!isFocused && !event.defaultPrevented) {
            navigateToTab(route.key);
          }
        };

        const iconColor = isFocused ? palette.primary : palette.textMuted;
        const strokeWidth = isFocused ? 2.15 : 1.75;

        const renderIcon = () => {
          if (route.name === 'index') {
            return <BookOpen size={20} color={iconColor} strokeWidth={strokeWidth} />;
          }
          if (route.name === 'shop') {
            return <ShoppingBag size={20} color={iconColor} strokeWidth={strokeWidth} />;
          }
          if (route.name === 'analytics') {
            return <Trophy size={20} color={iconColor} strokeWidth={strokeWidth} />;
          }
          return <UserRound size={20} color={iconColor} strokeWidth={strokeWidth} />;
        };

        return (
          <Pressable
            key={route.key}
            testID={`dock-tab-${route.name}`}
            accessibilityRole="tab"
            accessibilityLabel={label}
            accessibilityState={{ selected: isFocused }}
            onPress={onPress}
            android_ripple={{ color: palette.border, borderless: true }}
            className="flex-1 items-center justify-center gap-1 py-0.5 active:opacity-75"
          >
            <Center
              className="w-14 h-8 rounded-full"
              style={{
                backgroundColor: isFocused ? palette.primarySoft : 'transparent',
              }}
            >
              {renderIcon()}
            </Center>
            <Text
              size="2xs"
              semibold={isFocused}
              style={{ color: isFocused ? palette.primary : palette.textMuted }}
              numberOfLines={1}
            >
              {label}
            </Text>
          </Pressable>
        );
      })}
    </HStack>
  );
}
