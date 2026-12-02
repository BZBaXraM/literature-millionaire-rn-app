import React, { useCallback, useEffect, useRef } from 'react';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Redirect, useRouter } from 'expo-router';
import { useAuthStore } from '@application/stores/useAuthStore';
import { useGameStore } from '@application/stores/useGameStore';
import { handleTimeoutUseCase } from '@application/useCases/handleTimeoutUseCase';
import {
  advanceAfterAnswerUseCase,
  submitAnswerUseCase,
} from '@application/useCases/submitAnswerUseCase';
import type { AnswerOption, AnswerResult } from '@domain/models/game';
import { useContainer } from '@infrastructure/di/container';
import { SafeScreen } from '@shared/components/SafeScreen';
import { colors, radii, spacing } from '@shared/theme/tokens';
import { GameStageHeader } from '../components/GameStageHeader';
import { QuestionCard } from '../components/QuestionCard';
import { SessionExpiredView } from '../components/SessionExpiredView';
import { useQuestionTimer } from '../hooks/useQuestionTimer';

const TRANSITION_MS = 1100;
const TIMEOUT_RETRY_MS = 2000;
const QUESTION_INPUT_GUARD_MS = 400;

export function GameScreen() {
  const router = useRouter();
  const { authRepo, gameRepo, haptics, secureStorage } = useContainer();

  const status = useGameStore((s) => s.status);
  const campaignId = useGameStore((s) => s.campaignId);
  const quizMode = useGameStore((s) => s.quizMode);
  const questionNumber = useGameStore((s) => s.questionNumber);
  const totalQuestions = useGameStore((s) => s.totalQuestions);
  const secondsPerQuestion = useGameStore((s) => s.secondsPerQuestion);
  const question = useGameStore((s) => s.question);
  const deadlineMs = useGameStore((s) => s.deadlineMs);
  const phase = useGameStore((s) => s.phase);
  const selectedOption = useGameStore((s) => s.selectedOption);
  const timedOut = useGameStore((s) => s.timedOut);
  const sendError = useGameStore((s) => s.sendError);
  const expiredMessage = useGameStore((s) => s.expiredMessage);
  const resetGame = useGameStore((s) => s.reset);

  const signOut = useAuthStore((s) => s.signOut);

  const transitionTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const retryTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const questionShownAtRef = useRef(Date.now());

  const clearTimers = useCallback(() => {
    if (transitionTimerRef.current !== null) {
      clearTimeout(transitionTimerRef.current);
      transitionTimerRef.current = null;
    }
    if (retryTimerRef.current !== null) {
      clearTimeout(retryTimerRef.current);
      retryTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => clearTimers();
  }, [clearTimers]);

  useEffect(() => {
    questionShownAtRef.current = Date.now();
  }, [question?.id]);

  const timer = useQuestionTimer(deadlineMs, secondsPerQuestion, status === 'playing');

  const scheduleAdvance = useCallback(
    (result: AnswerResult) => {
      clearTimers();
      transitionTimerRef.current = setTimeout(() => {
        advanceAfterAnswerUseCase(result, { haptics });
      }, TRANSITION_MS);
    },
    [clearTimers, haptics],
  );

  const triggerTimeout = useCallback(
    async (attempt: number) => {
      const outcome = await handleTimeoutUseCase(attempt, { gameRepo, haptics });
      if (outcome.kind === 'completed') {
        scheduleAdvance(outcome.result);
      } else if (outcome.kind === 'retry') {
        retryTimerRef.current = setTimeout(() => {
          void triggerTimeout(outcome.nextAttempt);
        }, TIMEOUT_RETRY_MS);
      }
    },
    [gameRepo, haptics, scheduleAdvance],
  );

  // Trigger timeout automatically once deadline is reached (including right after foreground resume).
  useEffect(() => {
    if (status !== 'playing' || !question || phase !== 'open') {
      return;
    }
    if (!timer.isExpired) {
      return;
    }
    void triggerTimeout(0);
  }, [status, question, phase, timer.isExpired, triggerTimeout]);

  const handleSelectOption = async (option: AnswerOption) => {
    if (Date.now() - questionShownAtRef.current < QUESTION_INPUT_GUARD_MS) {
      return;
    }
    const result = await submitAnswerUseCase(option, { gameRepo, haptics });
    if (result) {
      scheduleAdvance(result);
    }
  };

  const handleQuit = () => {
    Alert.alert(
      'Yarışdan çıxmaq istəyirsiniz?',
      'Bu cəhd artıq istifadə olunub və yarımçıq qalacaq.',
      [
        { text: 'Davam et', style: 'cancel' },
        {
          text: 'Çıxış et',
          style: 'destructive',
          onPress: () => {
            clearTimers();
            resetGame();
            void signOut(secureStorage, authRepo);
            router.replace('/');
          },
        },
      ],
    );
  };

  if (status === 'idle') {
    return <Redirect href="/" />;
  }

  if (status === 'finished') {
    return <Redirect href="/game/result" />;
  }

  if (status === 'expired') {
    return (
      <SafeScreen>
        <SessionExpiredView
          message={expiredMessage ?? 'Oyun sessiyası artıq etibarlı deyil.'}
          onGoHome={() => {
            resetGame();
            router.replace('/');
          }}
          onRetryCategory={
            campaignId !== null
              ? () => {
                  resetGame();
                  router.replace({
                    pathname: '/auth',
                    params: { campaignId: String(campaignId) },
                  });
                }
              : undefined
          }
        />
      </SafeScreen>
    );
  }

  if (!question) {
    return <Redirect href="/" />;
  }

  const locked = phase !== 'open' || timer.isExpired;

  return (
    <SafeScreen style={styles.container}>
      <GameStageHeader
        quizTitle={quizMode?.title ?? 'Bilik yarışı'}
        questionNumber={questionNumber}
        totalQuestions={totalQuestions}
        remainingSeconds={timer.remainingSeconds}
        progress={timer.progress}
        isUrgent={timer.isUrgent}
        onRequestQuit={handleQuit}
      />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <QuestionCard
          question={question}
          disabled={locked}
          selectedOption={selectedOption}
          onSelect={(opt) => void handleSelectOption(opt)}
        />

        {phase === 'closed' ? (
          <View style={styles.bannerInfo} testID="locked-in-banner">
            <Text style={styles.bannerInfoText}>
              {timedOut
                ? 'Vaxt bitdi — növbəti suala keçilir…'
                : 'Cavab qeydə alındı — növbəti suala keçilir…'}
            </Text>
          </View>
        ) : null}

        {sendError ? (
          <View style={styles.bannerError} testID="game-send-error">
            <Text style={styles.bannerErrorText}>{sendError}</Text>
          </View>
        ) : null}
      </ScrollView>
    </SafeScreen>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: spacing.md,
    paddingTop: spacing.xs,
  },
  scrollContent: {
    paddingTop: spacing.xs,
    paddingBottom: spacing.xl,
    gap: spacing.md,
  },
  bannerInfo: {
    backgroundColor: 'rgba(109, 84, 240, 0.2)',
    borderColor: 'rgba(179, 163, 255, 0.45)',
    borderWidth: 1,
    borderRadius: radii.md,
    paddingHorizontal: spacing.md,
    paddingVertical: 12,
  },
  bannerInfoText: {
    color: colors.fg,
    fontSize: 14,
    fontWeight: '700',
    textAlign: 'center',
  },
  bannerError: {
    backgroundColor: 'rgba(255, 122, 138, 0.16)',
    borderColor: colors.bad,
    borderWidth: 1,
    borderRadius: radii.md,
    paddingHorizontal: spacing.md,
    paddingVertical: 12,
  },
  bannerErrorText: {
    color: colors.fg,
    fontSize: 14,
    fontWeight: '700',
    textAlign: 'center',
  },
});
