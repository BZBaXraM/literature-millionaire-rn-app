import React from 'react';
import { Crown } from 'lucide-react-native';
import type { LeaderboardEntry } from '@domain/models/leaderboard';
import { useAppPalette } from '@shared/theme/useAppPalette';
import { Avatar, AvatarFallbackText, Badge, BadgeText, HStack, Text, VStack } from '@shared/ui';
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
      className="items-end justify-center pt-2 w-full"
      testID="leaderboard-podium"
    >
      {columns.map((entry) => {
        const isFirst = entry.rank === 1;
        const badgeAction =
          entry.rank === 1 ? 'primary' : entry.rank === 2 ? 'secondary' : 'muted';

        return (
          <VStack
            key={entry.rank}
            className={`flex-1 items-center rounded-2xl border px-2.5 ${
              isFirst
                ? 'bg-primary-50 border-primary-200 py-4'
                : 'bg-background-50 border-outline-200 py-3'
            }`}
            space="xs"
          >
            {isFirst ? (
              <Crown size={18} color={palette.primary} strokeWidth={2.3} />
            ) : null}

            <Avatar
              size={isFirst ? 'md' : 'sm'}
              className={isFirst ? 'bg-primary-600' : 'bg-background-200'}
            >
              <AvatarFallbackText
                className={isFirst ? 'text-typography-0' : 'text-typography-700'}
              >
                {getInitials(entry.displayName)}
              </AvatarFallbackText>
            </Avatar>

            <Badge action={badgeAction} variant="outline" size="sm" className="self-center">
              <BadgeText>#{entry.rank}</BadgeText>
            </Badge>

            <Text
              size="xs"
              bold
              className="text-typography-950 text-center"
              numberOfLines={1}
            >
              {entry.displayName}
            </Text>

            <Text
              size="xs"
              bold
              className={isFirst ? 'text-primary-600' : 'text-typography-600'}
              style={{ fontVariant: ['tabular-nums'] }}
            >
              {entry.pointsEarned} xal
            </Text>
          </VStack>
        );
      })}
    </HStack>
  );
}
