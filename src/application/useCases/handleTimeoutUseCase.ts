import type { AnswerResult } from '@domain/models/game';
import type { GameRepository } from '@domain/ports/gameRepository';
import type { HapticsPort } from '@domain/ports/haptics';
import { SessionInvalidError } from '@domain/rules/errorClassifier';
import { useGameStore } from '../stores/useGameStore';

export interface HandleTimeoutDeps {
  gameRepo: GameRepository;
  haptics: HapticsPort;
}

export type TimeoutOutcome =
  | { kind: 'ignored' }
  | { kind: 'completed'; result: AnswerResult }
  | { kind: 'expired' }
  | { kind: 'retry'; nextAttempt: number };

export async function handleTimeoutUseCase(
  attempt: number,
  deps: HandleTimeoutDeps,
): Promise<TimeoutOutcome> {
  const state = useGameStore.getState();

  if (state.status !== 'playing' || !state.sessionId || !state.question || state.inFlight) {
    return { kind: 'ignored' };
  }

  if (attempt === 0 && state.timeoutSentForQuestionId === state.question.id) {
    return { kind: 'ignored' };
  }

  const questionId = state.question.id;
  state.beginSendingTimeout(questionId, attempt);

  if (attempt === 0) {
    void deps.haptics.warning();
  }

  try {
    const result = await deps.gameRepo.submitTimeout(state.sessionId, questionId);
    useGameStore.getState().timeoutSucceeded();
    return { kind: 'completed', result };
  } catch (err) {
    if (err instanceof SessionInvalidError) {
      useGameStore.getState().markExpired(err.reason, err.message);
      return { kind: 'expired' };
    }
    const nextAttempt = attempt + 1;
    useGameStore
      .getState()
      .timeoutFailedRetryable(nextAttempt, 'Şəbəkə xətası. Yenidən cəhd edilir…');
    return { kind: 'retry', nextAttempt };
  }
}
