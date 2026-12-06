import React, { type ComponentProps } from 'react';
import type { Tabs } from 'expo-router';
import { BookOpen, ShoppingBag, Trophy, UserRound } from 'lucide-react-native';
import { useAppPalette } from '@shared/theme/useAppPalette';
import { Box, HStack, Pressable, Text } from '@shared/ui';

type TabBarRenderer = NonNullable<ComponentProps<typeof Tabs>['tabBar']>;
export type FloatingTabBarProps = Parameters<TabBarRenderer>[0];

/**
 * Floating editorial library pill dock with 4 labeled sections and gilded active indicator.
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
      className="absolute left-0 right-0 bottom-0 items-center px-4"
      style={{ paddingBottom: Math.max(insets.bottom, 12) }}
    >
      <HStack
        testID="floating-tab-bar"
        accessibilityRole="tablist"
        className="w-full max-w-[380px] h-[68px] rounded-full bg-background-0 border border-outline-200 px-2 items-center justify-between"
        style={{
          shadowColor: '#000000',
          shadowOffset: { width: 0, height: 10 },
          shadowOpacity: palette.mode === 'dark' ? 0.42 : 0.14,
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
              className={`will-change-pressable flex-1 h-[54px] rounded-full items-center justify-center gap-0.5 ${
                isFocused
                  ? 'bg-primary-600 active:opacity-80'
                  : 'bg-transparent active:opacity-70'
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
    </Box>
  );
}
