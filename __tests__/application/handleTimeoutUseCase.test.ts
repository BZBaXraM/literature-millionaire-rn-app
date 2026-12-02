import { useGameStore } from '@application/stores/useGameStore';
import { handleTimeoutUseCase } from '@application/useCases/handleTimeoutUseCase';
import type { GameRepository } from '@domain/ports/gameRepository';
import type { HapticsPort } from '@domain/ports/haptics';
import { QuestionTimeRemainingError, SessionInvalidError } from '@domain/rules/errorClassifier';

function createHaptics(): jest.Mocked<HapticsPort> {
  return {
    selection: jest.fn().mockResolvedValue(undefined),
    success: jest.fn().mockResolvedValue(undefined),
    warning: jest.fn().mockResolvedValue(undefined),
    error: jest.fn().mockResolvedValue(undefined),
  };
}

function seedPlaying() {
  useGameStore.getState().startSucceeded(
    {
      sessionId: 'sess-1',
      questionNumber: 1,
      totalQuestions: 5,
      passingScore: 3,
      secondsPerQuestion: 15,
      questionExpiresAtUtc: '2026-12-01T12:00:15Z',
      questionRemainingMs: 15_000,
      question: {
        id: 77,
        text: 'Sual',
        optionA: 'A',
        optionB: 'B',
        optionC: 'C',
        optionD: 'D',
        difficulty: 'Easy',
        category: 'Tarix',
      },
      attemptNumber: 1,
      remainingAttempts: 0,
      campaignId: 2,
      quizMode: { id: 1, slug: 'bilik-dunyasi', title: 'Bilik Dünyası' },
    },
    1_000,
  );
}

describe('handleTimeoutUseCase', () => {
  beforeEach(() => {
    useGameStore.getState().reset();
  });

  it('submits timeout once per question and triggers warning haptic', async () => {
    seedPlaying();
    const haptics = createHaptics();
    const gameRepo: GameRepository = {
      start: jest.fn(),
      submitAnswer: jest.fn(),
      submitTimeout: jest.fn().mockResolvedValue({
        questionNumber: 1,
        timedOut: true,
        isGameOver: false,
        nextQuestionNumber: 2,
        nextQuestion: null,
        nextQuestionExpiresAtUtc: null,
        result: null,
      }),
    };

    const outcome1 = await handleTimeoutUseCase(0, { gameRepo, haptics });
    expect(outcome1.kind).toBe('completed');
    expect(haptics.warning).toHaveBeenCalledTimes(1);

    // Duplicate initial attempt for the same question is ignored.
    const outcome2 = await handleTimeoutUseCase(0, { gameRepo, haptics });
    expect(outcome2.kind).toBe('ignored');
    expect(gameRepo.submitTimeout).toHaveBeenCalledTimes(1);
  });

  it('returns retry outcome on QuestionTimeRemainingError while keeping buttons locked', async () => {
    seedPlaying();
    const haptics = createHaptics();
    const gameRepo: GameRepository = {
      start: jest.fn(),
      submitAnswer: jest.fn(),
      submitTimeout: jest.fn().mockRejectedValue(new QuestionTimeRemainingError()),
    };

    const outcome = await handleTimeoutUseCase(0, { gameRepo, haptics });
    expect(outcome).toEqual({ kind: 'retry', nextAttempt: 1 });
    expect(useGameStore.getState().phase).toBe('retrying');
  });

  it('marks session expired on SessionInvalidError', async () => {
    seedPlaying();
    const haptics = createHaptics();
    const gameRepo: GameRepository = {
      start: jest.fn(),
      submitAnswer: jest.fn(),
      submitTimeout: jest.fn().mockRejectedValue(new SessionInvalidError('GAME_OVER')),
    };

    const outcome = await handleTimeoutUseCase(0, { gameRepo, haptics });
    expect(outcome.kind).toBe('expired');
    expect(useGameStore.getState().status).toBe('expired');
    expect(useGameStore.getState().expiredReason).toBe('GAME_OVER');
  });
});
