import React, { createContext, useContext, useMemo, type ReactNode } from 'react';
import type { AuthRepository } from '@domain/ports/authRepository';
import type { BrowserAuthPort } from '@domain/ports/browserAuth';
import type { CampaignRepository } from '@domain/ports/campaignRepository';
import type { GameRepository } from '@domain/ports/gameRepository';
import type { HapticsPort } from '@domain/ports/haptics';
import type { LeaderboardRepository } from '@domain/ports/leaderboardRepository';
import type { SecureStoragePort } from '@domain/ports/secureStorage';
import { getApiBaseUrls, getAssetsBaseUrl } from '../config/env';
import { createApiClient } from '../http/apiClient';
import { createHttpAuthRepository } from '../http/httpAuthRepository';
import { createHttpCampaignRepository } from '../http/httpCampaignRepository';
import { createHttpGameRepository } from '../http/httpGameRepository';
import { createHttpLeaderboardRepository } from '../http/httpLeaderboardRepository';
import { createExpoBrowserAuth } from '../native/expoBrowserAuth';
import { createExpoHapticsAdapter } from '../native/expoHapticsAdapter';
import { createExpoSecureStorage } from '../native/expoSecureStorage';

export interface AppContainer {
  apiBaseUrl: string;
  assetsBaseUrl: string;
  campaignRepo: CampaignRepository;
  gameRepo: GameRepository;
  authRepo: AuthRepository;
  leaderboardRepo: LeaderboardRepository;
  secureStorage: SecureStoragePort;
  haptics: HapticsPort;
  browserAuth: BrowserAuthPort;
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
    authRepo: createHttpAuthRepository(client),
    leaderboardRepo: createHttpLeaderboardRepository(client),
    secureStorage: createExpoSecureStorage(),
    haptics: createExpoHapticsAdapter(),
    browserAuth: createExpoBrowserAuth(),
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
