import type { AnswerOption, Difficulty, GameQuestion } from '../models/game';

const UNIT_SUFFIX: Record<number, string> = {
  1: 'ci',
  2: 'ci',
  3: 'cü',
  4: 'cü',
  5: 'ci',
  6: 'cı',
  7: 'ci',
  8: 'ci',
  9: 'cu',
};

const TENS_SUFFIX: Record<number, string> = {
  1: 'cu',
  2: 'ci',
  3: 'cu',
  4: 'cı',
  5: 'ci',
  6: 'cı',
  7: 'ci',
  8: 'ci',
  9: 'cı',
};

const MONTHS_AZ = [
  'yanvar',
  'fevral',
  'mart',
  'aprel',
  'may',
  'iyun',
  'iyul',
  'avqust',
  'sentyabr',
  'oktyabr',
  'noyabr',
  'dekabr',
] as const;

export function optionText(question: GameQuestion, option: AnswerOption): string {
  switch (option) {
    case 'A':
      return question.optionA;
    case 'B':
      return question.optionB;
    case 'C':
      return question.optionC;
    case 'D':
      return question.optionD;
  }
}

export function formatPoints(value: number): string {
  return value.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '\u2009');
}

export function formatDuration(seconds: number): string {
  const total = Number.isFinite(seconds) ? Math.max(0, Math.round(seconds)) : 0;
  const minutes = Math.floor(total / 60);
  const remainder = total % 60;
  return `${minutes.toString().padStart(2, '0')}:${remainder.toString().padStart(2, '0')}`;
}

export function formatRank(rank: number): string {
  const safeRank = Math.max(1, Math.floor(rank));
  const lastDigit = safeRank % 10;
  if (lastDigit !== 0) {
    return `${safeRank}-${UNIT_SUFFIX[lastDigit] ?? 'ci'}`;
  }
  const tensDigit = Math.floor(safeRank / 10) % 10;
  if (tensDigit !== 0) {
    return `${safeRank}-${TENS_SUFFIX[tensDigit] ?? 'cu'}`;
  }
  if (safeRank % 1000 !== 0) return `${safeRank}-cü`;
  if (safeRank % 1_000_000 !== 0) return `${safeRank}-ci`;
  return `${safeRank}-cu`;
}

export function formatDateRange(startIso: string, endIso: string): string {
  const startParts = startIso.split('-').map(Number);
  const endParts = endIso.split('-').map(Number);
  const [sy, sm, sd] = startParts;
  const [ey, em, ed] = endParts;

  if (
    sy === undefined ||
    sm === undefined ||
    sd === undefined ||
    ey === undefined ||
    em === undefined ||
    ed === undefined ||
    ![sy, sm, sd, ey, em, ed].every(Number.isFinite)
  ) {
    return `${startIso} – ${endIso}`;
  }

  const startMonth = MONTHS_AZ[sm - 1];
  const endMonth = MONTHS_AZ[em - 1];
  if (!startMonth || !endMonth) {
    return `${startIso} – ${endIso}`;
  }

  if (sy === ey && sm === em) {
    return `${sd}–${ed} ${startMonth} ${sy}`;
  }
  if (sy === ey) {
    return `${sd} ${startMonth} – ${ed} ${endMonth} ${sy}`;
  }
  return `${sd} ${startMonth} ${sy} – ${ed} ${endMonth} ${ey}`;
}

export function formatDifficultyLabel(difficulty: Difficulty): string {
  switch (difficulty) {
    case 'Easy':
      return 'Asan';
    case 'Medium':
      return 'Orta';
    case 'Hard':
      return 'Çətin';
  }
}

export function resolveAssetUrl(
  apiBaseUrl: string,
  relativePath: string | null | undefined,
  assetsBaseUrl?: string,
): string | null {
  if (!relativePath) {
    return null;
  }
  const trimmed = relativePath.trim();
  if (trimmed.length === 0) {
    return null;
  }
  if (/^https?:\/\//i.test(trimmed)) {
    return trimmed;
  }
  const normalizedPath = trimmed.startsWith('/') ? trimmed : `/${trimmed}`;
  const isUpload = normalizedPath.startsWith('/uploads/');
  const chosenBase = (isUpload ? apiBaseUrl : (assetsBaseUrl ?? apiBaseUrl)).replace(/\/+$/, '');
  return `${chosenBase}${normalizedPath}`;
}

export function sanitizeOtpCode(raw: string): string {
  return raw.replace(/\D/g, '').slice(0, 6);
}

export function validateEmailLoginDetails(fullName: string, email: string): string | null {
  if (fullName.trim().length < 2) {
    return 'Ad və soyadı yazın.';
  }
  if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
    return 'Email ünvanı düzgün deyil.';
  }
  return null;
}

export function validateDevLoginDetails(fullName: string, phoneNumber: string): string | null {
  if (fullName.trim().length < 2) {
    return 'Ad və soyadı yazın.';
  }
  const digits = phoneNumber.replace(/\D/g, '');
  if (digits.length < 7) {
    return 'Telefon nömrəsi düzgün deyil.';
  }
  return null;
}
