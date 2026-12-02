import React from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import type { Leaderboard } from '@domain/models/leaderboard';
import { AppButton } from '@shared/components/AppButton';
import { colors, radii, spacing } from '@shared/theme/tokens';

interface TopFivePreviewProps {
  data: Leaderboard | undefined;
  isLoading: boolean;
  isError: boolean;
  onRetry: () => void;
}

export function TopFivePreview({ data, isLoading, isError, onRetry }: TopFivePreviewProps) {
  if (isLoading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={colors.sun} />
        <Text style={styles.muted}>Lider cədvəli yüklənir…</Text>
      </View>
    );
  }

  if (isError) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorText}>Lider cədvəlini yükləmək mümkün olmadı</Text>
        <AppButton title="Yenidən yoxla" variant="secondary" onPress={onRetry} />
      </View>
    );
  }

  if (!data || data.entries.length === 0) {
    return <Text style={styles.muted}>Hələ tamamlanmış nəticə yoxdur</Text>;
  }

  return (
    <View style={styles.list} testID="top-five-preview">
      {data.entries.map((entry) => (
        <View
          key={entry.rank}
          style={[styles.row, entry.rank === 1 && styles.rowFirst]}
        >
          <View style={[styles.rankBadge, entry.rank === 1 && styles.rankBadgeFirst]}>
            <Text style={[styles.rankText, entry.rank === 1 && styles.rankTextFirst]}>
              {entry.rank}
            </Text>
          </View>
          <Text style={styles.name} numberOfLines={1}>
            {entry.displayName}
          </Text>
          <View style={styles.scoreCol}>
            <Text style={styles.points}>
              {entry.pointsEarned}/{entry.maxPoints} xal
            </Text>
            <Text style={styles.correct}>
              {entry.correctAnswers}/{entry.totalQuestions} düzgün
            </Text>
          </View>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  center: {
    alignItems: 'center',
    paddingVertical: spacing.lg,
    gap: 10,
  },
  muted: {
    color: colors.fg2,
    fontSize: 14,
    textAlign: 'center',
    paddingVertical: spacing.md,
  },
  errorText: {
    color: colors.bad,
    fontSize: 14,
    fontWeight: '700',
    textAlign: 'center',
  },
  list: {
    gap: 8,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: colors.ink900,
    borderColor: colors.borderSubtle,
    borderWidth: 1,
    borderRadius: radii.md,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  rowFirst: {
    backgroundColor: 'rgba(255, 201, 61, 0.1)',
    borderColor: 'rgba(255, 201, 61, 0.4)',
  },
  rankBadge: {
    width: 32,
    height: 32,
    borderRadius: radii.pill,
    backgroundColor: colors.ink700,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rankBadgeFirst: {
    backgroundColor: colors.sun,
  },
  rankText: {
    color: colors.fg,
    fontSize: 14,
    fontWeight: '900',
  },
  rankTextFirst: {
    color: colors.sunInk,
  },
  name: {
    color: colors.fg,
    fontSize: 15,
    fontWeight: '700',
    flex: 1,
  },
  scoreCol: {
    alignItems: 'flex-end',
  },
  points: {
    color: colors.sun,
    fontSize: 14,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
  },
  correct: {
    color: colors.fg3,
    fontSize: 12,
    fontWeight: '600',
  },
});
