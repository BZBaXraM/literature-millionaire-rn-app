import type { QrLoginStarted } from '@domain/models/auth';
import type { AuthRepository } from '@domain/ports/authRepository';

export const QR_POLL_INTERVAL_MS = 1500;
export const QR_TOLERATED_FAILURES = 4;

export type QrLoginFlowState =
  | { kind: 'idle' }
  | { kind: 'starting' }
  | {
      kind: 'waiting';
      code: string;
      secondsLeft: number;
      appConfirmUrl: string | null;
    }
  | {
      kind: 'confirmed';
      fullName: string;
      phoneNumber: string;
      signInTicket: string;
    }
  | { kind: 'expired' }
  | { kind: 'error' };

export interface QrLoginPollingController {
  start: () => Promise<void>;
  pollOnce: () => Promise<void>;
  stop: () => void;
  getState: () => QrLoginFlowState;
}

export interface QrLoginPollingOptions {
  authRepo: AuthRepository;
  onStateChange: (state: QrLoginFlowState) => void;
  onConfirmed: (identity: {
    fullName: string;
    phoneNumber: string;
    signInTicket: string;
  }) => void;
  now?: () => number;
  pollIntervalMs?: number;
  toleratedFailures?: number;
}

export function createQrLoginPollingController(
  options: QrLoginPollingOptions,
): QrLoginPollingController {
  const now = options.now ?? (() => Date.now());
  const pollIntervalMs = options.pollIntervalMs ?? QR_POLL_INTERVAL_MS;
  const toleratedFailures = options.toleratedFailures ?? QR_TOLERATED_FAILURES;

  let state: QrLoginFlowState = { kind: 'idle' };
  let pending: QrLoginStarted | null = null;
  let expiresAtLocalMs = 0;
  let settled = false;
  let failures = 0;
  let tickTimer: ReturnType<typeof setInterval> | null = null;
  let pollTimer: ReturnType<typeof setInterval> | null = null;
  let aborter: AbortController | null = null;

  function emit(next: QrLoginFlowState): void {
    state = next;
    options.onStateChange(next);
  }

  function clearTimers(): void {
    if (tickTimer !== null) {
      clearInterval(tickTimer);
      tickTimer = null;
    }
    if (pollTimer !== null) {
      clearInterval(pollTimer);
      pollTimer = null;
    }
  }

  function stop(): void {
    clearTimers();
    if (aborter) {
      aborter.abort();
      aborter = null;
    }
    pending = null;
  }

  function computeSecondsLeft(): number {
    return Math.max(0, Math.ceil((expiresAtLocalMs - now()) / 1000));
  }

  async function pollOnce(): Promise<void> {
    if (settled || !pending || !aborter) {
      return;
    }

    if (computeSecondsLeft() <= 0) {
      settled = true;
      stop();
      emit({ kind: 'expired' });
      return;
    }

    const currentPending = pending;
    const signal = aborter.signal;

    try {
      const result = await options.authRepo.pollQrLogin(
        currentPending.code,
        currentPending.pollSecret,
        signal,
      );
      failures = 0;
      if (settled || signal.aborted) {
        return;
      }

      if (result.status === 'expired') {
        settled = true;
        stop();
        emit({ kind: 'expired' });
        return;
      }

      if (result.status === 'confirmed') {
        settled = true;
        stop();
        emit({
          kind: 'confirmed',
          fullName: result.fullName,
          phoneNumber: result.phoneNumber,
          signInTicket: result.signInTicket,
        });
        options.onConfirmed({
          fullName: result.fullName,
          phoneNumber: result.phoneNumber,
          signInTicket: result.signInTicket,
        });
      }
    } catch {
      if (signal.aborted || settled) {
        return;
      }
      failures += 1;
      if (failures > toleratedFailures) {
        settled = true;
        stop();
        emit({ kind: 'error' });
      }
    }
  }

  async function start(): Promise<void> {
    stop();
    settled = false;
    failures = 0;

    const controller = new AbortController();
    aborter = controller;
    emit({ kind: 'starting' });

    try {
      const started = await options.authRepo.startQrLogin(controller.signal);
      if (controller.signal.aborted) {
        return;
      }
      pending = started;
      expiresAtLocalMs = now() + Math.max(0, started.secondsToLive) * 1000;

      emit({
        kind: 'waiting',
        code: started.code,
        secondsLeft: computeSecondsLeft(),
        appConfirmUrl: started.appConfirmUrl,
      });

      tickTimer = setInterval(() => {
        if (settled) return;
        const left = computeSecondsLeft();
        if (left <= 0) {
          settled = true;
          stop();
          emit({ kind: 'expired' });
          return;
        }
        if (state.kind === 'waiting') {
          emit({ ...state, secondsLeft: left });
        }
      }, 1000);

      pollTimer = setInterval(() => {
        void pollOnce();
      }, pollIntervalMs);

      await pollOnce();
    } catch {
      if (!controller.signal.aborted) {
        settled = true;
        stop();
        emit({ kind: 'error' });
      }
    }
  }

  return {
    start,
    pollOnce,
    stop,
    getState: () => state,
  };
}
