import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { LeaderboardEntry } from '@domain/models/leaderboard';
import { colors, radii } from '@shared/theme/tokens';

const PODIUM_CONFIG = {
  1: { height: 92, bg: '#ffc93d', fg: '#3a2600' },
  2: { height: 66, bg: '#cfd7e6', fg: '#22283a' },
  3: { height: 50, bg: '#e5a777', fg: '#3a1d0b' },
} as const;

interface PodiumProps {
  entries: LeaderboardEntry[];
}

export function Podium({ entries }: PodiumProps) {
  const byRank = (rank: number) => entries.find((e) => e.rank === rank);
  const columns = [2, 1, 3]
    .map(byRank)
    .filter((entry): entry is LeaderboardEntry => Boolean(entry && entry.rank <= 3));

  if (columns.length === 0) {
    return null;
  }

  return (
    <View style={styles.row} testID="leaderboard-podium">
      {columns.map((entry) => {
        const cfg = PODIUM_CONFIG[entry.rank as 1 | 2 | 3];
        return (
          <View key={entry.rank} style={styles.col}>
            {entry.rank === 1 ? <Text style={styles.crown}>🏆</Text> : null}
            <Text style={styles.name} numberOfLines={1}>
              {entry.displayName}
            </Text>
            <Text style={styles.points}>{entry.pointsEarned} xal</Text>
            <View
              style={[
                styles.pillar,
                { height: cfg.height, backgroundColor: cfg.bg },
              ]}
            >
              <Text style={[styles.rankNum, { color: cfg.fg }]}>{entry.rank}</Text>
            </View>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'center',
    gap: 10,
    paddingTop: 10,
  },
  col: {
    flex: 1,
    alignItems: 'center',
    gap: 4,
  },
  crown: {
    fontSize: 22,
  },
  name: {
    color: colors.fg,
    fontSize: 13,
    fontWeight: '800',
    textAlign: 'center',
  },
  points: {
    color: colors.sun,
    fontSize: 12,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
  },
  pillar: {
    width: '100%',
    borderTopLeftRadius: radii.md,
    borderTopRightRadius: radii.md,
    alignItems: 'center',
    paddingTop: 10,
    marginTop: 4,
  },
  rankNum: {
    fontSize: 22,
    fontWeight: '900',
  },
});
