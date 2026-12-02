import type { SignInIdentity } from '@domain/models/auth';
import type { StartGameInput } from '@domain/models/game';
import type { GameRepository } from '@domain/ports/gameRepository';
import { computeLocalDeadlineMs } from '@domain/rules/deadline';
import { GameStartError } from '@domain/rules/errorClassifier';
import { useGameStore } from '../stores/useGameStore';

export interface StartQuizDeps {
  gameRepo: GameRepository;
  now?: () => number;
}

export interface StartQuizParams {
  campaignId: number;
  identity: SignInIdentity | null;
}

export async function startQuizUseCase(
  params: StartQuizParams,
  deps: StartQuizDeps,
): Promise<boolean> {
  const store = useGameStore.getState();
  if (store.inFlight || store.status === 'starting') {
    return false;
  }

  const input: StartGameInput = {
    campaignId: params.campaignId,
  };

  if (params.identity) {
    if (params.identity.method === 'qrlog' || params.identity.method === 'email') {
      input.signInTicket = params.identity.signInTicket;
    } else {
      input.fullName = params.identity.fullName.trim();
      input.phoneNumber = params.identity.phoneNumber.trim();
    }
  }

  store.beginStarting();

  try {
    const response = await deps.gameRepo.start(input);
    const nowMs = deps.now ? deps.now() : Date.now();
    const deadlineMs = computeLocalDeadlineMs(
      response.questionRemainingMs,
      response.questionExpiresAtUtc,
      nowMs,
    );
    useGameStore.getState().startSucceeded(response, deadlineMs);
    return true;
  } catch (err) {
    if (err instanceof GameStartError) {
      useGameStore.getState().startFailed(err.message, err.code);
    } else {
      useGameStore
        .getState()
        .startFailed('Oyunu başlatmaq mümkün olmadı. Server cavab vermir.', null);
    }
    return false;
  }
}
