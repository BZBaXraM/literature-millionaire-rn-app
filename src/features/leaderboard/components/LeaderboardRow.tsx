import React from 'react';
import { Clock } from 'lucide-react-native';
import type { LeaderboardEntry } from '@domain/models/leaderboard';
import { formatDuration } from '@domain/rules/formatting';
import { useAppPalette } from '@shared/theme/useAppPalette';
import { Center, HStack, Text, VStack } from '@shared/ui';

interface LeaderboardRowProps {
  entry: LeaderboardEntry;
}

export function LeaderboardRow({ entry }: LeaderboardRowProps) {
  const palette = useAppPalette();
  const isFirst = entry.rank === 1;
  const isTopThree = entry.rank <= 3;

  return (
    <HStack
      testID={`leaderboard-row-${entry.rank}`}
      space="md"
      className="items-center rounded-[16px] px-4 py-3.5 bg-background-0 border border-outline-100"
    >
      <Center
        className={`w-11 h-11 rounded-full ${
          isFirst
            ? 'bg-primary-600'
            : isTopThree
              ? 'bg-secondary-50 border border-secondary-100'
              : 'bg-background-100'
        }`}
      >
        <Text
          size="sm"
          semibold
          className={
            isFirst
              ? 'text-typography-0'
              : isTopThree
                ? 'text-secondary-400'
                : 'text-typography-600'
          }
          style={{ fontVariant: ['tabular-nums'] }}
        >
          {entry.rank}
        </Text>
      </Center>

      <VStack className="flex-1 gap-0.5">
        <Text size="md" semibold className="text-typography-950" numberOfLines={1}>
          {entry.displayName}
        </Text>
        <HStack space="xs" className="items-center">
          <Text size="xs" muted>
            {entry.correctAnswers}/{entry.totalQuestions} düzgün
          </Text>
          <Text size="xs" muted>
            ·
          </Text>
          <Clock size={11} color={palette.textMuted} />
          <Text size="xs" muted>
            {formatDuration(entry.durationSeconds)}
          </Text>
        </HStack>
      </VStack>

      <Text
        size="sm"
        semibold
        className={isFirst ? 'text-secondary-400' : 'text-typography-900'}
        style={{ fontVariant: ['tabular-nums'] }}
      >
        {entry.pointsEarned}/{entry.maxPoints} xal
      </Text>
    </HStack>
  );
}
