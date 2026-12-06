import React, { useState } from 'react';
import type { ImageStyle, StyleProp, ViewStyle } from 'react-native';
import { Image, type ImageContentFit, type ImageLoadEventData } from 'expo-image';
import { resolveAssetUrl } from '@domain/rules/formatting';
import { FALLBACK_API_BASE_URL } from '@infrastructure/config/env';
import { useContainer } from '@infrastructure/di/container';
import { StyledText, StyledView } from '@shared/ui';

interface AppImageProps {
  relativeUrl: string | null | undefined;
  alt?: string | null;
  contentFit?: ImageContentFit;
  className?: string;
  style?: StyleProp<ImageStyle>;
  fallbackStyle?: StyleProp<ViewStyle>;
  fallbackLabel?: string;
  onLoad?: (event: ImageLoadEventData) => void;
}

export function AppImage({
  relativeUrl,
  alt,
  contentFit = 'cover',
  style,
  fallbackStyle,
  fallbackLabel,
  onLoad,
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
      <StyledView
        className="bg-background-100 rounded-2xl border border-outline-200 items-center justify-center p-2.5"
        style={fallbackStyle}
      >
        <StyledText
          className="text-typography-500 text-xs font-semibold text-center"
          numberOfLines={2}
        >
          {fallbackLabel}
        </StyledText>
      </StyledView>
    );
  }

  return (
    <Image
      source={{ uri }}
      accessibilityLabel={alt ?? fallbackLabel ?? undefined}
      contentFit={contentFit}
      transition={200}
      onLoad={onLoad}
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
