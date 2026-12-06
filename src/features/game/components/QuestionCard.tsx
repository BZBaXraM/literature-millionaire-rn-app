import React, { useState } from 'react';
import { type LayoutChangeEvent } from 'react-native';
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

const IMAGE_PLACEHOLDER_HEIGHT = 196;
const IMAGE_MAX_HEIGHT = 240;

export function QuestionCard({
  question,
  disabled,
  selectedOption = null,
  onSelect,
}: QuestionCardProps) {
  const palette = useAppPalette();
  const imageUrl =
    typeof question.imageUrl === 'string' && question.imageUrl.trim().length > 0
      ? question.imageUrl
      : null;
  const isLongText = question.text.length > 100;

  const [availableWidth, setAvailableWidth] = useState(0);
  const [loadedImage, setLoadedImage] = useState<{ url: string; ratio: number } | null>(null);

  const imageRatio =
    loadedImage && loadedImage.url === imageUrl ? loadedImage.ratio : null;
  const imageHeight =
    imageRatio && availableWidth > 0
      ? Math.min(availableWidth / imageRatio, IMAGE_MAX_HEIGHT)
      : IMAGE_PLACEHOLDER_HEIGHT;

  const handleImageLayout = (event: LayoutChangeEvent) => {
    setAvailableWidth(event.nativeEvent.layout.width);
  };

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

        {imageUrl ? (
          <Box className="w-full" onLayout={handleImageLayout}>
            <Box
              className="rounded-[18px] overflow-hidden bg-background-100 self-center"
              style={{
                height: imageHeight,
                width: imageRatio ? imageHeight * imageRatio : '100%',
              }}
            >
              <AppImage
                relativeUrl={imageUrl}
                alt={question.imageAltText ?? question.text}
                contentFit="contain"
                onLoad={(event) => {
                  const { width, height } = event.source;
                  if (width > 0 && height > 0) {
                    setLoadedImage({ url: imageUrl, ratio: width / height });
                  }
                }}
                style={{ width: '100%', height: '100%' }}
              />
            </Box>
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
              android_ripple={{ color: isSelected ? palette.primaryBorder : palette.border }}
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
