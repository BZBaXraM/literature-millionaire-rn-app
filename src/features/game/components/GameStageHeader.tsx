import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, radii, spacing } from '@shared/theme/tokens';

interface GameStageHeaderProps {
  quizTitle: string;
  questionNumber: number;
  totalQuestions: number;
  remainingSeconds: number;
  progress: number;
  isUrgent: boolean;
  onRequestQuit: () => void;
}

export function GameStageHeader({
  quizTitle,
  questionNumber,
  totalQuestions,
  remainingSeconds,
  progress,
  isUrgent,
  onRequestQuit,
}: GameStageHeaderProps) {
  const timerColor = isUrgent ? colors.bad : colors.sun;

  return (
    <View style={styles.wrap}>
      <View style={styles.topRow}>
        <View style={styles.leftCol}>
          <Text style={styles.quizTitle} numberOfLines={1}>
            {quizTitle}
          </Text>
          <View style={styles.questionPill}>
            <Text style={styles.questionPillText}>
              Sual {questionNumber} / {totalQuestions}
            </Text>
          </View>
        </View>

        <View style={styles.rightCol}>
          <View style={[styles.timerPill, isUrgent && styles.timerPillUrgent]}>
            <Text style={[styles.timerText, { color: timerColor }]}>
              {remainingSeconds} san.
            </Text>
          </View>
          <Pressable
            testID="quit-game-btn"
            accessibilityRole="button"
            onPress={onRequestQuit}
            style={styles.quitBtn}
          >
            <Text style={styles.quitText}>✕</Text>
          </Pressable>
        </View>
      </View>

      <View style={styles.track}>
        <View
          style={[
            styles.bar,
            {
              width: `${Math.round(progress * 100)}%`,
              backgroundColor: timerColor,
            },
          ]}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: 10,
    paddingBottom: spacing.xs,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  leftCol: {
    flex: 1,
    gap: 5,
  },
  quizTitle: {
    color: colors.fg2,
    fontSize: 13,
    fontWeight: '700',
  },
  questionPill: {
    alignSelf: 'flex-start',
    backgroundColor: colors.brand,
    borderRadius: radii.pill,
    paddingHorizontal: 12,
    paddingVertical: 5,
  },
  questionPillText: {
    color: colors.white,
    fontSize: 13,
    fontWeight: '800',
  },
  rightCol: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  timerPill: {
    backgroundColor: colors.ink800,
    borderColor: 'rgba(255, 201, 61, 0.5)',
    borderWidth: 1.5,
    borderRadius: radii.pill,
    paddingHorizontal: 14,
    paddingVertical: 7,
    minWidth: 78,
    alignItems: 'center',
  },
  timerPillUrgent: {
    backgroundColor: 'rgba(255, 122, 138, 0.16)',
    borderColor: colors.bad,
  },
  timerText: {
    fontSize: 16,
    fontWeight: '900',
    fontVariant: ['tabular-nums'],
  },
  quitBtn: {
    width: 38,
    height: 38,
    borderRadius: radii.pill,
    backgroundColor: colors.surfaceSoft,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quitText: {
    color: colors.fg2,
    fontSize: 16,
    fontWeight: '800',
  },
  track: {
    height: 7,
    borderRadius: radii.pill,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    overflow: 'hidden',
  },
  bar: {
    height: '100%',
    borderRadius: radii.pill,
  },
});
