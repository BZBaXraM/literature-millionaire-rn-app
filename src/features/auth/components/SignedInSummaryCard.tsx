import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { SignInIdentity } from '@domain/models/auth';
import { AppButton } from '@shared/components/AppButton';
import { colors, radii, spacing } from '@shared/theme/tokens';

interface SignedInSummaryCardProps {
  identity: SignInIdentity;
  onSignOut: () => void;
}

export function SignedInSummaryCard({ identity, onSignOut }: SignedInSummaryCardProps) {
  const isEmail = identity.method === 'email';
  const subtitle = isEmail
    ? 'Email ünvanınız təsdiqləndi. Məlumatları yoxlayın və yarışa başlayın.'
    : identity.method === 'qrlog'
      ? 'Məlumatlarınız QRLog-dan gəldi. Yoxlayın və yarışa başlayın.'
      : 'Lokal test profili aktivdir.';

  return (
    <View style={styles.wrap} testID="signed-in-summary">
      <View style={styles.badge}>
        <Text style={styles.badgeIcon}>✓</Text>
      </View>

      <Text style={styles.title}>
        {identity.method === 'qrlog' ? 'Xoş gəldiniz, dəyərli QRLog üzvü!' : 'Xoş gəldiniz!'}
      </Text>
      <Text style={styles.subtitle}>{subtitle}</Text>

      <View style={styles.infoBox}>
        <View style={styles.row}>
          <Text style={styles.rowLabel}>Ad və soyad</Text>
          <Text style={styles.rowValue}>{identity.fullName}</Text>
        </View>
        <View style={styles.divider} />
        <View style={styles.row}>
          <Text style={styles.rowLabel}>{isEmail ? 'Email' : 'Telefon nömrəsi'}</Text>
          <Text style={styles.rowValue}>
            {isEmail ? identity.email : identity.phoneNumber}
          </Text>
        </View>
      </View>

      <AppButton
        testID="sign-out-btn"
        title="Bu mən deyiləm — çıxış et"
        variant="ghost"
        onPress={onSignOut}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    gap: 12,
  },
  badge: {
    width: 56,
    height: 56,
    borderRadius: radii.pill,
    backgroundColor: 'rgba(61, 220, 151, 0.16)',
    borderWidth: 1,
    borderColor: colors.ok,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeIcon: {
    color: colors.ok,
    fontSize: 28,
    fontWeight: '900',
  },
  title: {
    color: colors.fg,
    fontSize: 21,
    fontWeight: '800',
    textAlign: 'center',
  },
  subtitle: {
    color: colors.fg2,
    fontSize: 14,
    lineHeight: 20,
    textAlign: 'center',
  },
  infoBox: {
    width: '100%',
    backgroundColor: colors.ink900,
    borderColor: colors.borderSubtle,
    borderWidth: 1,
    borderRadius: radii.md,
    overflow: 'hidden',
  },
  row: {
    paddingHorizontal: spacing.md,
    paddingVertical: 12,
    gap: 3,
  },
  divider: {
    height: 1,
    backgroundColor: colors.borderSubtle,
  },
  rowLabel: {
    color: colors.fg3,
    fontSize: 11,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  rowValue: {
    color: colors.fg,
    fontSize: 16,
    fontWeight: '700',
  },
});
