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
 * Flat deep-emerald hero surface shared by the home, result, shop, auth,
 * profile and book screens. Intentionally theme-independent (always dark)
 * so the light-on-dark copy inside stays valid in both color schemes:
 * no gradients, glows or watermarks — just a quiet surface and hairline border.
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
          backgroundColor: isGold ? '#211A0F' : '#16211F',
          borderColor: isGold ? 'rgba(227, 199, 126, 0.28)' : 'rgba(255, 255, 255, 0.08)',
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
    borderRadius: 20,
    borderWidth: 1,
  },
});
