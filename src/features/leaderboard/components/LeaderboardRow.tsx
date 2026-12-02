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
      className={`items-center rounded-2xl px-3.5 py-3 border ${
        isFirst
          ? 'bg-primary-50 border-primary-200'
          : 'bg-background-0 border-outline-200'
      }`}
    >
      <Center
        className={`w-9 h-9 rounded-xl ${
          isFirst
            ? 'bg-primary-600'
            : isTopThree
              ? 'bg-secondary-50 border border-secondary-100'
              : 'bg-background-100'
        }`}
      >
        <Text
          size="sm"
          bold
          className={
            isFirst
              ? 'text-typography-0'
              : isTopThree
                ? 'text-secondary-600'
                : 'text-typography-600'
          }
        >
          {entry.rank}
        </Text>
      </Center>

      <VStack className="flex-1 gap-0.5">
        <Text size="sm" bold className="text-typography-950" numberOfLines={1}>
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
        bold
        className={isFirst ? 'text-primary-600' : 'text-typography-900'}
        style={{ fontVariant: ['tabular-nums'] }}
      >
        {entry.pointsEarned}/{entry.maxPoints} xal
      </Text>
    </HStack>
  );
}
