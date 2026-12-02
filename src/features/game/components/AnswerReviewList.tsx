import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { QuizAnswerReview } from '@domain/models/game';
import { colors, radii, spacing } from '@shared/theme/tokens';

interface AnswerReviewListProps {
  items: QuizAnswerReview[];
}

export function AnswerReviewList({ items }: AnswerReviewListProps) {
  if (items.length === 0) {
    return <Text style={styles.empty}>Cavab icmalı mövcud deyil.</Text>;
  }

  return (
    <View style={styles.list} testID="answer-review-list">
      {items.map((item) => {
        const statusLabel = item.isCorrect
          ? `+${item.points} xal`
          : item.timedOut
            ? 'Vaxt bitdi'
            : 'Səhv';
        const statusColor = item.isCorrect ? colors.ok : colors.bad;

        return (
          <View
            key={item.questionNumber}
            testID={`review-item-${item.questionNumber}`}
            style={[
              styles.card,
              {
                borderColor: item.isCorrect
                  ? 'rgba(61, 220, 151, 0.35)'
                  : 'rgba(255, 122, 138, 0.35)',
              },
            ]}
          >
            <View style={styles.headerRow}>
              <Text style={styles.number}>Sual {item.questionNumber}</Text>
              <View style={[styles.badge, { borderColor: statusColor }]}>
                <Text style={[styles.badgeText, { color: statusColor }]}>{statusLabel}</Text>
              </View>
            </View>

            <Text style={styles.questionText}>{item.text}</Text>

            {item.selectedOption && item.selectedAnswer ? (
              <Text style={styles.answerRow}>
                <Text style={styles.answerLabel}>Sizin cavabınız: </Text>
                <Text style={item.isCorrect ? styles.correctText : styles.wrongText}>
                  {item.selectedOption}) {item.selectedAnswer}
                </Text>
              </Text>
            ) : (
              <Text style={styles.wrongText}>Cavab seçilmədi (vaxt bitdi)</Text>
            )}

            {!item.isCorrect ? (
              <Text style={styles.answerRow}>
                <Text style={styles.answerLabel}>Düzgün cavab: </Text>
                <Text style={styles.correctText}>
                  {item.correctOption}) {item.correctAnswer}
                </Text>
              </Text>
            ) : null}

            {item.explanation ? (
              <Text style={styles.explanation}>{item.explanation}</Text>
            ) : null}
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  list: {
    gap: 10,
  },
  empty: {
    color: colors.fg2,
    fontSize: 14,
    textAlign: 'center',
    paddingVertical: spacing.md,
  },
  card: {
    backgroundColor: colors.ink900,
    borderWidth: 1,
    borderRadius: radii.md,
    padding: 13,
    gap: 6,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  number: {
    color: colors.fg3,
    fontSize: 12,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  badge: {
    borderWidth: 1,
    borderRadius: radii.pill,
    paddingHorizontal: 9,
    paddingVertical: 2,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '800',
  },
  questionText: {
    color: colors.fg,
    fontSize: 15,
    fontWeight: '700',
    lineHeight: 21,
  },
  answerRow: {
    fontSize: 14,
    lineHeight: 20,
  },
  answerLabel: {
    color: colors.fg3,
    fontWeight: '600',
  },
  correctText: {
    color: colors.ok,
    fontWeight: '700',
  },
  wrongText: {
    color: colors.bad,
    fontWeight: '700',
    fontSize: 14,
  },
  explanation: {
    color: colors.fg2,
    fontSize: 13,
    lineHeight: 19,
    marginTop: 2,
  },
});
