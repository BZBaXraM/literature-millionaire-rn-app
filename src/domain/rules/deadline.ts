/**
 * Anchors a server question deadline to the local device clock to prevent
 * device clock skew from granting extra time or prematurely expiring answers.
 */
export function computeLocalDeadlineMs(
  remainingMs: number | null | undefined,
  absoluteUtc: string | null,
  nowMs: number = Date.now(),
): number | null {
  if (absoluteUtc === null) {
    return null;
  }
  if (typeof remainingMs === 'number' && Number.isFinite(remainingMs)) {
    return nowMs + Math.max(0, remainingMs);
  }
  const parsed = Date.parse(absoluteUtc);
  return Number.isNaN(parsed) ? null : parsed;
}

export function computeRemainingMs(
  deadlineMs: number | null,
  nowMs: number = Date.now(),
): number {
  if (deadlineMs === null) {
    return 0;
  }
  return Math.max(0, deadlineMs - nowMs);
}

export function computeRemainingSeconds(
  remainingMs: number,
  totalSeconds: number,
): number {
  const safeTotal = Math.max(0, Math.floor(totalSeconds));
  if (remainingMs <= 0) {
    return 0;
  }
  return Math.min(safeTotal, Math.ceil(remainingMs / 1000));
}

export function computeUrgentThresholdSeconds(totalSeconds: number): number {
  return Math.min(15, Math.max(5, Math.round(totalSeconds / 3)));
}
