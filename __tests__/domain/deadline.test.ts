import {
  computeLocalDeadlineMs,
  computeRemainingMs,
  computeRemainingSeconds,
  computeUrgentThresholdSeconds,
} from '@domain/rules/deadline';

describe('deadline domain rules', () => {
  describe('computeLocalDeadlineMs', () => {
    it('anchors remainingMs to local device clock to avoid clock skew', () => {
      const now = 1_700_000_000_000;
      const result = computeLocalDeadlineMs(30_000, '2026-12-01T12:00:00Z', now);
      expect(result).toBe(now + 30_000);
    });

    it('clamps negative remainingMs to 0', () => {
      const now = 1_700_000_000_000;
      expect(computeLocalDeadlineMs(-500, '2026-12-01T12:00:00Z', now)).toBe(now);
    });

    it('falls back to absoluteUtc when remainingMs is absent or non-finite', () => {
      const iso = '2026-12-01T12:00:30.000Z';
      expect(computeLocalDeadlineMs(undefined, iso, 0)).toBe(Date.parse(iso));
      expect(computeLocalDeadlineMs(null, iso, 0)).toBe(Date.parse(iso));
      expect(computeLocalDeadlineMs(Number.NaN, iso, 0)).toBe(Date.parse(iso));
    });

    it('returns null when absoluteUtc is null or invalid', () => {
      expect(computeLocalDeadlineMs(10_000, null, 0)).toBeNull();
      expect(computeLocalDeadlineMs(undefined, 'not-a-date', 0)).toBeNull();
    });
  });

  describe('computeRemainingMs & computeRemainingSeconds', () => {
    it('returns 0 when deadline is null or in the past', () => {
      expect(computeRemainingMs(null, 1000)).toBe(0);
      expect(computeRemainingMs(900, 1000)).toBe(0);
      expect(computeRemainingMs(2500, 1000)).toBe(1500);
    });

    it('caps seconds at totalSeconds and handles 0', () => {
      expect(computeRemainingSeconds(0, 30)).toBe(0);
      expect(computeRemainingSeconds(31_500, 30)).toBe(30);
      expect(computeRemainingSeconds(4_100, 30)).toBe(5);
    });

    it('computes urgent threshold scaling with totalSeconds', () => {
      expect(computeUrgentThresholdSeconds(10)).toBe(5);
      expect(computeUrgentThresholdSeconds(30)).toBe(10);
      expect(computeUrgentThresholdSeconds(60)).toBe(15);
    });
  });
});
