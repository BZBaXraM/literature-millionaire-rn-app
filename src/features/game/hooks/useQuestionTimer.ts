import { useEffect, useState } from 'react';
import { AppState } from 'react-native';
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
}

export function useQuestionTimer(
  deadlineMs: number | null,
  totalSeconds: number,
  active: boolean,
): QuestionTimerState {
  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    if (!active || deadlineMs === null) {
      return;
    }

    setNowMs(Date.now());
    const intervalId = setInterval(() => {
      setNowMs(Date.now());
    }, 200);

    // Recalculate immediately when returning from background because iOS/Android pause JS timers.
    const subscription = AppState.addEventListener('change', (nextState) => {
      if (nextState === 'active') {
        setNowMs(Date.now());
      }
    });

    return () => {
      clearInterval(intervalId);
      subscription.remove();
    };
  }, [active, deadlineMs]);

  const remainingMs = computeRemainingMs(deadlineMs, nowMs);
  const remainingSeconds = computeRemainingSeconds(remainingMs, totalSeconds);
  const totalMs = Math.max(1, totalSeconds * 1000);
  const progress = Math.max(0, Math.min(1, remainingMs / totalMs));
  const urgentThreshold = computeUrgentThresholdSeconds(totalSeconds);

  return {
    remainingMs,
    remainingSeconds,
    progress,
    isUrgent: remainingSeconds <= urgentThreshold,
    isExpired: deadlineMs !== null && remainingMs <= 0,
  };
}
