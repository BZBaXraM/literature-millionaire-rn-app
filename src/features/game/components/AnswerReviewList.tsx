import React from 'react';
import type { QuizAnswerReview } from '@domain/models/game';
import { Badge, BadgeText, Box, HStack, Text, VStack } from '@shared/ui';

interface AnswerReviewListProps {
  items: QuizAnswerReview[];
}

export function AnswerReviewList({ items }: AnswerReviewListProps) {
  if (items.length === 0) {
    return (
      <Text size="sm" muted className="text-center py-4">
        Cavab icmalı mövcud deyil.
      </Text>
    );
  }

  return (
    <VStack space="sm" testID="answer-review-list">
      {items.map((item) => {
        const statusLabel = item.isCorrect
          ? `+${item.points} xal`
          : item.timedOut
            ? 'Vaxt bitdi'
            : 'Səhv';

        return (
          <Box
            key={item.questionNumber}
            testID={`review-item-${item.questionNumber}`}
            className="flex-row rounded-2xl bg-background-50 border border-outline-200 overflow-hidden"
          >
            <Box
              className={`w-1.5 ${item.isCorrect ? 'bg-success-500' : 'bg-error-500'}`}
            />
            <VStack space="xs" className="flex-1 p-3.5">
              <HStack className="items-center justify-between gap-2">
                <Text size="2xs" bold className="uppercase tracking-widest text-typography-400">
                  Sual {item.questionNumber}
                </Text>
                <Badge
                  action={item.isCorrect ? 'success' : item.timedOut ? 'warning' : 'error'}
                  variant="outline"
                  size="sm"
                >
                  <BadgeText>{statusLabel}</BadgeText>
                </Badge>
              </HStack>

              <Text size="sm" bold className="text-typography-950 leading-5">
                {item.text}
              </Text>

              {item.selectedOption && item.selectedAnswer ? (
                <Text size="xs" className="leading-5">
                  <Text size="xs" muted>
                    Sizin cavabınız:{' '}
                  </Text>
                  <Text
                    size="xs"
                    bold
                    className={item.isCorrect ? 'text-success-600' : 'text-error-600'}
                  >
                    {item.selectedOption}) {item.selectedAnswer}
                  </Text>
                </Text>
              ) : (
                <Text size="xs" bold className="text-error-600">
                  Cavab seçilmədi (vaxt bitdi)
                </Text>
              )}

              {!item.isCorrect ? (
                <Text size="xs" className="leading-5">
                  <Text size="xs" muted>
                    Düzgün cavab:{' '}
                  </Text>
                  <Text size="xs" bold className="text-success-600">
                    {item.correctOption}) {item.correctAnswer}
                  </Text>
                </Text>
              ) : null}

              {item.explanation ? (
                <Box className="mt-1 rounded-xl bg-background-0 border border-outline-100 px-3 py-2">
                  <Text size="xs" className="text-typography-600 leading-5">
                    {item.explanation}
                  </Text>
                </Box>
              ) : null}
            </VStack>
          </Box>
        );
      })}
    </VStack>
  );
}
