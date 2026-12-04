import React, { useCallback, useEffect, useRef } from 'react';
import { Alert as RNAlert, ScrollView } from 'react-native';
import { Redirect, useRouter } from 'expo-router';
import { AlertCircle, CheckCircle2, Clock } from 'lucide-react-native';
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
import { useAppPalette } from '@shared/theme/useAppPalette';
import { Alert, AlertText } from '@shared/ui';
import { GameStageHeader } from '../components/GameStageHeader';
import { QuestionCard } from '../components/QuestionCard';
import { SessionExpiredView } from '../components/SessionExpiredView';
import { useQuestionTimer } from '../hooks/useQuestionTimer';

const TRANSITION_MS = 1100;
const TIMEOUT_RETRY_MS = 2000;
const QUESTION_INPUT_GUARD_MS = 400;

export function GameScreen() {
  const router = useRouter();
  const palette = useAppPalette();
  const { gameRepo, gameTimerHub, haptics, secureStorage } = useContainer();

  const status = useGameStore((s) => s.status);
  const sessionId = useGameStore((s) => s.sessionId);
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

  const timer = useQuestionTimer(deadlineMs, secondsPerQuestion, status === 'playing', {
    sessionId,
    questionId: question?.id ?? null,
    timerHub: gameTimerHub,
    onServerExpired: (expiredQuestionId) => {
      if (status !== 'playing' || !question || question.id !== expiredQuestionId || phase !== 'open') {
        return;
      }
      void triggerTimeout(0);
    },
  });

  // Subtle haptic heartbeat on the final 3 seconds.
  const lastHapticSecRef = useRef<number | null>(null);
  useEffect(() => {
    if (status !== 'playing' || phase !== 'open') {
      lastHapticSecRef.current = null;
      return;
    }
    if (timer.remainingSeconds <= 3 && timer.remainingSeconds > 0 && lastHapticSecRef.current !== timer.remainingSeconds) {
      lastHapticSecRef.current = timer.remainingSeconds;
      haptics.selection();
    }
  }, [status, phase, timer.remainingSeconds, haptics]);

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
    RNAlert.alert(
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
            void signOut(secureStorage);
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
    <SafeScreen className="px-5 pt-2">
      <GameStageHeader
        quizTitle={quizMode?.title ?? 'Bilik yarışı'}
        questionNumber={questionNumber}
        totalQuestions={totalQuestions}
        remainingSeconds={timer.remainingSeconds}
        progress={timer.progress}
        isUrgent={timer.isUrgent}
        connectionState={timer.connectionState}
        onRequestQuit={handleQuit}
      />

      <ScrollView
        contentContainerStyle={{ paddingTop: 12, paddingBottom: 32, gap: 16 }}
        showsVerticalScrollIndicator={false}
      >
        <QuestionCard
          question={question}
          disabled={locked}
          selectedOption={selectedOption}
          onSelect={(opt) => void handleSelectOption(opt)}
        />

        {phase === 'closed' ? (
          <Alert action={timedOut ? 'warning' : 'info'} testID="locked-in-banner">
            {timedOut ? (
              <Clock size={18} color={palette.warning} />
            ) : (
              <CheckCircle2 size={18} color={palette.accent} />
            )}
            <AlertText>
              {timedOut
                ? 'Vaxt bitdi — növbəti suala keçilir…'
                : 'Cavab qeydə alındı — növbəti suala keçilir…'}
            </AlertText>
          </Alert>
        ) : null}

        {sendError ? (
          <Alert action="error" testID="game-send-error">
            <AlertCircle size={18} color={palette.error} />
            <AlertText>{sendError}</AlertText>
          </Alert>
        ) : null}
      </ScrollView>
    </SafeScreen>
  );
}
