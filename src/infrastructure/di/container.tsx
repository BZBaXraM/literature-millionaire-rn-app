import React, { createContext, useContext, useMemo, type ReactNode } from 'react';
import type { AuthRepository } from '@domain/ports/authRepository';
import type { BookRepository } from '@domain/ports/bookRepository';
import type { CampaignRepository } from '@domain/ports/campaignRepository';
import type { GameRepository } from '@domain/ports/gameRepository';
import type { GameTimerHubPort } from '@domain/ports/gameTimerHub';
import type { HapticsPort } from '@domain/ports/haptics';
import type { LeaderboardRepository } from '@domain/ports/leaderboardRepository';
import type { SecureStoragePort } from '@domain/ports/secureStorage';
import type { ShopRepository } from '@domain/ports/shopRepository';
import { getApiBaseUrls, getAssetsBaseUrl } from '../config/env';
import { createApiClient } from '../http/apiClient';
import { createHttpAuthRepository } from '../http/httpAuthRepository';
import { createHttpBookRepository } from '../http/httpBookRepository';
import { createHttpCampaignRepository } from '../http/httpCampaignRepository';
import { createHttpGameRepository } from '../http/httpGameRepository';
import { createHttpLeaderboardRepository } from '../http/httpLeaderboardRepository';
import { createHttpShopRepository } from '../http/httpShopRepository';
import { createExpoHapticsAdapter } from '../native/expoHapticsAdapter';
import { createExpoSecureStorage } from '../native/expoSecureStorage';
import { createSignalRGameTimerHub } from '../realtime/signalRGameTimerHub';

export interface AppContainer {
  apiBaseUrl: string;
  assetsBaseUrl: string;
  campaignRepo: CampaignRepository;
  gameRepo: GameRepository;
  gameTimerHub: GameTimerHubPort;
  authRepo: AuthRepository;
  leaderboardRepo: LeaderboardRepository;
  shopRepo: ShopRepository;
  bookRepo: BookRepository;
  secureStorage: SecureStoragePort;
  haptics: HapticsPort;
}

export function createDefaultContainer(): AppContainer {
  const [apiBaseUrl, ...fallbackApiBaseUrls] = getApiBaseUrls();
  const assetsBaseUrl = getAssetsBaseUrl();
  const client = createApiClient(apiBaseUrl, fallbackApiBaseUrls);

  return {
    apiBaseUrl,
    assetsBaseUrl,
    campaignRepo: createHttpCampaignRepository(client),
    gameRepo: createHttpGameRepository(client),
    gameTimerHub: createSignalRGameTimerHub(apiBaseUrl),
    authRepo: createHttpAuthRepository(client),
    leaderboardRepo: createHttpLeaderboardRepository(client),
    shopRepo: createHttpShopRepository(client),
    bookRepo: createHttpBookRepository(client),
    secureStorage: createExpoSecureStorage(),
    haptics: createExpoHapticsAdapter(),
  };
}

const ContainerContext = createContext<AppContainer | null>(null);

export function ContainerProvider({
  container,
  children,
}: {
  container?: AppContainer;
  children: ReactNode;
}) {
  const value = useMemo(() => container ?? createDefaultContainer(), [container]);
  return <ContainerContext.Provider value={value}>{children}</ContainerContext.Provider>;
}

export function useContainer(): AppContainer {
  const ctx = useContext(ContainerContext);
  if (!ctx) {
    throw new Error('useContainer must be used inside <ContainerProvider>');
  }
  return ctx;
}
