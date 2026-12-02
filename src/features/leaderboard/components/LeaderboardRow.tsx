import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { LeaderboardEntry } from '@domain/models/leaderboard';
import { formatDuration } from '@domain/rules/formatting';
import { colors, radii } from '@shared/theme/tokens';

interface LeaderboardRowProps {
  entry: LeaderboardEntry;
}

export function LeaderboardRow({ entry }: LeaderboardRowProps) {
  const isTopThree = entry.rank <= 3;

  return (
    <View
      testID={`leaderboard-row-${entry.rank}`}
      style={[styles.row, entry.rank === 1 && styles.rowFirst]}
    >
      <View
        style={[
          styles.rankBadge,
          entry.rank === 1
            ? styles.rankGold
            : entry.rank === 2
              ? styles.rankSilver
              : entry.rank === 3
                ? styles.rankBronze
                : undefined,
        ]}
      >
        <Text style={[styles.rankText, isTopThree && styles.rankTextDark]}>{entry.rank}</Text>
      </View>

      <View style={styles.mainCol}>
        <Text style={styles.name} numberOfLines={1}>
          {entry.displayName}
        </Text>
        <Text style={styles.meta}>
          {entry.correctAnswers}/{entry.totalQuestions} düzgün · {formatDuration(entry.durationSeconds)}
        </Text>
      </View>

      <Text style={styles.points}>
        {entry.pointsEarned}/{entry.maxPoints} xal
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.ink900,
    borderColor: colors.borderSubtle,
    borderWidth: 1,
    borderRadius: radii.md,
    paddingHorizontal: 13,
    paddingVertical: 11,
  },
  rowFirst: {
    backgroundColor: 'rgba(255, 201, 61, 0.1)',
    borderColor: 'rgba(255, 201, 61, 0.45)',
  },
  rankBadge: {
    width: 34,
    height: 34,
    borderRadius: radii.pill,
    backgroundColor: colors.ink700,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rankGold: {
    backgroundColor: '#ffc93d',
  },
  rankSilver: {
    backgroundColor: '#cfd7e6',
  },
  rankBronze: {
    backgroundColor: '#e5a777',
  },
  rankText: {
    color: colors.fg,
    fontSize: 14,
    fontWeight: '900',
  },
  rankTextDark: {
    color: '#201300',
  },
  mainCol: {
    flex: 1,
    gap: 2,
  },
  name: {
    color: colors.fg,
    fontSize: 15,
    fontWeight: '700',
  },
  meta: {
    color: colors.fg3,
    fontSize: 12,
    fontWeight: '600',
  },
  points: {
    color: colors.sun,
    fontSize: 14,
    fontWeight: '900',
    fontVariant: ['tabular-nums'],
  },
});
