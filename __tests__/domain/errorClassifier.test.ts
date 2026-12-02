import {
  CampaignLoadError,
  EmailLoginError,
  QuestionTimeRemainingError,
  SessionInvalidError,
  classifyCampaignStatus,
  classifyExpiredReason,
  getCampaignErrorCopy,
  getExpiredMessage,
  mapGameStartFailure,
} from '@domain/rules/errorClassifier';

describe('errorClassifier domain rules', () => {
  it('classifies campaign load status codes', () => {
    expect(classifyCampaignStatus(undefined, undefined)).toBe('unavailable');
    expect(classifyCampaignStatus(404, 'NO_ACTIVE_CAMPAIGN')).toBe('no-active');
    expect(classifyCampaignStatus(500, 'MULTIPLE_ACTIVE_CAMPAIGNS')).toBe('multiple');
    expect(classifyCampaignStatus(503, undefined)).toBe('unavailable');
    expect(classifyCampaignStatus(500, 'OTHER')).toBe('unexpected');
  });

  it('provides Azerbaijani campaign error copy and constructs CampaignLoadError', () => {
    const err = new CampaignLoadError('no-active');
    expect(err.kind).toBe('no-active');
    expect(err.message).toBe(getCampaignErrorCopy('no-active').title);
    expect(getCampaignErrorCopy('unavailable').text).toContain('Şəbəkə');
  });

  it('maps all game start error codes cleanly without exposing raw backend text', () => {
    expect(mapGameStartFailure(401, 'SIGN_IN_EXPIRED').code).toBe('SIGN_IN_EXPIRED');
    expect(mapGameStartFailure(401, 'SIGN_IN_REQUIRED').code).toBe('SIGN_IN_REQUIRED');
    expect(mapGameStartFailure(404, 'NO_ACTIVE_CAMPAIGN').message).toContain('mövcud deyil');
    expect(mapGameStartFailure(404, 'CAMPAIGN_NOT_FOUND').message).toContain('mövcud deyil');
    expect(mapGameStartFailure(409, 'CAMPAIGN_NOT_ACTIVE').message).toContain('aktiv deyil');
    expect(mapGameStartFailure(409, 'ATTEMPT_LIMIT_REACHED').message).toContain('artıq iştirak');
    expect(mapGameStartFailure(409, 'ATTEMPT_CONFLICT').message).toContain('qeydə alına bilmədi');
    expect(mapGameStartFailure(500, 'DATABASE_ERROR').message).toContain('Müvəqqəti server');
    expect(mapGameStartFailure(400, undefined).code).toBe('VALIDATION');
    expect(mapGameStartFailure(409, 'INSUFFICIENT_DIFFICULTY_QUESTIONS').message).toContain(
      'kifayət qədər sual',
    );
    expect(mapGameStartFailure(undefined, undefined).message).toContain('Server cavab vermir');
  });

  it('classifies session expired reasons and builds typed errors', () => {
    expect(classifyExpiredReason(404, undefined)).toBe('SESSION_NOT_FOUND');
    expect(classifyExpiredReason(409, 'UNEXPECTED_QUESTION')).toBe('UNEXPECTED_QUESTION');
    expect(classifyExpiredReason(409, 'GAME_OVER')).toBe('GAME_OVER');
    expect(classifyExpiredReason(409, 'UNKNOWN')).toBe('OTHER');

    const sessionErr = new SessionInvalidError('SESSION_NOT_FOUND');
    expect(sessionErr.reason).toBe('SESSION_NOT_FOUND');
    expect(sessionErr.message).toBe(getExpiredMessage('SESSION_NOT_FOUND'));
    expect(getExpiredMessage('UNEXPECTED_QUESTION')).toContain('bağlanıb');
    expect(getExpiredMessage('GAME_OVER')).toContain('bitib');
    expect(getExpiredMessage('OTHER')).toContain('etibarlı deyil');

    const timeErr = new QuestionTimeRemainingError();
    expect(timeErr.name).toBe('QuestionTimeRemainingError');

    const emailErr = new EmailLoginError('Limit', 'RATE_LIMITED', 45, 2);
    expect(emailErr.retryAfterSeconds).toBe(45);
    expect(emailErr.attemptsLeft).toBe(2);
  });
});
