import React from 'react';
import type { Leaderboard } from '@domain/models/leaderboard';
import { AppButton } from '@shared/components/AppButton';
import { Box, Center, HStack, Spinner, Text, VStack } from '@shared/ui';

interface TopFivePreviewProps {
  data: Leaderboard | undefined;
  isLoading: boolean;
  isError: boolean;
  onRetry: () => void;
}

export function TopFivePreview({ data, isLoading, isError, onRetry }: TopFivePreviewProps) {
  if (isLoading) {
    return (
      <Center className="py-6 gap-2.5">
        <Spinner />
        <Text size="sm" muted>
          Lider cədvəli yüklənir…
        </Text>
      </Center>
    );
  }

  if (isError) {
    return (
      <Center className="py-6 gap-3">
        <Text size="sm" bold className="text-error-600 text-center">
          Lider cədvəlini yükləmək mümkün olmadı
        </Text>
        <AppButton title="Yenidən yoxla" variant="secondary" size="sm" onPress={onRetry} />
      </Center>
    );
  }

  if (!data || data.entries.length === 0) {
    return (
      <Text size="sm" muted className="text-center py-5">
        Hələ tamamlanmış nəticə yoxdur
      </Text>
    );
  }

  return (
    <VStack space="sm" testID="top-five-preview">
      {data.entries.map((entry) => {
        const isFirst = entry.rank === 1;
        return (
          <HStack
            key={entry.rank}
            space="sm"
            className={`items-center rounded-2xl px-3.5 py-3 border ${
              isFirst
                ? 'bg-primary-50 border-primary-200'
                : 'bg-background-50 border-outline-200'
            }`}
          >
            <Center
              className={`w-8 h-8 rounded-full ${
                isFirst ? 'bg-primary-600' : 'bg-background-200'
              }`}
            >
              <Text
                size="xs"
                bold
                className={isFirst ? 'text-typography-0' : 'text-typography-700'}
              >
                {entry.rank}
              </Text>
            </Center>

            <Text
              size="sm"
              semibold
              className="flex-1 text-typography-900"
              numberOfLines={1}
            >
              {entry.displayName}
            </Text>

            <Box className="items-end">
              <Text
                size="sm"
                bold
                className="text-primary-600"
                style={{ fontVariant: ['tabular-nums'] }}
              >
                {entry.pointsEarned}/{entry.maxPoints} xal
              </Text>
              <Text size="xs" muted>
                {entry.correctAnswers}/{entry.totalQuestions} düzgün
              </Text>
            </Box>
          </HStack>
        );
      })}
    </VStack>
  );
}
