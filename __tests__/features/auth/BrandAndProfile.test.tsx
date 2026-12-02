import React from 'react';
import { fireEvent, render } from '@testing-library/react-native';
import { useAuthStore } from '@application/stores/useAuthStore';
import { useThemeStore } from '@application/stores/useThemeStore';
import { ProfileScreen } from '@features/auth/screens/ProfileScreen';
import { ContainerProvider, createDefaultContainer } from '@infrastructure/di/container';
import { BrandMark } from '@shared/components/BrandMark';
import { getInitials } from '@shared/utils/initials';

const mockPush = jest.fn();

jest.mock('expo-router', () => ({
  useRouter: () => ({
    push: mockPush,
    replace: jest.fn(),
    back: jest.fn(),
  }),
}));

describe('BrandMark, initials & ProfileScreen', () => {
  beforeEach(() => {
    mockPush.mockClear();
    useAuthStore.setState({ identity: null, hydrated: true });
    useThemeStore.getState().resetForTests();
  });

  it('extracts two-letter initials cleanly', () => {
    expect(getInitials('Leyla Əliyeva')).toBe('LƏ');
    expect(getInitials('Murad')).toBe('MU');
    expect(getInitials('   ')).toBe('K2');
  });

  it('renders BrandMark in framed and unframed modes', async () => {
    const framed = await render(<BrandMark size="md" />);
    expect(framed.getByTestId('brand-mark')).toBeTruthy();

    const unframed = await render(<BrandMark size="sm" framed={false} testID="brand-plain" />);
    expect(unframed.getByTestId('brand-plain')).toBeTruthy();
  });

  it('renders guest ProfileScreen and navigates to /auth on sign-in press', async () => {
    const { getByTestId } = await render(
      <ContainerProvider container={createDefaultContainer()}>
        <ProfileScreen />
      </ContainerProvider>,
    );

    expect(getByTestId('profile-guest-card')).toBeTruthy();
    await fireEvent.press(getByTestId('profile-sign-in-btn'));
    expect(mockPush).toHaveBeenCalledWith('/auth');
  });

  it('renders signed-in ProfileScreen with identity details and handles sign-out', async () => {
    useAuthStore.setState({
      identity: {
        method: 'qrlog',
        fullName: 'Aysel Həsənova',
        phoneNumber: '+994501112233',
        signInTicket: 'ticket-1',
      },
      hydrated: true,
    });

    const { getByTestId, getByText } = await render(
      <ContainerProvider container={createDefaultContainer()}>
        <ProfileScreen />
      </ContainerProvider>,
    );

    expect(getByTestId('profile-signed-in-card')).toBeTruthy();
    expect(getByText('Aysel Həsənova')).toBeTruthy();
    expect(getByText('+994501112233')).toBeTruthy();
    await fireEvent.press(getByTestId('profile-sign-out-btn'));
  });

  it('switches theme preference between dark, light, and system in ProfileScreen', async () => {
    const { getByTestId, getByText } = await render(
      <ContainerProvider container={createDefaultContainer()}>
        <ProfileScreen />
      </ContainerProvider>,
    );

    await fireEvent.press(getByTestId('theme-option-dark'));
    expect(useThemeStore.getState().preference).toBe('dark');
    expect(getByText('Tünd mövzu aktivdir')).toBeTruthy();

    await fireEvent.press(getByTestId('theme-option-light'));
    expect(useThemeStore.getState().preference).toBe('light');
    expect(getByText('Açıq mövzu aktivdir')).toBeTruthy();

    await fireEvent.press(getByTestId('theme-option-system'));
    expect(useThemeStore.getState().preference).toBe('system');
  });
});
