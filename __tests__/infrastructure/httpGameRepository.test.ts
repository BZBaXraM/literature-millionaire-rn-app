import { AxiosError, type AxiosInstance } from 'axios';
import {
  GameStartError,
  QuestionTimeRemainingError,
  SessionInvalidError,
} from '@domain/rules/errorClassifier';
import { createHttpGameRepository } from '@infrastructure/http/httpGameRepository';

function makeAxiosError(status: number, data?: unknown): AxiosError {
  return new AxiosError('Err', 'ERR_BAD_REQUEST', undefined, undefined, {
    status,
    statusText: 'Err',
    headers: {},
    config: {} as never,
    data,
  });
}

describe('httpGameRepository', () => {
  it('maps start 409 ATTEMPT_LIMIT_REACHED to GameStartError', async () => {
    const client = {
      post: jest.fn().mockRejectedValue(makeAxiosError(409, { code: 'ATTEMPT_LIMIT_REACHED' })),
    } as unknown as AxiosInstance;

    const repo = createHttpGameRepository(client);
    await expect(repo.start({ campaignId: 1, signInTicket: 't' })).rejects.toBeInstanceOf(
      GameStartError,
    );
  });

  it('maps timeout 409 QUESTION_TIME_REMAINING to QuestionTimeRemainingError', async () => {
    const client = {
      post: jest
        .fn()
        .mockRejectedValue(makeAxiosError(409, { code: 'QUESTION_TIME_REMAINING' })),
    } as unknown as AxiosInstance;

    const repo = createHttpGameRepository(client);
    await expect(repo.submitTimeout('sess-1', 10)).rejects.toBeInstanceOf(
      QuestionTimeRemainingError,
    );
  });

  it('maps answer 404 to SessionInvalidError(SESSION_NOT_FOUND)', async () => {
    const client = {
      post: jest.fn().mockRejectedValue(makeAxiosError(404)),
    } as unknown as AxiosInstance;

    const repo = createHttpGameRepository(client);
    await expect(repo.submitAnswer('sess-1', 10, 'A')).rejects.toEqual(
      expect.objectContaining({
        name: 'SessionInvalidError',
        reason: 'SESSION_NOT_FOUND',
      }),
    );
    await expect(repo.submitAnswer('sess-1', 10, 'A')).rejects.toBeInstanceOf(SessionInvalidError);
  });
});
