import type {
  EmailLoginStarted,
  EmailLoginVerified,
  QrLoginPollResult,
  QrLoginStarted,
} from '../models/auth';

export interface AuthRepository {
  startQrLogin(signal?: AbortSignal): Promise<QrLoginStarted>;
  pollQrLogin(code: string, pollSecret: string, signal?: AbortSignal): Promise<QrLoginPollResult>;
  endQrLogin(signal?: AbortSignal): Promise<void>;
  getEmailLoginEnabled(signal?: AbortSignal): Promise<boolean>;
  startEmailLogin(fullName: string, email: string): Promise<EmailLoginStarted>;
  verifyEmailLogin(loginId: string, code: string): Promise<EmailLoginVerified>;
}
