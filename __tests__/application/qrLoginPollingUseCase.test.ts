import {
  createQrLoginPollingController,
  type QrLoginFlowState,
} from '@application/useCases/qrLoginPollingUseCase';
import type { AuthRepository } from '@domain/ports/authRepository';

function createMockAuthRepo(overrides: Partial<AuthRepository> = {}): AuthRepository {
  return {
    startQrLogin: jest.fn().mockResolvedValue({
      code: 'ABC123',
      pollSecret: 'sec-1',
      expiresAtUtc: '2026-12-01T12:05:00Z',
      secondsToLive: 300,
      appConfirmUrl: 'https://qrlog.example.az/confirm?code=ABC123',
    }),
    pollQrLogin: jest.fn().mockResolvedValue({ status: 'pending' }),
    endQrLogin: jest.fn().mockResolvedValue(undefined),
    getEmailLoginEnabled: jest.fn().mockResolvedValue(false),
    startEmailLogin: jest.fn(),
    verifyEmailLogin: jest.fn(),
    ...overrides,
  };
}

describe('qrLoginPollingUseCase', () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('starts QR login, polls, and invokes onConfirmed exactly once', async () => {
    const states: QrLoginFlowState[] = [];
    const onConfirmed = jest.fn();
    const authRepo = createMockAuthRepo({
      pollQrLogin: jest
        .fn()
        .mockResolvedValueOnce({ status: 'pending' })
        .mockResolvedValueOnce({
          status: 'confirmed',
          fullName: 'Nigar Məmmədova',
          phoneNumber: '+994501112233',
          signInTicket: 'ticket-99',
        }),
    });

    const controller = createQrLoginPollingController({
      authRepo,
      onStateChange: (s) => states.push(s),
      onConfirmed,
      now: () => 1_000_000,
    });

    await controller.start();
    expect(controller.getState().kind).toBe('waiting');

    await controller.pollOnce();
    expect(controller.getState().kind).toBe('confirmed');
    expect(onConfirmed).toHaveBeenCalledTimes(1);
    expect(onConfirmed).toHaveBeenCalledWith({
      fullName: 'Nigar Məmmədova',
      phoneNumber: '+994501112233',
      signInTicket: 'ticket-99',
    });

    // Extra poll after confirmation is ignored.
    await controller.pollOnce();
    expect(onConfirmed).toHaveBeenCalledTimes(1);
    controller.stop();
  });

  it('transitions to expired when server returns expired', async () => {
    const authRepo = createMockAuthRepo({
      pollQrLogin: jest.fn().mockResolvedValue({ status: 'expired' }),
    });

    const controller = createQrLoginPollingController({
      authRepo,
      onStateChange: jest.fn(),
      onConfirmed: jest.fn(),
    });

    await controller.start();
    expect(controller.getState().kind).toBe('expired');
    controller.stop();
  });

  it('tolerates transient poll failures and errors after threshold', async () => {
    const authRepo = createMockAuthRepo({
      pollQrLogin: jest.fn().mockRejectedValue(new Error('timeout')),
    });

    const controller = createQrLoginPollingController({
      authRepo,
      onStateChange: jest.fn(),
      onConfirmed: jest.fn(),
      toleratedFailures: 2,
    });

    await controller.start(); // failure #1
    expect(controller.getState().kind).toBe('waiting');
    await controller.pollOnce(); // failure #2
    expect(controller.getState().kind).toBe('waiting');
    await controller.pollOnce(); // failure #3 > 2
    expect(controller.getState().kind).toBe('error');
    controller.stop();
  });
});
