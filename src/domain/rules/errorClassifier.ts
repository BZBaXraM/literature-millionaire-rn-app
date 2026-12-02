import type { ExpiredReason } from '../models/game';

export type CampaignErrorKind = 'no-active' | 'multiple' | 'unavailable' | 'unexpected';

export interface UserFacingCopy {
  title: string;
  text: string;
}

const CAMPAIGN_ERROR_COPY: Record<CampaignErrorKind, UserFacingCopy> = {
  'no-active': {
    title: 'Hazırda aktiv bilik yarışı yoxdur',
    text: 'Yeni kateqoriyalar tezliklə əlavə olunacaq.',
  },
  multiple: {
    title: 'Kateqoriya tənzimlənməsində xəta var',
    text: 'Eyni vaxtda bir neçə kampaniya aktivdir. Zəhmət olmasa, inzibatçıya müraciət edin.',
  },
  unavailable: {
    title: 'Serverlə əlaqə yoxdur',
    text: 'Şəbəkə bağlantısını yoxlayın və yenidən cəhd edin.',
  },
  unexpected: {
    title: 'Gözlənilməz xəta baş verdi',
    text: 'Bir az sonra yenidən cəhd edin.',
  },
};

export function getCampaignErrorCopy(kind: CampaignErrorKind): UserFacingCopy {
  return CAMPAIGN_ERROR_COPY[kind];
}

export function classifyCampaignStatus(
  status: number | undefined,
  code: string | undefined,
): CampaignErrorKind {
  if (status === undefined) return 'unavailable';
  if (code === 'NO_ACTIVE_CAMPAIGN') return 'no-active';
  if (code === 'MULTIPLE_ACTIVE_CAMPAIGNS') return 'multiple';
  if (status === 502 || status === 503 || status === 504) return 'unavailable';
  return 'unexpected';
}

export class CampaignLoadError extends Error {
  readonly kind: CampaignErrorKind;

  constructor(kind: CampaignErrorKind) {
    super(CAMPAIGN_ERROR_COPY[kind].title);
    this.name = 'CampaignLoadError';
    this.kind = kind;
  }
}

export class EmailLoginError extends Error {
  readonly code: string | null;
  readonly retryAfterSeconds: number | null;
  readonly attemptsLeft: number | null;

  constructor(
    message: string,
    code: string | null,
    retryAfterSeconds: number | null = null,
    attemptsLeft: number | null = null,
  ) {
    super(message);
    this.name = 'EmailLoginError';
    this.code = code;
    this.retryAfterSeconds = retryAfterSeconds;
    this.attemptsLeft = attemptsLeft;
  }
}

export class GameStartError extends Error {
  readonly code: string | null;

  constructor(message: string, code: string | null) {
    super(message);
    this.name = 'GameStartError';
    this.code = code;
  }
}

export function mapGameStartFailure(
  status: number | undefined,
  code: string | undefined,
): GameStartError {
  const normalizedCode = code ?? (status === 400 ? 'VALIDATION' : null);

  if (normalizedCode === 'SIGN_IN_EXPIRED') {
    return new GameStartError(
      'Girişin vaxtı bitib. Yenidən daxil olun: QRLog ilə təsdiqləyin və ya email kodunu yenidən istəyin.',
      normalizedCode,
    );
  }
  if (normalizedCode === 'SIGN_IN_REQUIRED') {
    return new GameStartError(
      'Yarışa QRLog və ya email ilə daxil olmaq lazımdır.',
      normalizedCode,
    );
  }
  if (status === 404 && (normalizedCode === 'NO_ACTIVE_CAMPAIGN' || normalizedCode === 'CAMPAIGN_NOT_FOUND')) {
    return new GameStartError('Bu kateqoriya artıq mövcud deyil.', normalizedCode);
  }
  if (status === 409 && normalizedCode === 'CAMPAIGN_NOT_ACTIVE') {
    return new GameStartError('Bu kateqoriya hazırda aktiv deyil.', normalizedCode);
  }
  if (normalizedCode === 'ATTEMPT_LIMIT_REACHED') {
    return new GameStartError(
      'Bu kampaniyada artıq iştirak etmisiniz. Hər telefon nömrəsi və ya email ilə yalnız bir dəfə iştirak etmək mümkündür.',
      normalizedCode,
    );
  }
  if (normalizedCode === 'ATTEMPT_CONFLICT') {
    return new GameStartError(
      'Cəhd qeydə alına bilmədi. Zəhmət olmasa yenidən cəhd edin.',
      normalizedCode,
    );
  }
  if (normalizedCode === 'DATABASE_ERROR') {
    return new GameStartError(
      'Müvəqqəti server xətası. Zəhmət olmasa yenidən cəhd edin.',
      normalizedCode,
    );
  }
  if (status === 400) {
    return new GameStartError('Ad, soyad və ya telefon nömrəsi düzgün deyil.', normalizedCode);
  }
  if (status === 409) {
    return new GameStartError('Bu kampaniya üçün kifayət qədər sual yoxdur.', normalizedCode);
  }
  return new GameStartError('Oyunu başlatmaq mümkün olmadı. Server cavab vermir.', normalizedCode);
}

export class SessionInvalidError extends Error {
  readonly reason: ExpiredReason;

  constructor(reason: ExpiredReason) {
    super(getExpiredMessage(reason));
    this.name = 'SessionInvalidError';
    this.reason = reason;
  }
}

export function getExpiredMessage(reason: ExpiredReason): string {
  switch (reason) {
    case 'SESSION_NOT_FOUND':
      return 'Oyun sessiyasının vaxtı bitib.';
    case 'UNEXPECTED_QUESTION':
      return 'Bu sual artıq bağlanıb və oyun davam etdirilə bilmir.';
    case 'GAME_OVER':
      return 'Bu oyun artıq bitib.';
    case 'OTHER':
      return 'Oyun sessiyası artıq etibarlı deyil.';
  }
}

export function classifyExpiredReason(
  status: number | undefined,
  code: string | undefined,
): ExpiredReason {
  if (status === 404) return 'SESSION_NOT_FOUND';
  if (code === 'UNEXPECTED_QUESTION') return 'UNEXPECTED_QUESTION';
  if (code === 'GAME_OVER') return 'GAME_OVER';
  return 'OTHER';
}

export class QuestionTimeRemainingError extends Error {
  constructor() {
    super('Sualın vaxtı hələ bitməyib.');
    this.name = 'QuestionTimeRemainingError';
  }
}
