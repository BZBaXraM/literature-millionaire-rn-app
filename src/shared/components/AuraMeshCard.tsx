import React, { useId, type ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import Svg, { Circle, Defs, LinearGradient, RadialGradient, Rect, Stop } from 'react-native-svg';
import { Box } from '@shared/ui';

export type AuraMeshVariant = 'card' | 'hero' | 'gold';

interface AuraMeshCardProps {
  children: ReactNode;
  variant?: AuraMeshVariant;
  /** Classes applied to the padded inner content layer (alignment, spacing, min-height). */
  className?: string;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

/**
 * Warm Literary Atelier card surface: deep library emerald-midnight base layered with
 * gilded reading-lamp radiance, terracotta ribbon warmth, and a subtle bookplate border.
 */
export function AuraMeshCard({
  children,
  variant = 'card',
  className,
  style,
  testID,
}: AuraMeshCardProps) {
  const rawId = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const baseId = `lit-base-${rawId}`;
  const goldGlowId = `lit-gold-${rawId}`;
  const emeraldGlowId = `lit-emerald-${rawId}`;
  const amberGlowId = `lit-amber-${rawId}`;
  const veilId = `lit-veil-${rawId}`;

  const isHero = variant === 'hero';
  const isGold = variant === 'gold';

  return (
    <View testID={testID} style={[styles.container, style]}>
      <Svg
        pointerEvents="none"
        width="100%"
        height="100%"
        viewBox="0 0 400 240"
        preserveAspectRatio="none"
        style={StyleSheet.absoluteFill}
      >
        <Defs>
          <LinearGradient id={baseId} x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0%" stopColor={isGold ? '#3C2A12' : isHero ? '#173A32' : '#122E2A'} />
            <Stop offset="52%" stopColor={isGold ? '#221B11' : '#0F2225'} />
            <Stop offset="100%" stopColor="#091316" />
          </LinearGradient>

          <RadialGradient
            id={goldGlowId}
            cx={isGold ? '20%' : '86%'}
            cy={isGold ? '18%' : '14%'}
            rx="62%"
            ry="66%"
          >
            <Stop offset="0%" stopColor="#F0C26B" stopOpacity={isGold ? '0.68' : '0.46'} />
            <Stop offset="48%" stopColor="#C98D32" stopOpacity={isGold ? '0.28' : '0.18'} />
            <Stop offset="100%" stopColor="#C98D32" stopOpacity="0" />
          </RadialGradient>

          <RadialGradient
            id={emeraldGlowId}
            cx={isHero ? '14%' : '18%'}
            cy={isHero ? '22%' : '84%'}
            rx="64%"
            ry="68%"
          >
            <Stop offset="0%" stopColor="#2F8F6E" stopOpacity="0.52" />
            <Stop offset="52%" stopColor="#1B5E4B" stopOpacity="0.24" />
            <Stop offset="100%" stopColor="#1B5E4B" stopOpacity="0" />
          </RadialGradient>

          <RadialGradient id={amberGlowId} cx="78%" cy="92%" rx="54%" ry="52%">
            <Stop offset="0%" stopColor="#D67A52" stopOpacity="0.32" />
            <Stop offset="60%" stopColor="#8A482F" stopOpacity="0.12" />
            <Stop offset="100%" stopColor="#8A482F" stopOpacity="0" />
          </RadialGradient>

          <LinearGradient id={veilId} x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0%" stopColor="#071012" stopOpacity="0.04" />
            <Stop offset="100%" stopColor="#071012" stopOpacity="0.34" />
          </LinearGradient>
        </Defs>

        <Rect x="0" y="0" width="400" height="240" fill={`url(#${baseId})`} />
        <Rect x="0" y="0" width="400" height="240" fill={`url(#${emeraldGlowId})`} />
        <Rect x="0" y="0" width="400" height="240" fill={`url(#${goldGlowId})`} />
        <Rect x="0" y="0" width="400" height="240" fill={`url(#${amberGlowId})`} />
        {/* Delicate gilded literary compass / ex-libris ring watermark */}
        <Circle cx="348" cy="46" r="72" stroke="rgba(240, 194, 107, 0.14)" strokeWidth="1" fill="none" />
        <Circle cx="348" cy="46" r="52" stroke="rgba(240, 194, 107, 0.1)" strokeWidth="1" fill="none" />
        <Rect x="0" y="0" width="400" height="240" fill={`url(#${veilId})`} />
      </Svg>

      <Box className={`${isHero ? 'px-5 py-6' : 'p-5'} ${className ?? ''}`.trim()}>
        {children}
      </Box>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 28,
    overflow: 'hidden',
    backgroundColor: '#102224',
    borderWidth: 1,
    borderColor: 'rgba(224, 174, 82, 0.24)',
  },
});
