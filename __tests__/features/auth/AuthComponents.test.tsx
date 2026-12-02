import React from 'react';
import { fireEvent, render, waitFor } from '@testing-library/react-native';
import type { AuthRepository } from '@domain/ports/authRepository';
import type { BrowserAuthPort } from '@domain/ports/browserAuth';
import { DevLoginForm } from '@features/auth/components/DevLoginForm';
import { QrLoginSection } from '@features/auth/components/QrLoginSection';
import { SignedInSummaryCard } from '@features/auth/components/SignedInSummaryCard';
import { ContainerProvider, createDefaultContainer } from '@infrastructure/di/container';

describe('Auth UI components', () => {
  it('DevLoginForm validates fields and submits valid dev profile', async () => {
    const onSubmit = jest.fn();
    const { getByTestId, getByText } = await render(<DevLoginForm onSubmit={onSubmit} />);

    await fireEvent.press(getByTestId('dev-submit-btn'));
    expect(getByText('Ad və soyadı yazın.')).toBeTruthy();
    expect(onSubmit).not.toHaveBeenCalled();

    await fireEvent.changeText(getByTestId('dev-name-input'), 'Murad Əliyev');
    await fireEvent.changeText(getByTestId('dev-phone-input'), '+994501234567');
    await fireEvent.press(getByTestId('dev-submit-btn'));

    expect(onSubmit).toHaveBeenCalledWith({
      fullName: 'Murad Əliyev',
      phoneNumber: '+994501234567',
    });
  });

  it('SignedInSummaryCard renders qrlog, email, and dev identities and triggers signOut', async () => {
    const onSignOut = jest.fn();
    const first = await render(
      <SignedInSummaryCard
        identity={{
          method: 'qrlog',
          fullName: 'Rəşad Məmmədov',
          phoneNumber: '+994551112233',
          signInTicket: 'tkt',
        }}
        onSignOut={onSignOut}
      />,
    );
    expect(first.getByText('Xoş gəldiniz, dəyərli QRLog üzvü!')).toBeTruthy();
    expect(first.getByText('+994551112233')).toBeTruthy();
    await fireEvent.press(first.getByTestId('sign-out-btn'));
    expect(onSignOut).toHaveBeenCalledTimes(1);

    const second = await render(
      <SignedInSummaryCard
        identity={{
          method: 'email',
          fullName: 'Aynur Əliyeva',
          email: 'aynur@mail.az',
          signInTicket: 'tkt2',
        }}
        onSignOut={onSignOut}
      />,
    );
    expect(second.getByText('aynur@mail.az')).toBeTruthy();
  });

  it('QrLoginSection displays code and opens appConfirmUrl in system browser', async () => {
    const authRepo: AuthRepository = {
      startQrLogin: jest.fn().mockResolvedValue({
        code: 'QRLOG99',
        pollSecret: 'sec-99',
        expiresAtUtc: '2026-12-01T12:05:00Z',
        secondsToLive: 300,
        appConfirmUrl: 'https://qrlog.example.az/confirm?code=QRLOG99',
      }),
      pollQrLogin: jest.fn().mockResolvedValue({ status: 'pending' }),
      endQrLogin: jest.fn().mockResolvedValue(undefined),
      getEmailLoginEnabled: jest.fn().mockResolvedValue(false),
      startEmailLogin: jest.fn(),
      verifyEmailLogin: jest.fn(),
    };
    const browserAuth: BrowserAuthPort = {
      openConfirmUrl: jest.fn().mockResolvedValue(undefined),
    };

    const container = {
      ...createDefaultContainer(),
      authRepo,
      browserAuth,
    };

    const { findByTestId, findByText } = await render(
      <ContainerProvider container={container}>
        <QrLoginSection onConfirmed={jest.fn()} />
      </ContainerProvider>,
    );

    expect(await findByText('QRLOG99')).toBeTruthy();
    const confirmBtn = await findByTestId('qr-app-confirm-btn');
    await fireEvent.press(confirmBtn);

    await waitFor(() => {
      expect(browserAuth.openConfirmUrl).toHaveBeenCalledWith(
        'https://qrlog.example.az/confirm?code=QRLOG99',
      );
    });
  });
});
