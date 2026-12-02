import * as Haptics from 'expo-haptics';
import * as SecureStore from 'expo-secure-store';
import * as WebBrowser from 'expo-web-browser';
import {
  FALLBACK_API_BASE_URL,
  getApiBaseUrl,
  getApiBaseUrls,
  getAssetsBaseUrl,
} from '@infrastructure/config/env';
import { createExpoBrowserAuth } from '@infrastructure/native/expoBrowserAuth';
import { createExpoHapticsAdapter } from '@infrastructure/native/expoHapticsAdapter';
import { createExpoSecureStorage } from '@infrastructure/native/expoSecureStorage';

describe('infrastructure native adapters & env', () => {
  it('stores, reads, and deletes keys with expoSecureStorage', async () => {
    const storage = createExpoSecureStorage();
    await storage.setItem('k1', 'v1');
    expect(await storage.getItem('k1')).toBe('v1');
    await storage.deleteItem('k1');
    expect(await storage.getItem('k1')).toBeNull();
    expect(SecureStore.setItemAsync).toHaveBeenCalledWith('k1', 'v1');
  });

  it('triggers haptics and swallows simulator errors safely', async () => {
    const haptics = createExpoHapticsAdapter();
    await haptics.selection();
    await haptics.success();
    await haptics.warning();
    await haptics.error();

    expect(Haptics.impactAsync).toHaveBeenCalled();
    expect(Haptics.notificationAsync).toHaveBeenCalledTimes(3);

    (Haptics.impactAsync as jest.Mock).mockRejectedValueOnce(new Error('unsupported'));
    await expect(haptics.selection()).resolves.toBeUndefined();
  });

  it('opens QRLog appConfirmUrl via expo-web-browser', async () => {
    const browserAuth = createExpoBrowserAuth();
    await browserAuth.openConfirmUrl('https://qrlog.example.az/confirm');
    expect(WebBrowser.openBrowserAsync).toHaveBeenCalledWith('https://qrlog.example.az/confirm');
  });

  it('resolves API and asset base URLs from env or platform defaults', () => {
    const prevApi = process.env.EXPO_PUBLIC_API_BASE_URL;
    const prevAssets = process.env.EXPO_PUBLIC_ASSETS_BASE_URL;

    delete process.env.EXPO_PUBLIC_API_BASE_URL;
    delete process.env.EXPO_PUBLIC_ASSETS_BASE_URL;
    expect(getApiBaseUrl()).toMatch(/^http:\/\/(localhost|10\.0\.2\.2):5169$/);
    expect(getApiBaseUrls()).toEqual([getApiBaseUrl(), FALLBACK_API_BASE_URL]);
    expect(getAssetsBaseUrl()).toBe(getApiBaseUrl());

    process.env.EXPO_PUBLIC_API_BASE_URL = 'https://kitabxana.example.az/';
    process.env.EXPO_PUBLIC_ASSETS_BASE_URL = 'https://cdn.example.az/';
    expect(getApiBaseUrl()).toBe('https://kitabxana.example.az');
    expect(getApiBaseUrls()).toEqual(['https://kitabxana.example.az', FALLBACK_API_BASE_URL]);
    expect(getAssetsBaseUrl()).toBe('https://cdn.example.az');

    process.env.EXPO_PUBLIC_API_BASE_URL = `${FALLBACK_API_BASE_URL}/`;
    expect(getApiBaseUrls()).toEqual([FALLBACK_API_BASE_URL]);

    process.env.EXPO_PUBLIC_API_BASE_URL = prevApi;
    process.env.EXPO_PUBLIC_ASSETS_BASE_URL = prevAssets;
  });
});
