import type { EmailLoginStarted, EmailLoginVerified } from '@domain/models/auth';
import type { AuthRepository } from '@domain/ports/authRepository';
import { EmailLoginError } from '@domain/rules/errorClassifier';
import { sanitizeOtpCode, validateEmailLoginDetails } from '@domain/rules/formatting';

export async function requestEmailCodeUseCase(
  fullName: string,
  email: string,
  authRepo: AuthRepository,
): Promise<EmailLoginStarted> {
  const validationError = validateEmailLoginDetails(fullName, email);
  if (validationError) {
    throw new EmailLoginError(validationError, 'VALIDATION');
  }
  return authRepo.startEmailLogin(fullName.trim(), email.trim());
}

export async function verifyEmailCodeUseCase(
  loginId: string,
  rawCode: string,
  authRepo: AuthRepository,
): Promise<EmailLoginVerified> {
  const digits = sanitizeOtpCode(rawCode);
  if (digits.length !== 6) {
    throw new EmailLoginError('Məktubdakı 6 rəqəmli kodu yazın.', 'VALIDATION');
  }
  return authRepo.verifyEmailLogin(loginId, digits);
}
