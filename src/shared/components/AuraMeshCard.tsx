import React, { useId, type ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import Svg, { Defs, LinearGradient, RadialGradient, Rect, Stop } from 'react-native-svg';
import { Box } from '@shared/ui';

export type AuraMeshVariant = 'card' | 'hero';

interface AuraMeshCardProps {
  children: ReactNode;
  variant?: AuraMeshVariant;
  /** Classes applied to the padded inner content layer (alignment, spacing, min-height). */
  className?: string;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

/**
 * Signature holographic / iridescent aura mesh card.
 * Important: outer clipping container has ZERO padding so the absoluteFill SVG
 * stretches 100% edge-to-edge without any Yoga content-box inset gap.
 */
export function AuraMeshCard({
  children,
  variant = 'card',
  className,
  style,
  testID,
}: AuraMeshCardProps) {
  const rawId = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const baseId = `aura-base-${rawId}`;
  const periwinkleId = `aura-peri-${rawId}`;
  const peachId = `aura-peach-${rawId}`;
  const mintId = `aura-mint-${rawId}`;
  const orchidId = `aura-orchid-${rawId}`;
  const frostId = `aura-frost-${rawId}`;
  const veilId = `aura-veil-${rawId}`;

  const isHero = variant === 'hero';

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
            <Stop offset="0%" stopColor={isHero ? '#8E99F0' : '#737DB8'} />
            <Stop offset="45%" stopColor={isHero ? '#36384B' : '#2C2E3F'} />
            <Stop offset="100%" stopColor="#1D1E28" />
          </LinearGradient>

          <RadialGradient
            id={periwinkleId}
            cx={isHero ? '14%' : '10%'}
            cy={isHero ? '30%' : '20%'}
            rx="68%"
            ry="74%"
          >
            <Stop offset="0%" stopColor="#B8C1FF" stopOpacity="0.95" />
            <Stop offset="45%" stopColor="#94A0F8" stopOpacity="0.6" />
            <Stop offset="100%" stopColor="#94A0F8" stopOpacity="0" />
          </RadialGradient>

          <RadialGradient
            id={peachId}
            cx={isHero ? '50%' : '42%'}
            cy={isHero ? '18%' : '86%'}
            rx="58%"
            ry="62%"
          >
            <Stop offset="0%" stopColor="#FABD95" stopOpacity="0.92" />
            <Stop offset="48%" stopColor="#E698B8" stopOpacity="0.48" />
            <Stop offset="100%" stopColor="#E698B8" stopOpacity="0" />
          </RadialGradient>

          <RadialGradient
            id={orchidId}
            cx={isHero ? '88%' : '86%'}
            cy={isHero ? '84%' : '32%'}
            rx="58%"
            ry="66%"
          >
            <Stop offset="0%" stopColor="#E3D2FA" stopOpacity="0.88" />
            <Stop offset="52%" stopColor="#AEB8EA" stopOpacity="0.44" />
            <Stop offset="100%" stopColor="#AEB8EA" stopOpacity="0" />
          </RadialGradient>

          <RadialGradient
            id={mintId}
            cx={isHero ? '70%' : '14%'}
            cy={isHero ? '8%' : '90%'}
            rx="48%"
            ry="52%"
          >
            <Stop offset="0%" stopColor="#58C698" stopOpacity="0.72" />
            <Stop offset="55%" stopColor="#46A684" stopOpacity="0.28" />
            <Stop offset="100%" stopColor="#46A684" stopOpacity="0" />
          </RadialGradient>

          <RadialGradient id={frostId} cx="72%" cy="56%" rx="54%" ry="52%">
            <Stop offset="0%" stopColor="#F2F3FF" stopOpacity="0.56" />
            <Stop offset="65%" stopColor="#D7DCFA" stopOpacity="0.18" />
            <Stop offset="100%" stopColor="#D7DCFA" stopOpacity="0" />
          </RadialGradient>

          <LinearGradient id={veilId} x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0%" stopColor="#0D0D0F" stopOpacity="0.06" />
            <Stop offset="100%" stopColor="#0D0D0F" stopOpacity="0.26" />
          </LinearGradient>
        </Defs>

        <Rect x="0" y="0" width="400" height="240" fill={`url(#${baseId})`} />
        <Rect x="0" y="0" width="400" height="240" fill={`url(#${periwinkleId})`} />
        <Rect x="0" y="0" width="400" height="240" fill={`url(#${peachId})`} />
        <Rect x="0" y="0" width="400" height="240" fill={`url(#${orchidId})`} />
        <Rect x="0" y="0" width="400" height="240" fill={`url(#${mintId})`} />
        <Rect x="0" y="0" width="400" height="240" fill={`url(#${frostId})`} />
        <Rect x="0" y="0" width="400" height="240" fill={`url(#${veilId})`} />
      </Svg>

      <Box className={`${isHero ? 'px-5 py-7' : 'p-5'} ${className ?? ''}`.trim()}>
        {children}
      </Box>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 26,
    overflow: 'hidden',
    backgroundColor: '#252630',
  },
});
