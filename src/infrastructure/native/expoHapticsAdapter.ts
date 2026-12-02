import * as Haptics from 'expo-haptics';
import type { HapticsPort } from '@domain/ports/haptics';

async function safeRun(fn: () => Promise<void>): Promise<void> {
  try {
    await fn();
  } catch {
    // Gracefully ignore on simulators or devices without haptic engines.
  }
}

export function createExpoHapticsAdapter(): HapticsPort {
  return {
    selection: () => safeRun(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)),
    success: () =>
      safeRun(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)),
    warning: () =>
      safeRun(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning)),
    error: () => safeRun(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error)),
  };
}
