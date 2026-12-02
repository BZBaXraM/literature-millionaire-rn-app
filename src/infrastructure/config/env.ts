import { Platform } from 'react-native';

export const FALLBACK_API_BASE_URL = 'https://book.qrlog.az'; // real api url

export function getApiBaseUrl(): string {
  const configured = process.env.EXPO_PUBLIC_API_BASE_URL?.trim();
  if (configured) {
    return configured.replace(/\/+$/, '');
  }
  return Platform.OS === 'android' ? 'http://10.0.2.2:5169' : 'http://localhost:5169';
}

export function getApiBaseUrls(): [string, ...string[]] {
  const primary = getApiBaseUrl();
  return primary === FALLBACK_API_BASE_URL ? [primary] : [primary, FALLBACK_API_BASE_URL];
}

export function getAssetsBaseUrl(): string {
  const configured = process.env.EXPO_PUBLIC_ASSETS_BASE_URL?.trim();
  if (configured) {
    return configured.replace(/\/+$/, '');
  }
  return getApiBaseUrl();
}
