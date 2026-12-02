import React from 'react';
import { CheckCircle2 } from 'lucide-react-native';
import {
  ANSWER_OPTIONS,
  type AnswerOption,
  type GameQuestion,
} from '@domain/models/game';
import { formatDifficultyLabel, optionText } from '@domain/rules/formatting';
import { AppImage } from '@shared/components/AppImage';
import { useAppPalette } from '@shared/theme/useAppPalette';
import { Badge, BadgeText, Box, Card, Center, Heading, HStack, Pressable, Text, VStack } from '@shared/ui';

interface QuestionCardProps {
  question: GameQuestion;
  disabled: boolean;
  selectedOption?: AnswerOption | null;
  onSelect: (option: AnswerOption) => void;
}

export function QuestionCard({
  question,
  disabled,
  selectedOption = null,
  onSelect,
}: QuestionCardProps) {
  const palette = useAppPalette();
  const hasImage = typeof question.imageUrl === 'string' && question.imageUrl.trim().length > 0;
  const isLongText = question.text.length > 100;

  return (
    <VStack space="lg">
      <Card variant="elevated" size="lg" className="gap-3.5">
        <HStack space="sm" className="items-center justify-between flex-wrap">
          {question.category ? (
            <Badge action="muted" variant="outline" size="sm">
              <BadgeText>{question.category}</BadgeText>
            </Badge>
          ) : (
            <Box />
          )}
          <Badge action="secondary" variant="outline" size="sm">
            <BadgeText>{formatDifficultyLabel(question.difficulty)}</BadgeText>
          </Badge>
        </HStack>

        {hasImage ? (
          <Box className="rounded-2xl overflow-hidden bg-background-100 border border-outline-100">
            <AppImage
              relativeUrl={question.imageUrl}
              alt={question.imageAltText ?? question.text}
              contentFit="contain"
              style={{ width: '100%', height: 190 }}
            />
          </Box>
        ) : null}

        <Heading
          testID="question-text"
          size={isLongText ? 'md' : 'lg'}
          className="text-typography-950 leading-7"
        >
          {question.text}
        </Heading>
      </Card>

      <VStack space="sm">
        {ANSWER_OPTIONS.map((letter) => {
          const isSelected = selectedOption === letter;
          const isDimmed = disabled && !isSelected;

          return (
            <Pressable
              key={letter}
              testID={`answer-option-${letter}`}
              accessibilityRole="button"
              accessibilityState={{ disabled, selected: isSelected }}
              disabled={disabled}
              onPress={() => onSelect(letter)}
              className={`min-h-[62px] rounded-2xl px-4 py-3.5 flex-row items-center gap-3.5 border ${
                isSelected
                  ? 'bg-primary-50 border-primary-500 border-2'
                  : 'bg-background-0 border-outline-200'
              } ${isDimmed ? 'opacity-45' : 'opacity-100'} active:scale-[0.99]`}
            >
              <Center
                className={`w-9 h-9 rounded-xl ${
                  isSelected
                    ? 'bg-primary-600'
                    : 'bg-background-100 border border-outline-200'
                }`}
              >
                <Text
                  size="sm"
                  bold
                  className={isSelected ? 'text-typography-0' : 'text-typography-700'}
                >
                  {letter}
                </Text>
              </Center>

              <Text
                size="md"
                semibold
                className={`flex-1 leading-6 ${
                  isSelected ? 'text-primary-700' : 'text-typography-900'
                }`}
              >
                {optionText(question, letter)}
              </Text>

              {isSelected ? (
                <CheckCircle2 size={20} color={palette.primary} strokeWidth={2.4} />
              ) : null}
            </Pressable>
          );
        })}
      </VStack>
    </VStack>
  );
}
