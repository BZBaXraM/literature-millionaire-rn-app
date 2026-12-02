import React, { useState } from 'react';
import { StyleSheet, Text, View, type ImageStyle, type StyleProp, type ViewStyle } from 'react-native';
import { Image, type ImageContentFit } from 'expo-image';
import { resolveAssetUrl } from '@domain/rules/formatting';
import { FALLBACK_API_BASE_URL } from '@infrastructure/config/env';
import { useContainer } from '@infrastructure/di/container';
import { colors, radii } from '../theme/tokens';

interface AppImageProps {
  relativeUrl: string | null | undefined;
  alt?: string | null;
  contentFit?: ImageContentFit;
  style?: StyleProp<ImageStyle>;
  fallbackStyle?: StyleProp<ViewStyle>;
  fallbackLabel?: string;
}

export function AppImage({
  relativeUrl,
  alt,
  contentFit = 'cover',
  style,
  fallbackStyle,
  fallbackLabel,
}: AppImageProps) {
  const { apiBaseUrl, assetsBaseUrl } = useContainer();
  const primaryUri = resolveAssetUrl(apiBaseUrl, relativeUrl, assetsBaseUrl);
  const fallbackUri = resolveAssetUrl(FALLBACK_API_BASE_URL, relativeUrl);

  const [loadState, setLoadState] = useState<{
    key: string | null;
    stage: 'primary' | 'fallback' | 'failed';
  }>({ key: primaryUri, stage: 'primary' });

  const stage = loadState.key === primaryUri ? loadState.stage : 'primary';
  const uri = stage === 'fallback' ? fallbackUri : primaryUri;

  if (!uri || stage === 'failed') {
    if (!fallbackLabel) {
      return null;
    }
    return (
      <View style={[styles.fallback, fallbackStyle]}>
        <Text style={styles.fallbackText} numberOfLines={2}>
          {fallbackLabel}
        </Text>
      </View>
    );
  }

  return (
    <Image
      source={{ uri }}
      accessibilityLabel={alt ?? fallbackLabel ?? undefined}
      contentFit={contentFit}
      transition={200}
      onError={() => {
        if (stage === 'primary' && fallbackUri && fallbackUri !== primaryUri) {
          setLoadState({ key: primaryUri, stage: 'fallback' });
        } else {
          setLoadState({ key: primaryUri, stage: 'failed' });
        }
      }}
      style={style}
    />
  );
}

const styles = StyleSheet.create({
  fallback: {
    backgroundColor: colors.ink700,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 10,
  },
  fallbackText: {
    color: colors.fg3,
    fontSize: 12,
    fontWeight: '600',
    textAlign: 'center',
  },
});
