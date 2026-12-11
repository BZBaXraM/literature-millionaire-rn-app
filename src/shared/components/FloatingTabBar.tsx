import React, { type ComponentProps } from 'react';
import type { Tabs } from 'expo-router';
import { BookOpen, ShoppingBag, Trophy, UserRound } from 'lucide-react-native';
import { useAppPalette } from '@shared/theme/useAppPalette';
import { HStack, Pressable, Text } from '@shared/ui';

type TabBarRenderer = NonNullable<ComponentProps<typeof Tabs>['tabBar']>;
export type FloatingTabBarProps = Parameters<TabBarRenderer>[0];

/**
 * Flat bottom tab bar: full-width surface with a hairline top border.
 * The active tab is a single filled pill; inactive tabs are quiet icon+label.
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
      className="w-full px-2 py-1.5 items-center justify-between bg-background-0"
      style={{
        paddingBottom: insets.bottom,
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

        const iconColor = isFocused ? palette.onPrimary : palette.textSecondary;

        const renderIcon = () => {
          if (route.name === 'index') {
            return <BookOpen size={19} color={iconColor} strokeWidth={1.9} />;
          }
          if (route.name === 'shop') {
            return <ShoppingBag size={19} color={iconColor} strokeWidth={1.9} />;
          }
          if (route.name === 'analytics') {
            return <Trophy size={19} color={iconColor} strokeWidth={1.9} />;
          }
          return <UserRound size={19} color={iconColor} strokeWidth={1.9} />;
        };

        return (
          <Pressable
            key={route.key}
            testID={`dock-tab-${route.name}`}
            accessibilityRole="tab"
            accessibilityLabel={label}
            accessibilityState={{ selected: isFocused }}
            onPress={onPress}
            android_ripple={{ color: isFocused ? palette.primaryBorder : palette.border }}
            className={`flex-1 h-[52px] rounded-[14px] items-center justify-center gap-0.5 ${
              isFocused ? 'bg-primary-600 active:opacity-80' : 'bg-transparent active:opacity-70'
            }`}
          >
            {renderIcon()}
            <Text
              size="2xs"
              semibold={isFocused}
              style={{ color: isFocused ? palette.onPrimary : palette.textMuted }}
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
