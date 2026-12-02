import React, { useEffect, useState } from 'react';
import { StyleSheet } from 'react-native';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Stack } from 'expo-router';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useAuthStore } from '@application/stores/useAuthStore';
import { ContainerProvider, useContainer } from '@infrastructure/di/container';
import { colors } from '@shared/theme/tokens';

function AuthHydrator() {
  const { secureStorage } = useContainer();
  const hydrate = useAuthStore((s) => s.hydrate);

  useEffect(() => {
    void hydrate(secureStorage);
  }, [hydrate, secureStorage]);

  return null;
}

export default function RootLayout() {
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
    <GestureHandlerRootView style={styles.root}>
      <SafeAreaProvider>
        <QueryClientProvider client={queryClient}>
          <ContainerProvider>
            <AuthHydrator />
            <Stack
              screenOptions={{
                headerShown: false,
                contentStyle: { backgroundColor: colors.ink950 },
                animation: 'slide_from_right',
              }}
            />
          </ContainerProvider>
        </QueryClientProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.ink950,
  },
});
