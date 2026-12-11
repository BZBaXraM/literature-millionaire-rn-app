import React from 'react';
import { StyleSheet, View } from 'react-native';
import { BookOpen } from 'lucide-react-native';
import { AppImage } from '@shared/components/AppImage';
import { useAppPalette } from '@shared/theme/useAppPalette';
import { SERIF_FONT } from '@shared/theme/tokens';
import { Box, Text } from '@shared/ui';

interface BookCover3DProps {
  coverImageUrl?: string | null;
  title: string;
  author?: string;
  width?: number;
  height?: number;
  showRibbon?: boolean;
}

/**
 * Flat hardcover presentation: clean cover with a subtle page-block edge,
 * soft shadow, and an optional terracotta bookmark ribbon.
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
            backgroundColor: '#1B2B27',
            borderColor: 'rgba(255, 255, 255, 0.14)',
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
            <BookOpen size={18} color="#C9A24B" strokeWidth={1.7} />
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
                  style={{ color: 'rgba(227, 199, 126, 0.85)', fontSize: 10 }}
                  numberOfLines={1}
                >
                  {author}
                </Text>
              ) : null}
            </Box>
          </Box>
        )}

        {/* Spine crease */}
        <View pointerEvents="none" style={styles.spineShadow} />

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
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.18,
    shadowRadius: 10,
    elevation: 6,
  },
  pageEdge: {
    position: 'absolute',
    borderTopRightRadius: 8,
    borderBottomRightRadius: 8,
    backgroundColor: '#EFE6D2',
    borderRightWidth: 1,
    borderColor: '#D6C7A8',
  },
  coverFrame: {
    borderRadius: 8,
    overflow: 'hidden',
    borderWidth: 1,
  },
  spineShadow: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: 8,
    backgroundColor: 'rgba(0, 0, 0, 0.18)',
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
