import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import {
  ANSWER_OPTIONS,
  type AnswerOption,
  type GameQuestion,
} from '@domain/models/game';
import { formatDifficultyLabel, optionText } from '@domain/rules/formatting';
import { AppCard } from '@shared/components/AppCard';
import { AppImage } from '@shared/components/AppImage';
import { OptionShapeIcon } from '@shared/components/OptionShapeIcon';
import { colors, radii, spacing } from '@shared/theme/tokens';

const OPTION_COLORS: Record<AnswerOption, string> = {
  A: colors.optA,
  B: colors.optB,
  C: colors.optC,
  D: colors.optD,
};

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
  const hasImage = typeof question.imageUrl === 'string' && question.imageUrl.trim().length > 0;
  const isLongText = question.text.length > 100;

  return (
    <View style={styles.wrap}>
      <AppCard style={styles.questionBox}>
        <View style={styles.metaRow}>
          {question.category ? (
            <View style={styles.metaPill}>
              <Text style={styles.metaPillText}>{question.category}</Text>
            </View>
          ) : null}
          <View style={styles.difficultyPill}>
            <Text style={styles.difficultyText}>
              {formatDifficultyLabel(question.difficulty)}
            </Text>
          </View>
        </View>

        {hasImage ? (
          <AppImage
            relativeUrl={question.imageUrl}
            alt={question.imageAltText ?? question.text}
            contentFit="contain"
            style={styles.questionImage}
          />
        ) : null}

        <Text
          testID="question-text"
          style={[styles.questionText, isLongText && styles.questionTextCompact]}
        >
          {question.text}
        </Text>
      </AppCard>

      <View style={styles.optionsGrid}>
        {ANSWER_OPTIONS.map((letter) => {
          const isSelected = selectedOption === letter;
          const isDimmed = disabled && !isSelected;
          const tileColor = OPTION_COLORS[letter];

          return (
            <Pressable
              key={letter}
              testID={`answer-option-${letter}`}
              accessibilityRole="button"
              accessibilityState={{ disabled, selected: isSelected }}
              disabled={disabled}
              onPress={() => onSelect(letter)}
              style={({ pressed }) => [
                styles.optionTile,
                { backgroundColor: tileColor },
                isSelected && styles.optionSelected,
                isDimmed && styles.optionDimmed,
                pressed && !disabled && styles.optionPressed,
              ]}
            >
              <View style={styles.optionBadge}>
                <OptionShapeIcon option={letter} size={14} />
                <Text style={styles.optionLetter}>{letter}</Text>
              </View>
              <Text style={styles.optionLabel}>{optionText(question, letter)}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: spacing.md,
  },
  questionBox: {
    gap: 12,
    padding: spacing.md,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 8,
  },
  metaPill: {
    backgroundColor: colors.surfaceSoft,
    borderColor: colors.borderSubtle,
    borderWidth: 1,
    borderRadius: radii.pill,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  metaPillText: {
    color: colors.fg2,
    fontSize: 12,
    fontWeight: '700',
  },
  difficultyPill: {
    backgroundColor: 'rgba(109, 84, 240, 0.24)',
    borderColor: 'rgba(179, 163, 255, 0.45)',
    borderWidth: 1,
    borderRadius: radii.pill,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  difficultyText: {
    color: colors.brandSoft,
    fontSize: 12,
    fontWeight: '800',
  },
  questionImage: {
    width: '100%',
    height: 185,
    borderRadius: radii.md,
    backgroundColor: colors.ink900,
  },
  questionText: {
    color: colors.fg,
    fontSize: 20,
    fontWeight: '800',
    lineHeight: 27,
  },
  questionTextCompact: {
    fontSize: 17,
    lineHeight: 24,
  },
  optionsGrid: {
    gap: 10,
  },
  optionTile: {
    minHeight: 62,
    borderRadius: radii.md,
    paddingHorizontal: 14,
    paddingVertical: 13,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.16)',
  },
  optionSelected: {
    borderColor: colors.sun,
    borderWidth: 3,
  },
  optionDimmed: {
    opacity: 0.42,
  },
  optionPressed: {
    transform: [{ scale: 0.985 }],
  },
  optionBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(10, 7, 32, 0.36)',
    borderRadius: radii.sm,
    paddingHorizontal: 9,
    paddingVertical: 6,
  },
  optionLetter: {
    color: colors.white,
    fontSize: 15,
    fontWeight: '900',
  },
  optionLabel: {
    color: colors.white,
    fontSize: 16,
    fontWeight: '700',
    flex: 1,
    lineHeight: 22,
  },
});
