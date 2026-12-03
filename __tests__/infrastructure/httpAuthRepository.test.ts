import { AxiosError, type AxiosInstance } from 'axios';
import { EmailLoginError } from '@domain/rules/errorClassifier';
import { createHttpAuthRepository } from '@infrastructure/http/httpAuthRepository';

function makeAxiosError(status: number, data?: unknown): AxiosError {
  return new AxiosError(
    `Request failed with status ${status}`,
    'ERR_BAD_REQUEST',
    undefined,
    undefined,
    {
      status,
      statusText: 'Error',
      headers: {},
      config: {} as never,
      data,
    },
  );
}

describe('httpAuthRepository', () => {
  it('startEmailLogin maps 429 into EmailLoginError with retryAfterSeconds', async () => {
    const client = {
      get: jest.fn(),
      post: jest.fn().mockRejectedValueOnce(
        makeAxiosError(429, {
          code: 'EMAIL_CODE_COOLDOWN',
          detail: 'Bir az gözləyin',
          retryAfterSeconds: 42,
        }),
      ),
    } as unknown as AxiosInstance;

    const repo = createHttpAuthRepository(client);
    try {
      await repo.startEmailLogin('Leyla', 'leyla@mail.az');
      fail('Expected EmailLoginError');
    } catch (err) {
      expect(err).toBeInstanceOf(EmailLoginError);
      const emailErr = err as EmailLoginError;
      expect(emailErr.code).toBe('EMAIL_CODE_COOLDOWN');
      expect(emailErr.retryAfterSeconds).toBe(42);
    }
  });

  it('throws ZodError when API returns broken contract on startEmailLogin', async () => {
    const client = {
      get: jest.fn(),
      post: jest.fn().mockResolvedValueOnce({ data: { invalid: true } }),
    } as unknown as AxiosInstance;

    const repo = createHttpAuthRepository(client);
    await expect(repo.startEmailLogin('Aysel', 'a@b.az')).rejects.toThrow();
  });

  it('returns false on network error for getEmailLoginEnabled', async () => {
    const client = {
      get: jest.fn().mockRejectedValueOnce(new Error('offline')),
      post: jest.fn(),
    } as unknown as AxiosInstance;

    const repo = createHttpAuthRepository(client);
    await expect(repo.getEmailLoginEnabled()).resolves.toBe(false);
  });

  it('supports happy paths for getEmailLoginEnabled, startEmailLogin, and verifyEmailLogin', async () => {
    const client = {
      get: jest.fn().mockResolvedValueOnce({ data: { enabled: true } }),
      post: jest
        .fn()
        .mockResolvedValueOnce({
          data: {
            loginId: 'l-1',
            email: 'a@b.az',
            secondsToLive: 300,
            resendAfterSeconds: 30,
          },
        })
        .mockResolvedValueOnce({
          data: {
            fullName: 'Aysel',
            email: 'a@b.az',
            signInTicket: 't-1',
          },
        })
        .mockRejectedValueOnce(makeAxiosError(429, undefined)),
    } as unknown as AxiosInstance;

    const repo = createHttpAuthRepository(client);
    expect(await repo.getEmailLoginEnabled()).toBe(true);
    expect(await repo.startEmailLogin('Aysel', 'a@b.az')).toEqual({
      loginId: 'l-1',
      email: 'a@b.az',
      secondsToLive: 300,
      resendAfterSeconds: 30,
    });
    expect(await repo.verifyEmailLogin('l-1', '123456')).toEqual({
      fullName: 'Aysel',
      email: 'a@b.az',
      signInTicket: 't-1',
    });
    await expect(repo.verifyEmailLogin('l-1', '000000')).rejects.toBeInstanceOf(EmailLoginError);
  });
});
