import type { ConfigContext, ExpoConfig } from 'expo/config';

const isDevelopment =
  process.env.APP_ENV === 'development' ||
  (process.env.APP_ENV === undefined && process.env.NODE_ENV !== 'production');

export default ({ config }: ConfigContext): ExpoConfig => ({
  ...config,
  name: 'Kitabxana 2.0',
  slug: 'literature-millionaire',
  scheme: 'kitabxana',
  version: '1.0.0',
  orientation: 'portrait',
  icon: './assets/icon.png',
  backgroundColor: '#0B1315',
  userInterfaceStyle: 'automatic',
  ios: {
    bundleIdentifier: 'az.qrlog.kitabxana',
    supportsTablet: true,
    ...(isDevelopment
      ? {
          infoPlist: {
            NSAppTransportSecurity: {
              NSAllowsLocalNetworking: true,
            },
          },
        }
      : {}),
  },
  android: {
    package: 'az.qrlog.kitabxana',
    adaptiveIcon: {
      backgroundColor: '#0B1315',
      foregroundImage: './assets/android-icon-foreground.png',
      backgroundImage: './assets/android-icon-background.png',
      monochromeImage: './assets/android-icon-monochrome.png',
    },
    predictiveBackGestureEnabled: false,
    ...(isDevelopment ? { usesCleartextTraffic: true } : {}),
  },
  web: {
    favicon: './assets/favicon.png',
  },
  plugins: [
    'expo-router',
    'expo-image',
    'expo-secure-store',
    'expo-web-browser',
    'expo-status-bar',
  ],
  experiments: {
    typedRoutes: true,
  },
});
