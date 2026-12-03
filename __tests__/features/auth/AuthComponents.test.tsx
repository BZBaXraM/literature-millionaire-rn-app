import React from 'react';
import { fireEvent, render } from '@testing-library/react-native';
import { DevLoginForm } from '@features/auth/components/DevLoginForm';
import { SignedInSummaryCard } from '@features/auth/components/SignedInSummaryCard';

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

  it('SignedInSummaryCard renders email and dev identities and triggers signOut', async () => {
    const onSignOut = jest.fn();
    const first = await render(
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
    expect(first.getByText('Xoş gəldiniz!')).toBeTruthy();
    expect(first.getByText('aynur@mail.az')).toBeTruthy();
    await fireEvent.press(first.getByTestId('sign-out-btn'));
    expect(onSignOut).toHaveBeenCalledTimes(1);

    const second = await render(
      <SignedInSummaryCard
        identity={{
          method: 'dev',
          fullName: 'Rəşad Məmmədov',
          phoneNumber: '+994551112233',
        }}
        onSignOut={onSignOut}
      />,
    );
    expect(second.getByText('+994551112233')).toBeTruthy();
  });
});
