import type { EmailLoginStarted, EmailLoginVerified } from '../models/auth';

export interface AuthRepository {
  getEmailLoginEnabled(signal?: AbortSignal): Promise<boolean>;
  startEmailLogin(fullName: string, email: string): Promise<EmailLoginStarted>;
  verifyEmailLogin(loginId: string, code: string): Promise<EmailLoginVerified>;
}
