import React from 'react';
import { fireEvent, render, waitFor } from '@testing-library/react-native';
import type { AuthRepository } from '@domain/ports/authRepository';
import { EmailLoginError } from '@domain/rules/errorClassifier';
import { EmailLoginForm } from '@features/auth/components/EmailLoginForm';

function createAuthRepo(overrides: Partial<AuthRepository> = {}): AuthRepository {
  return {
    startQrLogin: jest.fn(),
    pollQrLogin: jest.fn(),
    endQrLogin: jest.fn(),
    getEmailLoginEnabled: jest.fn().mockResolvedValue(true),
    startEmailLogin: jest.fn().mockResolvedValue({
      loginId: 'login-1',
      email: 'leyla@mail.az',
      secondsToLive: 300,
      resendAfterSeconds: 30,
    }),
    verifyEmailLogin: jest.fn().mockResolvedValue({
      fullName: 'Leyla Əliyeva',
      email: 'leyla@mail.az',
      signInTicket: 'ticket-email-77',
    }),
    ...overrides,
  };
}

describe('EmailLoginForm', () => {
  it('validates input, requests 6-digit code, and verifies OTP', async () => {
    const authRepo = createAuthRepo();
    const onVerified = jest.fn();

    const { getByTestId, findByTestId } = await render(
      <EmailLoginForm authRepo={authRepo} onVerified={onVerified} />,
    );

    await fireEvent.changeText(getByTestId('email-name-input'), 'Leyla Əliyeva');
    await fireEvent.changeText(getByTestId('email-address-input'), 'leyla@mail.az');
    await fireEvent.press(getByTestId('email-send-btn'));

    const codeInput = await findByTestId('email-code-input');
    await fireEvent.changeText(codeInput, '123456');
    await fireEvent.press(getByTestId('email-verify-btn'));

    await waitFor(() => {
      expect(onVerified).toHaveBeenCalledWith({
        fullName: 'Leyla Əliyeva',
        email: 'leyla@mail.az',
        signInTicket: 'ticket-email-77',
      });
    });
  });

  it('displays server rate-limit error on 429', async () => {
    const authRepo = createAuthRepo({
      startEmailLogin: jest
        .fn()
        .mockRejectedValue(new EmailLoginError('Çox tez-tez cəhd edilir.', 'RATE_LIMITED', 60)),
    });

    const { getByTestId, findByTestId } = await render(
      <EmailLoginForm
        authRepo={authRepo}
        initialName="Leyla Əliyeva"
        initialEmail="leyla@mail.az"
        onVerified={jest.fn()}
      />,
    );

    await fireEvent.press(getByTestId('email-send-btn'));
    const errorText = await findByTestId('email-error-text');
    expect(errorText.props.children).toBe('Çox tez-tez cəhd edilir.');
  });
});
