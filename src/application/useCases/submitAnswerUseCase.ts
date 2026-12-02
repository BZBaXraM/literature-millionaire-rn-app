import type { AnswerOption, AnswerResult } from '@domain/models/game';
import type { GameRepository } from '@domain/ports/gameRepository';
import type { HapticsPort } from '@domain/ports/haptics';
import { computeLocalDeadlineMs, computeRemainingMs } from '@domain/rules/deadline';
import { SessionInvalidError } from '@domain/rules/errorClassifier';
import { useGameStore } from '../stores/useGameStore';

export interface SubmitAnswerDeps {
  gameRepo: GameRepository;
  haptics: HapticsPort;
  now?: () => number;
}

export async function submitAnswerUseCase(
  option: AnswerOption,
  deps: SubmitAnswerDeps,
): Promise<AnswerResult | null> {
  const state = useGameStore.getState();
  const nowMs = deps.now ? deps.now() : Date.now();

  if (
    state.status !== 'playing' ||
    !state.sessionId ||
    !state.question ||
    state.phase !== 'open' ||
    state.inFlight
  ) {
    return null;
  }

  if (computeRemainingMs(state.deadlineMs, nowMs) <= 0) {
    return null;
  }

  state.beginSendingAnswer(option);
  void deps.haptics.selection();

  try {
    const result = await deps.gameRepo.submitAnswer(state.sessionId, state.question.id, option);
    useGameStore.getState().answerSucceeded(option, result.timedOut);
    return result;
  } catch (err) {
    if (err instanceof SessionInvalidError) {
      useGameStore.getState().markExpired(err.reason, err.message);
      return null;
    }
    useGameStore.getState().answerFailedRecoverable('Cavab göndərilmədi. Yenidən toxunun.');
    return null;
  }
}

export function advanceAfterAnswerUseCase(
  result: AnswerResult,
  deps: { haptics: HapticsPort; now?: () => number },
): void {
  const nowMs = deps.now ? deps.now() : Date.now();
  const nextDeadlineMs = computeLocalDeadlineMs(
    result.nextQuestionRemainingMs,
    result.nextQuestionExpiresAtUtc,
    nowMs,
  );

  useGameStore.getState().applyAdvance(result, nextDeadlineMs);

  if (result.isGameOver) {
    if (result.result?.passed) {
      void deps.haptics.success();
    } else {
      void deps.haptics.warning();
    }
  }
}
