import '../global.css';
import React, { useEffect, useState } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Stack } from 'expo-router';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useAuthStore } from '@application/stores/useAuthStore';
import { useThemeStore } from '@application/stores/useThemeStore';
import { ContainerProvider, useContainer } from '@infrastructure/di/container';
import { useAppPalette } from '@shared/theme/useAppPalette';
import { GluestackUIProvider } from '@shared/ui';

function AppHydrator() {
  const { secureStorage, shopRepo } = useContainer();
  const hydrateAuth = useAuthStore((s) => s.hydrate);
  const hydrateTheme = useThemeStore((s) => s.hydrate);
  const identity = useAuthStore((s) => s.identity);
  const setCoinBalance = useAuthStore((s) => s.setCoinBalance);

  useEffect(() => {
    void hydrateAuth(secureStorage);
    void hydrateTheme(secureStorage);
  }, [hydrateAuth, hydrateTheme, secureStorage]);

  useEffect(() => {
    if (!identity) return;
    const auth = identity.playerToken
      ? { playerToken: identity.playerToken }
      : identity.method === 'email'
        ? { signInTicket: identity.signInTicket }
        : null;
    if (!auth) return;

    const controller = new AbortController();
    void shopRepo
      .getWallet(auth, controller.signal)
      .then((w) => {
        if (!controller.signal.aborted) setCoinBalance(w.coinBalance);
      })
      .catch(() => {
        // Offline or expired session; handled gracefully on Shop screen.
      });
    return () => controller.abort();
  }, [identity, setCoinBalance, shopRepo]);

  return null;
}

function AppNavigator() {
  const palette = useAppPalette();

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: palette.canvas },
        animation: 'slide_from_right',
      }}
    >
      <Stack.Screen name="(tabs)" options={{ animation: 'none' }} />
      <Stack.Screen name="auth" />
      <Stack.Screen name="game/index" options={{ gestureEnabled: false }} />
      <Stack.Screen name="game/result" options={{ gestureEnabled: false }} />
      <Stack.Screen name="leaderboard/[campaignId]" />
      <Stack.Screen name="book/[bookId]" />
    </Stack>
  );
}

export default function RootLayout() {
  const palette = useAppPalette();
  const themePreference = useThemeStore((s) => s.preference);
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            retry: 1,
            refetchOnReconnect: true,
          },
        },
      }),
  );

  return (
    <GestureHandlerRootView style={{ flex: 1, backgroundColor: palette.canvas }}>
      <SafeAreaProvider>
        <GluestackUIProvider mode={themePreference}>
          <QueryClientProvider client={queryClient}>
            <ContainerProvider>
              <AppHydrator />
              <AppNavigator />
            </ContainerProvider>
          </QueryClientProvider>
        </GluestackUIProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
