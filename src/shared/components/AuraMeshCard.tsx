import React, { type ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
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
 * Refined deep-forest or burnished-gold feature surface used sparingly for
 * key spotlight cards (featured quiz, result ring, wallet balance, book stage).
 * Always dark so light foreground typography remains crisp in both color schemes.
 */
export function AuraMeshCard({
  children,
  variant = 'card',
  className,
  style,
  testID,
}: AuraMeshCardProps) {
  const isGold = variant === 'gold';
  const isHero = variant === 'hero';

  return (
    <View
      testID={testID}
      style={[
        styles.container,
        {
          backgroundColor: isGold ? '#282218' : '#1D312B',
          borderColor: isGold ? 'rgba(224, 194, 125, 0.24)' : 'rgba(255, 255, 255, 0.1)',
        },
        style,
      ]}
    >
      <Box className={`${isHero ? 'px-5 py-6' : 'p-5'} ${className ?? ''}`.trim()}>
        {children}
      </Box>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 22,
    borderWidth: 1,
    overflow: 'hidden',
  },
});
