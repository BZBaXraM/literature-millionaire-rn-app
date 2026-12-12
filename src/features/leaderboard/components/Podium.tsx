import React from 'react';
import { Crown } from 'lucide-react-native';
import type { LeaderboardEntry } from '@domain/models/leaderboard';
import { useAppPalette } from '@shared/theme/useAppPalette';
import { Avatar, AvatarFallbackText, HStack, Text, VStack } from '@shared/ui';
import { getInitials } from '@shared/utils/initials';

interface PodiumProps {
  entries: LeaderboardEntry[];
}

export function Podium({ entries }: PodiumProps) {
  const palette = useAppPalette();
  const byRank = (rank: number) => entries.find((e) => e.rank === rank);
  const columns = [2, 1, 3]
    .map(byRank)
    .filter((entry): entry is LeaderboardEntry => Boolean(entry && entry.rank <= 3));

  if (columns.length === 0) {
    return null;
  }

  return (
    <HStack
      space="sm"
      className="items-end justify-center pt-1 w-full"
      testID="leaderboard-podium"
    >
      {columns.map((entry) => {
        const isFirst = entry.rank === 1;
        return (
          <VStack
            key={entry.rank}
            className={`flex-1 items-center rounded-[18px] px-2.5 border ${
              isFirst
                ? 'bg-background-0 py-5'
                : 'bg-background-0 border-outline-100 py-3.5'
            }`}
            style={
              isFirst
                ? { borderColor: palette.accent }
                : undefined
            }
            space="xs"
          >
            {isFirst ? (
              <Crown size={17} color={palette.accent} strokeWidth={2} />
            ) : (
              <Text size="2xs" semibold muted>
                #{entry.rank}
              </Text>
            )}

            <Avatar
              size={isFirst ? 'md' : 'sm'}
              className={isFirst ? 'bg-primary-600 border-0' : 'bg-background-100'}
            >
              <AvatarFallbackText
                className={isFirst ? 'text-typography-0' : 'text-typography-900'}
              >
                {getInitials(entry.displayName)}
              </AvatarFallbackText>
            </Avatar>

            <Text
              size="xs"
              semibold
              className="text-typography-950 text-center"
              numberOfLines={1}
            >
              {entry.displayName}
            </Text>

            <Text
              size="xs"
              semibold
              style={{
                color: isFirst ? palette.accent : palette.textSecondary,
                fontVariant: ['tabular-nums'],
              }}
            >
              {entry.pointsEarned} xal
            </Text>
          </VStack>
        );
      })}
    </HStack>
  );
}
