import { isAxiosError, type AxiosInstance } from 'axios';
import type {
  EmailLoginStarted,
  EmailLoginVerified,
  QrLoginPollResult,
  QrLoginStarted,
} from '@domain/models/auth';
import type { AuthRepository } from '@domain/ports/authRepository';
import { EmailLoginError } from '@domain/rules/errorClassifier';
import {
  EmailLoginStartedSchema,
  EmailLoginStatusSchema,
  EmailLoginVerifiedSchema,
  ProblemDetailsSchema,
  QrLoginPollResponseSchema,
  QrLoginStartedSchema,
} from './schemas';

function toEmailLoginError(err: unknown): EmailLoginError {
  if (isAxiosError(err) && err.response) {
    const parsedProblem = ProblemDetailsSchema.safeParse(err.response.data);
    const problem = parsedProblem.success ? parsedProblem.data : undefined;

    if (problem?.detail) {
      return new EmailLoginError(
        problem.detail,
        problem.code ?? (err.response.status === 429 ? 'RATE_LIMITED' : null),
        problem.retryAfterSeconds ?? null,
        problem.attemptsLeft ?? null,
      );
    }

    if (err.response.status === 429) {
      return new EmailLoginError(
        'Çox tez-tez cəhd edilir. Bir az gözləyib yenidən yoxlayın.',
        'RATE_LIMITED',
        problem?.retryAfterSeconds ?? null,
        problem?.attemptsLeft ?? null,
      );
    }
  }
  return new EmailLoginError('Serverlə əlaqə alınmadı. Yenidən cəhd edin.', null);
}

export function createHttpAuthRepository(client: AxiosInstance): AuthRepository {
  return {
    async startQrLogin(signal?: AbortSignal): Promise<QrLoginStarted> {
      const { data } = await client.post<unknown>('/api/qrlog-login/start', null, { signal });
      const parsed = QrLoginStartedSchema.parse(data);
      return {
        code: parsed.code,
        pollSecret: parsed.pollSecret,
        expiresAtUtc: parsed.expiresAtUtc,
        secondsToLive: parsed.secondsToLive,
        appConfirmUrl: parsed.appConfirmUrl ?? null,
      };
    },

    async pollQrLogin(
      code: string,
      pollSecret: string,
      signal?: AbortSignal,
    ): Promise<QrLoginPollResult> {
      try {
        const { data } = await client.get<unknown>(
          `/api/qrlog-login/${encodeURIComponent(code)}`,
          {
            params: { secret: pollSecret },
            signal,
          },
        );
        const parsed = QrLoginPollResponseSchema.parse(data);
        if (
          parsed.status === 'confirmed' &&
          parsed.fullName &&
          parsed.phoneNumber &&
          parsed.signInTicket
        ) {
          return {
            status: 'confirmed',
            fullName: parsed.fullName,
            phoneNumber: parsed.phoneNumber,
            signInTicket: parsed.signInTicket,
          };
        }
        return { status: 'pending' };
      } catch (err) {
        if (isAxiosError(err) && err.response?.status === 404) {
          return { status: 'expired' };
        }
        throw err;
      }
    },

    async endQrLogin(signal?: AbortSignal): Promise<void> {
      try {
        await client.delete('/api/qrlog-login/pending', { signal });
      } catch {
        // Network errors during sign-out cleanup are intentionally ignored.
      }
    },

    async getEmailLoginEnabled(signal?: AbortSignal): Promise<boolean> {
      try {
        const { data } = await client.get<unknown>('/api/email-login', { signal });
        const parsed = EmailLoginStatusSchema.parse(data);
        return parsed.enabled;
      } catch {
        return false;
      }
    },

    async startEmailLogin(fullName: string, email: string): Promise<EmailLoginStarted> {
      try {
        const { data } = await client.post<unknown>('/api/email-login/start', {
          fullName,
          email,
        });
        return EmailLoginStartedSchema.parse(data);
      } catch (err) {
        if (err instanceof Error && err.name === 'ZodError') {
          throw err;
        }
        throw toEmailLoginError(err);
      }
    },

    async verifyEmailLogin(loginId: string, code: string): Promise<EmailLoginVerified> {
      try {
        const { data } = await client.post<unknown>('/api/email-login/verify', {
          loginId,
          code,
        });
        return EmailLoginVerifiedSchema.parse(data);
      } catch (err) {
        if (err instanceof Error && err.name === 'ZodError') {
          throw err;
        }
        throw toEmailLoginError(err);
      }
    },
  };
}
