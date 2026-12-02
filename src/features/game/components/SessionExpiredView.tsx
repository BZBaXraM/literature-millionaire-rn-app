import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { AppButton } from '@shared/components/AppButton';
import { AppCard } from '@shared/components/AppCard';
import { colors, spacing } from '@shared/theme/tokens';

interface SessionExpiredViewProps {
  message: string;
  onGoHome: () => void;
  onRetryCategory?: () => void;
}

export function SessionExpiredView({
  message,
  onGoHome,
  onRetryCategory,
}: SessionExpiredViewProps) {
  return (
    <View style={styles.wrap} testID="session-expired-view">
      <AppCard style={styles.card}>
        <Text style={styles.icon}>⏱</Text>
        <Text style={styles.title}>Sessiya bitdi</Text>
        <Text style={styles.message}>{message}</Text>
        <View style={styles.actions}>
          {onRetryCategory ? (
            <AppButton title="Yenidən başla" variant="primary" onPress={onRetryCategory} />
          ) : null}
          <AppButton title="Ana səhifə" variant="secondary" onPress={onGoHome} />
        </View>
      </AppCard>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: spacing.md,
  },
  card: {
    alignItems: 'center',
    paddingVertical: spacing.xl,
    gap: 12,
  },
  icon: {
    fontSize: 42,
  },
  title: {
    color: colors.fg,
    fontSize: 23,
    fontWeight: '900',
    textAlign: 'center',
  },
  message: {
    color: colors.fg2,
    fontSize: 15,
    lineHeight: 22,
    textAlign: 'center',
  },
  actions: {
    width: '100%',
    gap: 10,
    marginTop: 8,
  },
});
