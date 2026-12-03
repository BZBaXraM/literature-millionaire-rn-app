import React from 'react';
import { Check } from 'lucide-react-native';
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
      <Card variant="elevated" size="lg" className="gap-4">
        <HStack space="sm" className="items-center justify-between flex-wrap">
          {question.category ? (
            <Badge action="muted" variant="solid" size="sm">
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
          <Box className="rounded-[18px] overflow-hidden bg-background-100">
            <AppImage
              relativeUrl={question.imageUrl}
              alt={question.imageAltText ?? question.text}
              contentFit="contain"
              style={{ width: '100%', height: 196 }}
            />
          </Box>
        ) : null}

        <Heading
          testID="question-text"
          size={isLongText ? 'md' : 'lg'}
          className="text-typography-950 font-medium leading-7"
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
              className={`min-h-[64px] rounded-[20px] px-4 py-3.5 flex-row items-center gap-3.5 ${
                isSelected
                  ? 'bg-primary-600'
                  : 'bg-background-0 border border-outline-100'
              } ${isDimmed ? 'opacity-40' : 'opacity-100'} active:opacity-85`}
            >
              <Center
                className={`w-10 h-10 rounded-full ${
                  isSelected ? 'bg-background-50' : 'bg-background-100'
                }`}
              >
                <Text
                  size="sm"
                  semibold
                  className={isSelected ? 'text-typography-950' : 'text-typography-700'}
                >
                  {letter}
                </Text>
              </Center>

              <Text
                size="md"
                semibold={isSelected}
                className={`flex-1 leading-6 ${
                  isSelected ? 'text-typography-0' : 'text-typography-950'
                }`}
              >
                {optionText(question, letter)}
              </Text>

              {isSelected ? (
                <Center
                  className="w-7 h-7 rounded-full"
                  style={{ backgroundColor: 'rgba(13,13,15,0.12)' }}
                >
                  <Check size={15} color={palette.onPrimary} strokeWidth={2.5} />
                </Center>
              ) : null}
            </Pressable>
          );
        })}
      </VStack>
    </VStack>
  );
}
