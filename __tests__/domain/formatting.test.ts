import type { GameQuestion } from '@domain/models/game';
import {
  formatDateRange,
  formatDifficultyLabel,
  formatDuration,
  formatPoints,
  formatRank,
  optionText,
  resolveAssetUrl,
  sanitizeOtpCode,
  validateDevLoginDetails,
  validateEmailLoginDetails,
} from '@domain/rules/formatting';

const sampleQuestion: GameQuestion = {
  id: 1,
  text: 'Sual',
  optionA: 'Bir',
  optionB: 'İki',
  optionC: 'Üç',
  optionD: 'Dörd',
  difficulty: 'Medium',
  category: 'Ədəbiyyat',
};

describe('formatting domain rules', () => {
  it('returns text for every answer option', () => {
    expect(optionText(sampleQuestion, 'A')).toBe('Bir');
    expect(optionText(sampleQuestion, 'B')).toBe('İki');
    expect(optionText(sampleQuestion, 'C')).toBe('Üç');
    expect(optionText(sampleQuestion, 'D')).toBe('Dörd');
  });

  it('formats points, durations, and difficulty labels', () => {
    expect(formatPoints(1000000)).toBe('1\u2009000\u2009000');
    expect(formatDuration(125)).toBe('02:05');
    expect(formatDuration(-10)).toBe('00:00');
    expect(formatDuration(Number.NaN)).toBe('00:00');
    expect(formatDifficultyLabel('Easy')).toBe('Asan');
    expect(formatDifficultyLabel('Medium')).toBe('Orta');
    expect(formatDifficultyLabel('Hard')).toBe('Çətin');
  });

  it('formats Azerbaijani ordinal ranks accurately', () => {
    expect(formatRank(1)).toBe('1-ci');
    expect(formatRank(3)).toBe('3-cü');
    expect(formatRank(6)).toBe('6-cı');
    expect(formatRank(9)).toBe('9-cu');
    expect(formatRank(10)).toBe('10-cu');
    expect(formatRank(20)).toBe('20-ci');
    expect(formatRank(40)).toBe('40-cı');
    expect(formatRank(100)).toBe('100-cü');
    expect(formatRank(1000)).toBe('1000-ci');
    expect(formatRank(1_000_000)).toBe('1000000-cu');
  });

  it('formats date ranges across same month, different months, and different years', () => {
    expect(formatDateRange('2026-09-01', '2026-09-30')).toBe('1–30 sentyabr 2026');
    expect(formatDateRange('2026-08-25', '2026-10-05')).toBe('25 avqust – 5 oktyabr 2026');
    expect(formatDateRange('2026-12-20', '2027-01-10')).toBe('20 dekabr 2026 – 10 yanvar 2027');
    expect(formatDateRange('bad', 'date')).toBe('bad – date');
  });

  it('resolves asset URLs for uploads, static assets, absolute URLs, and empties', () => {
    expect(resolveAssetUrl('http://localhost:5169/', '/uploads/a.webp', 'http://localhost:5173')).toBe(
      'http://localhost:5169/uploads/a.webp',
    );
    expect(resolveAssetUrl('http://localhost:5169', '/covers/book.webp', 'http://localhost:5173/')).toBe(
      'http://localhost:5173/covers/book.webp',
    );
    expect(resolveAssetUrl('https://api.example.az', 'question-images/q1.webp')).toBe(
      'https://api.example.az/question-images/q1.webp',
    );
    expect(resolveAssetUrl('https://api.example.az', 'https://cdn.example.az/pic.webp')).toBe(
      'https://cdn.example.az/pic.webp',
    );
    expect(resolveAssetUrl('https://api.example.az', null)).toBeNull();
    expect(resolveAssetUrl('https://api.example.az', '   ')).toBeNull();
  });

  it('sanitizes OTP codes and validates login fields', () => {
    expect(sanitizeOtpCode('12-34 5678')).toBe('123456');
    expect(validateEmailLoginDetails('A', 'a@b.az')).toContain('Ad və soyad');
    expect(validateEmailLoginDetails('Leyla Əliyeva', 'invalid')).toContain('Email');
    expect(validateEmailLoginDetails('Leyla Əliyeva', 'leyla@mail.az')).toBeNull();

    expect(validateDevLoginDetails('A', '+994501234567')).toContain('Ad və soyad');
    expect(validateDevLoginDetails('Leyla', '123')).toContain('Telefon');
    expect(validateDevLoginDetails('Leyla Əliyeva', '+994501234567')).toBeNull();
  });
});
