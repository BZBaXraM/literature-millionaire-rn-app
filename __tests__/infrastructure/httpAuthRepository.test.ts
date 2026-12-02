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
  it('pollQrLogin returns expired on 404 and rethrows 500 errors', async () => {
    const client = {
      get: jest
        .fn()
        .mockRejectedValueOnce(makeAxiosError(404, { code: 'LOGIN_NOT_FOUND' }))
        .mockRejectedValueOnce(makeAxiosError(500)),
      post: jest.fn(),
      delete: jest.fn(),
    } as unknown as AxiosInstance;

    const repo = createHttpAuthRepository(client);
    await expect(repo.pollQrLogin('CODE1', 'sec')).resolves.toEqual({ status: 'expired' });
    await expect(repo.pollQrLogin('CODE1', 'sec')).rejects.toThrow();
  });

  it('pollQrLogin returns confirmed identity and pending status properly', async () => {
    const client = {
      get: jest
        .fn()
        .mockResolvedValueOnce({ data: { status: 'pending' } })
        .mockResolvedValueOnce({
          data: {
            status: 'confirmed',
            fullName: 'Elvin Qasımov',
            phoneNumber: '+994501234567',
            signInTicket: 'tkt-1',
          },
        }),
      post: jest.fn(),
      delete: jest.fn(),
    } as unknown as AxiosInstance;

    const repo = createHttpAuthRepository(client);
    await expect(repo.pollQrLogin('C1', 'S1')).resolves.toEqual({ status: 'pending' });
    await expect(repo.pollQrLogin('C1', 'S1')).resolves.toEqual({
      status: 'confirmed',
      fullName: 'Elvin Qasımov',
      phoneNumber: '+994501234567',
      signInTicket: 'tkt-1',
    });
  });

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
      delete: jest.fn(),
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

  it('throws ZodError when API returns broken contract on startQrLogin', async () => {
    const client = {
      get: jest.fn(),
      post: jest.fn().mockResolvedValueOnce({ data: { invalid: true } }),
      delete: jest.fn(),
    } as unknown as AxiosInstance;

    const repo = createHttpAuthRepository(client);
    await expect(repo.startQrLogin()).rejects.toThrow();
  });

  it('swallows network errors on endQrLogin and getEmailLoginEnabled', async () => {
    const client = {
      get: jest.fn().mockRejectedValueOnce(new Error('offline')),
      post: jest.fn(),
      delete: jest.fn().mockRejectedValueOnce(new Error('offline')),
    } as unknown as AxiosInstance;

    const repo = createHttpAuthRepository(client);
    await expect(repo.endQrLogin()).resolves.toBeUndefined();
    await expect(repo.getEmailLoginEnabled()).resolves.toBe(false);
  });

  it('supports happy paths for startQrLogin, getEmailLoginEnabled, startEmailLogin, and verifyEmailLogin', async () => {
    const client = {
      get: jest.fn().mockResolvedValueOnce({ data: { enabled: true } }),
      post: jest
        .fn()
        .mockResolvedValueOnce({
          data: {
            code: 'XYZ',
            pollSecret: 'sec',
            expiresAtUtc: '2026-12-01T12:05:00Z',
            secondsToLive: 300,
            appConfirmUrl: null,
          },
        })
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
      delete: jest.fn().mockResolvedValueOnce({}),
    } as unknown as AxiosInstance;

    const repo = createHttpAuthRepository(client);
    expect(await repo.getEmailLoginEnabled()).toBe(true);
    expect(await repo.startQrLogin()).toEqual({
      code: 'XYZ',
      pollSecret: 'sec',
      expiresAtUtc: '2026-12-01T12:05:00Z',
      secondsToLive: 300,
      appConfirmUrl: null,
    });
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
