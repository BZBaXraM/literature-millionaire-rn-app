import React from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import { BookOpen } from 'lucide-react-native';
import { AppImage } from '@shared/components/AppImage';
import { useAppPalette } from '@shared/theme/useAppPalette';
import { Box, Text } from '@shared/ui';

interface BookCover3DProps {
  coverImageUrl?: string | null;
  title: string;
  author?: string;
  width?: number;
  height?: number;
  showRibbon?: boolean;
}

const SERIF_FONT = Platform.select({ ios: 'Georgia', android: 'serif', default: 'Georgia' });

/**
 * Tactile hardcover book presentation: realistic spine crease, subtle paper-block right edge,
 * gilded inner frame, and an optional terracotta bookmark ribbon.
 */
export function BookCover3D({
  coverImageUrl,
  title,
  author,
  width = 104,
  height = 148,
  showRibbon = false,
}: BookCover3DProps) {
  const palette = useAppPalette();
  const hasImage = Boolean(coverImageUrl && coverImageUrl.trim().length > 0);

  return (
    <View style={[styles.outerShadow, { width: width + 4, height }]}>
      {/* Cream page-block edge behind the cover */}
      <View
        style={[
          styles.pageEdge,
          {
            width,
            height: height - 6,
            left: 4,
            top: 3,
          },
        ]}
      />

      {/* Main hardcover */}
      <View
        style={[
          styles.coverFrame,
          {
            width,
            height,
            backgroundColor: '#16352E',
            borderColor: 'rgba(224, 174, 82, 0.35)',
          },
        ]}
      >
        {hasImage ? (
          <AppImage
            relativeUrl={coverImageUrl!}
            alt={title}
            contentFit="cover"
            style={{ width, height }}
            fallbackStyle={{ width, height }}
            fallbackLabel={title}
          />
        ) : (
          <Box className="flex-1 p-3 justify-between">
            <BookOpen size={18} color="#E0AE52" strokeWidth={1.7} />
            <Box className="gap-1">
              <Text
                style={{
                  fontFamily: SERIF_FONT,
                  color: '#F6F2E9',
                  fontSize: Math.max(11, Math.round(width * 0.13)),
                  lineHeight: Math.max(14, Math.round(width * 0.16)),
                  fontWeight: '600',
                }}
                numberOfLines={3}
              >
                {title}
              </Text>
              {author ? (
                <Text
                  style={{ color: 'rgba(243, 207, 130, 0.85)', fontSize: 10 }}
                  numberOfLines={1}
                >
                  {author}
                </Text>
              ) : null}
            </Box>
          </Box>
        )}

        {/* Spine crease highlight */}
        <View pointerEvents="none" style={styles.spineShadow} />
        <View pointerEvents="none" style={styles.spineHighlight} />

        {/* Terracotta bookmark ribbon */}
        {showRibbon ? (
          <View
            pointerEvents="none"
            style={[styles.ribbon, { backgroundColor: palette.ribbon }]}
          />
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  outerShadow: {
    position: 'relative',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.34,
    shadowRadius: 14,
    elevation: 10,
  },
  pageEdge: {
    position: 'absolute',
    borderTopRightRadius: 10,
    borderBottomRightRadius: 10,
    backgroundColor: '#EFE6D2',
    borderRightWidth: 1,
    borderColor: '#D6C7A8',
  },
  coverFrame: {
    borderRadius: 10,
    borderTopLeftRadius: 4,
    borderBottomLeftRadius: 4,
    overflow: 'hidden',
    borderWidth: 1,
  },
  spineShadow: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: 10,
    backgroundColor: 'rgba(0, 0, 0, 0.28)',
  },
  spineHighlight: {
    position: 'absolute',
    left: 10,
    top: 0,
    bottom: 0,
    width: 1.5,
    backgroundColor: 'rgba(255, 245, 220, 0.26)',
  },
  ribbon: {
    position: 'absolute',
    top: 0,
    right: 10,
    width: 10,
    height: 24,
    borderBottomLeftRadius: 3,
    borderBottomRightRadius: 3,
  },
});
