import React from 'react';
import { Platform } from 'react-native';
import { Tabs } from 'expo-router';
import { Compass, UserRound } from 'lucide-react-native';
import { useAppPalette } from '@shared/theme/useAppPalette';

export default function TabsLayout() {
  const palette = useAppPalette();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: palette.primary,
        tabBarInactiveTintColor: palette.textMuted,
        tabBarStyle: {
          backgroundColor: palette.surface,
          borderTopColor: palette.border,
          borderTopWidth: 1,
          height: Platform.OS === 'ios' ? 84 : 66,
          paddingTop: 8,
          paddingBottom: Platform.OS === 'ios' ? 24 : 10,
        },
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '700',
          marginTop: 2,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Yarışlar',
          tabBarIcon: ({ color, size }) => <Compass color={color} size={size - 1} strokeWidth={2.2} />,
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profil',
          tabBarIcon: ({ color, size }) => <UserRound color={color} size={size - 1} strokeWidth={2.2} />,
        }}
      />
    </Tabs>
  );
}
