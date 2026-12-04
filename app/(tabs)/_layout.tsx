import React from 'react';
import { Tabs } from 'expo-router';
import { FloatingTabBar } from '@shared/components/FloatingTabBar';

export default function TabsLayout() {
  return (
    <Tabs
      tabBar={(props) => <FloatingTabBar {...props} />}
      screenOptions={{
        headerShown: false,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Kəşf et',
        }}
      />
      <Tabs.Screen
        name="shop"
        options={{
          title: 'Mağaza',
        }}
      />
      <Tabs.Screen
        name="analytics"
        options={{
          title: 'Reytinq',
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profil',
        }}
      />
    </Tabs>
  );
}
