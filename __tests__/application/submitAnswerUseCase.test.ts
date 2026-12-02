import { useGameStore } from '@application/stores/useGameStore';
import {
  advanceAfterAnswerUseCase,
  submitAnswerUseCase,
} from '@application/useCases/submitAnswerUseCase';
import type { AnswerResult, GameQuestion } from '@domain/models/game';
import type { GameRepository } from '@domain/ports/gameRepository';
import type { HapticsPort } from '@domain/ports/haptics';
import { SessionInvalidError } from '@domain/rules/errorClassifier';

const question1: GameQuestion = {
  id: 1,
  text: 'Sual 1',
  optionA: 'A',
  optionB: 'B',
  optionC: 'C',
  optionD: 'D',
  difficulty: 'Easy',
  category: 'Ədəbiyyat',
};

const question2: GameQuestion = {
  ...question1,
  id: 2,
  text: 'Sual 2',
};

function createFakeHaptics(): jest.Mocked<HapticsPort> {
  return {
    selection: jest.fn().mockResolvedValue(undefined),
    success: jest.fn().mockResolvedValue(undefined),
    warning: jest.fn().mockResolvedValue(undefined),
    error: jest.fn().mockResolvedValue(undefined),
  };
}

function seedPlayingState(deadlineMs = 2_000_000) {
  useGameStore.getState().startSucceeded(
    {
      sessionId: 'sess-1',
      questionNumber: 1,
      totalQuestions: 2,
      passingScore: 1,
      secondsPerQuestion: 30,
      questionExpiresAtUtc: '2026-12-01T12:00:30Z',
      questionRemainingMs: 30_000,
      question: question1,
      attemptNumber: 1,
      remainingAttempts: 0,
      campaignId: 10,
      quizMode: { id: 1, slug: 'bilik-dunyasi', title: 'Bilik Dünyası' },
    },
    deadlineMs,
  );
}

describe('submitAnswerUseCase', () => {
  beforeEach(() => {
    useGameStore.getState().reset();
  });

  it('prevents double-submit while an answer request is already in flight', async () => {
    seedPlayingState(2_000_000);
    const haptics = createFakeHaptics();
    let resolveAnswer!: (value: AnswerResult) => void;
    const gameRepo: GameRepository = {
      start: jest.fn(),
      submitTimeout: jest.fn(),
      submitAnswer: jest.fn(
        () =>
          new Promise<AnswerResult>((resolve) => {
            resolveAnswer = resolve;
          }),
      ),
    };

    const first = submitAnswerUseCase('A', { gameRepo, haptics, now: () => 1_990_000 });
    const second = await submitAnswerUseCase('B', { gameRepo, haptics, now: () => 1_990_010 });

    expect(second).toBeNull();
    expect(gameRepo.submitAnswer).toHaveBeenCalledTimes(1);
    expect(haptics.selection).toHaveBeenCalledTimes(1);

    resolveAnswer({
      questionNumber: 1,
      timedOut: false,
      isGameOver: false,
      nextQuestionNumber: 2,
      nextQuestion: question2,
      nextQuestionExpiresAtUtc: '2026-12-01T12:01:00Z',
      nextQuestionRemainingMs: 30_000,
      result: null,
    });

    const answerResult = await first;
    expect(answerResult?.nextQuestion?.id).toBe(2);
    expect(useGameStore.getState().phase).toBe('closed');
  });

  it('advances to next question and recalculates local deadline when isGameOver is false', () => {
    seedPlayingState(2_000_000);
    const haptics = createFakeHaptics();
    advanceAfterAnswerUseCase(
      {
        questionNumber: 1,
        timedOut: false,
        isGameOver: false,
        nextQuestionNumber: 2,
        nextQuestion: question2,
        nextQuestionExpiresAtUtc: '2026-12-01T12:01:00Z',
        nextQuestionRemainingMs: 25_000,
        result: null,
      },
      { haptics, now: () => 3_000_000 },
    );

    const state = useGameStore.getState();
    expect(state.questionNumber).toBe(2);
    expect(state.question?.id).toBe(2);
    expect(state.deadlineMs).toBe(3_025_000);
    expect(state.phase).toBe('open');
  });

  it('stores QuizResult and calls haptics.success when passed or haptics.warning when failed', () => {
    seedPlayingState(2_000_000);
    const haptics = createFakeHaptics();

    advanceAfterAnswerUseCase(
      {
        questionNumber: 2,
        timedOut: false,
        isGameOver: true,
        nextQuestionNumber: null,
        nextQuestion: null,
        nextQuestionExpiresAtUtc: null,
        result: {
          campaignId: 10,
          leaderboardPosition: 1,
          correctAnswers: 2,
          totalQuestions: 2,
          passingScore: 1,
          passed: true,
          rewardTitle: 'Kitab',
          pointsEarned: 4,
          maxPoints: 4,
          quizMode: { id: 1, slug: 'bilik-dunyasi', title: 'Bilik Dünyası' },
          review: [],
        },
      },
      { haptics },
    );

    expect(useGameStore.getState().status).toBe('finished');
    expect(useGameStore.getState().result?.passed).toBe(true);
    expect(haptics.success).toHaveBeenCalledTimes(1);

    seedPlayingState(2_000_000);
    advanceAfterAnswerUseCase(
      {
        questionNumber: 2,
        timedOut: false,
        isGameOver: true,
        nextQuestionNumber: null,
        nextQuestion: null,
        nextQuestionExpiresAtUtc: null,
        result: {
          campaignId: 10,
          leaderboardPosition: 5,
          correctAnswers: 0,
          totalQuestions: 2,
          passingScore: 1,
          passed: false,
          rewardTitle: null,
          pointsEarned: 0,
          maxPoints: 4,
          quizMode: { id: 1, slug: 'bilik-dunyasi', title: 'Bilik Dünyası' },
          review: [],
        },
      },
      { haptics },
    );

    expect(haptics.warning).toHaveBeenCalledTimes(1);
  });

  it('transitions to expired state on SessionInvalidError and reopens on transient error', async () => {
    seedPlayingState(2_000_000);
    const haptics = createFakeHaptics();
    const transientRepo: GameRepository = {
      start: jest.fn(),
      submitTimeout: jest.fn(),
      submitAnswer: jest.fn().mockRejectedValue(new Error('Network down')),
    };

    const res1 = await submitAnswerUseCase('A', {
      gameRepo: transientRepo,
      haptics,
      now: () => 1_990_000,
    });
    expect(res1).toBeNull();
    expect(useGameStore.getState().phase).toBe('open');
    expect(useGameStore.getState().sendError).toContain('Cavab göndərilmədi');

    const expiredRepo: GameRepository = {
      start: jest.fn(),
      submitTimeout: jest.fn(),
      submitAnswer: jest.fn().mockRejectedValue(new SessionInvalidError('SESSION_NOT_FOUND')),
    };

    const res2 = await submitAnswerUseCase('A', {
      gameRepo: expiredRepo,
      haptics,
      now: () => 1_990_000,
    });
    expect(res2).toBeNull();
    expect(useGameStore.getState().status).toBe('expired');
    expect(useGameStore.getState().expiredReason).toBe('SESSION_NOT_FOUND');
  });
});
