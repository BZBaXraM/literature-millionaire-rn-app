import React, { type ComponentProps } from 'react';
import type { Tabs } from 'expo-router';
import { BarChart2, LayoutGrid, UserRound } from 'lucide-react-native';
import { useAppPalette } from '@shared/theme/useAppPalette';
import { Box, HStack, Pressable } from '@shared/ui';

type TabBarRenderer = NonNullable<ComponentProps<typeof Tabs>['tabBar']>;
export type FloatingTabBarProps = Parameters<TabBarRenderer>[0];

/**
 * Floating matte charcoal pill bottom dock with solid off-white active icon circle.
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
    <Box
      pointerEvents="box-none"
      className="absolute left-0 right-0 bottom-0 items-center px-5"
      style={{ paddingBottom: Math.max(insets.bottom, 12) }}
    >
      <HStack
        testID="floating-tab-bar"
        className="w-full max-w-[340px] h-[66px] rounded-full bg-background-0 border border-outline-200 px-2.5 items-center justify-between"
        style={{
          shadowColor: '#000000',
          shadowOffset: { width: 0, height: 10 },
          shadowOpacity: 0.35,
          shadowRadius: 20,
          elevation: 12,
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
              return <LayoutGrid size={21} color={iconColor} strokeWidth={1.9} />;
            }
            if (route.name === 'analytics') {
              return <BarChart2 size={21} color={iconColor} strokeWidth={1.9} />;
            }
            return <UserRound size={21} color={iconColor} strokeWidth={1.9} />;
          };

          return (
            <Pressable
              key={route.key}
              testID={`dock-tab-${route.name}`}
              accessibilityRole="tab"
              accessibilityLabel={label}
              accessibilityState={{ selected: isFocused }}
              onPress={onPress}
              className={`will-change-pressable w-[52px] h-[52px] rounded-full items-center justify-center ${
                isFocused ? 'bg-primary-600' : 'bg-transparent active:opacity-70'
              }`}
            >
              {renderIcon()}
            </Pressable>
          );
        })}
      </HStack>
    </Box>
  );
}
