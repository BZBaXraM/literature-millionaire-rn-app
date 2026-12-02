import { useGameStore } from '@application/stores/useGameStore';
import { startQuizUseCase } from '@application/useCases/startQuizUseCase';
import type { GameRepository } from '@domain/ports/gameRepository';
import { GameStartError } from '@domain/rules/errorClassifier';

function createMockGameRepo(overrides: Partial<GameRepository> = {}): GameRepository {
  return {
    start: jest.fn().mockResolvedValue({
      sessionId: 'session-1',
      questionNumber: 1,
      totalQuestions: 10,
      passingScore: 7,
      secondsPerQuestion: 30,
      questionExpiresAtUtc: '2026-12-01T12:00:30Z',
      questionRemainingMs: 30_000,
      question: {
        id: 101,
        text: 'Sual 1',
        optionA: 'A',
        optionB: 'B',
        optionC: 'C',
        optionD: 'D',
        difficulty: 'Easy',
        category: 'Ədəbiyyat',
      },
      attemptNumber: 1,
      remainingAttempts: 0,
      campaignId: 5,
      quizMode: { id: 1, slug: 'ayin-kitabi', title: 'Ayın kitabı' },
    }),
    submitAnswer: jest.fn(),
    submitTimeout: jest.fn(),
    ...overrides,
  };
}

describe('startQuizUseCase', () => {
  beforeEach(() => {
    useGameStore.getState().reset();
  });

  it('starts a quiz with signInTicket and anchors deadline to local clock', async () => {
    const gameRepo = createMockGameRepo();
    const ok = await startQuizUseCase(
      {
        campaignId: 5,
        identity: {
          method: 'qrlog',
          fullName: 'Leyla Əliyeva',
          phoneNumber: '+994501234567',
          signInTicket: 'ticket-abc',
        },
      },
      { gameRepo, now: () => 1_700_000_000_000 },
    );

    expect(ok).toBe(true);
    expect(gameRepo.start).toHaveBeenCalledWith({
      campaignId: 5,
      signInTicket: 'ticket-abc',
    });
    const state = useGameStore.getState();
    expect(state.status).toBe('playing');
    expect(state.deadlineMs).toBe(1_700_000_030_000);
    expect(state.sessionId).toBe('session-1');
  });

  it('starts a quiz with dev fullName/phoneNumber when method is dev', async () => {
    const gameRepo = createMockGameRepo();
    const ok = await startQuizUseCase(
      {
        campaignId: 5,
        identity: {
          method: 'dev',
          fullName: '  Test İstifadəçi ',
          phoneNumber: ' +994501234567 ',
        },
      },
      { gameRepo },
    );

    expect(ok).toBe(true);
    expect(gameRepo.start).toHaveBeenCalledWith({
      campaignId: 5,
      fullName: 'Test İstifadəçi',
      phoneNumber: '+994501234567',
    });
  });

  it('captures GameStartError code and message on failure', async () => {
    const gameRepo = createMockGameRepo({
      start: jest
        .fn()
        .mockRejectedValue(new GameStartError('Artıq iştirak etmisiniz', 'ATTEMPT_LIMIT_REACHED')),
    });

    const ok = await startQuizUseCase({ campaignId: 5, identity: null }, { gameRepo });

    expect(ok).toBe(false);
    expect(useGameStore.getState().status).toBe('idle');
    expect(useGameStore.getState().errorCode).toBe('ATTEMPT_LIMIT_REACHED');
    expect(useGameStore.getState().error).toBe('Artıq iştirak etmisiniz');
  });

  it('ignores concurrent start attempts while already in flight', async () => {
    useGameStore.getState().beginStarting();
    const gameRepo = createMockGameRepo();
    const ok = await startQuizUseCase({ campaignId: 5, identity: null }, { gameRepo });

    expect(ok).toBe(false);
    expect(gameRepo.start).not.toHaveBeenCalled();
  });
});
