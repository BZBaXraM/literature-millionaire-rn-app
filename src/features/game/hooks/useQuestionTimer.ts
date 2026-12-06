import { useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';
import type {
  GameTimerHubPort,
  TimerHubConnectionState,
} from '@domain/ports/gameTimerHub';
import {
  computeRemainingMs,
  computeRemainingSeconds,
  computeUrgentThresholdSeconds,
} from '@domain/rules/deadline';

export interface QuestionTimerState {
  remainingMs: number;
  remainingSeconds: number;
  progress: number;
  isUrgent: boolean;
  isExpired: boolean;
  connectionState: TimerHubConnectionState;
}

export interface QuestionTimerHubOptions {
  sessionId?: string | null;
  questionId?: number | null;
  timerHub?: GameTimerHubPort | null;
  onServerExpired?: (questionId: number) => void;
}

interface AnchoredServerTick {
  sessionId: string;
  remainingMs: number;
  receivedAtMs: number;
}

export function useQuestionTimer(
  deadlineMs: number | null,
  totalSeconds: number,
  active: boolean,
  hubOptions?: QuestionTimerHubOptions,
): QuestionTimerState {
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [connectionState, setConnectionState] =
    useState<TimerHubConnectionState>('fallback');
  const [anchor, setAnchor] = useState<AnchoredServerTick | null>(null);

  const onExpiredRef = useRef(hubOptions?.onServerExpired);
  onExpiredRef.current = hubOptions?.onServerExpired;

  const sessionId = hubOptions?.sessionId ?? null;
  const timerHub = hubOptions?.timerHub ?? null;

  // Keep the SignalR anchor continuously across question transitions for the shared 60s quiz timer.
  useEffect(() => {
    setAnchor((prev) => (prev && prev.sessionId !== sessionId ? null : prev));
  }, [sessionId]);

  // SignalR subscription scoped to the active quiz session.
  useEffect(() => {
    if (!active || !sessionId || !timerHub) {
      setConnectionState('fallback');
      setAnchor(null);
      return;
    }

    const sub = timerHub.subscribe(sessionId, {
      onTimerSync(tick) {
        const now = Date.now();
        setAnchor({
          sessionId: tick.sessionId,
          remainingMs: Math.max(0, tick.remainingMs),
          receivedAtMs: now,
        });
        setNowMs(now);
      },
      onQuestionExpired(evt) {
        const now = Date.now();
        setAnchor({
          sessionId: evt.sessionId,
          remainingMs: 0,
          receivedAtMs: now,
        });
        setNowMs(now);
        onExpiredRef.current?.(evt.questionId);
      },
      onSessionEnded() {
        setConnectionState('fallback');
      },
      onConnectionStateChange(next) {
        setConnectionState(next);
      },
    });

    const appSub = AppState.addEventListener('change', (nextState) => {
      if (nextState === 'active') {
        setNowMs(Date.now());
        void sub.resync();
      }
    });

    return () => {
      appSub.remove();
      void sub.dispose();
    };
  }, [active, sessionId, timerHub]);

  const hasAnchor = anchor !== null;

  // Smooth local interpolation (100ms) between SignalR ticks and for fallback mode.
  useEffect(() => {
    if (!active || (deadlineMs === null && !hasAnchor)) {
      return;
    }

    setNowMs(Date.now());
    const intervalId = setInterval(() => {
      setNowMs(Date.now());
    }, 100);

    const subscription = AppState.addEventListener('change', (nextState) => {
      if (nextState === 'active') {
        setNowMs(Date.now());
      }
    });

    return () => {
      clearInterval(intervalId);
      subscription.remove();
    };
  }, [active, deadlineMs, hasAnchor]);

  let remainingMs: number;
  if (anchor && sessionId !== null && anchor.sessionId === sessionId) {
    const elapsed = Math.max(0, nowMs - anchor.receivedAtMs);
    remainingMs = Math.max(0, anchor.remainingMs - elapsed);
  } else {
    remainingMs = computeRemainingMs(deadlineMs, nowMs);
  }

  const remainingSeconds = computeRemainingSeconds(remainingMs, totalSeconds);
  const totalMs = Math.max(1, totalSeconds * 1000);
  const progress = Math.max(0, Math.min(1, remainingMs / totalMs));
  const urgentThreshold = computeUrgentThresholdSeconds(totalSeconds);

  return {
    remainingMs,
    remainingSeconds,
    progress,
    isUrgent: remainingSeconds <= urgentThreshold,
    isExpired: (deadlineMs !== null || anchor !== null) && remainingMs <= 0,
    connectionState,
  };
}
