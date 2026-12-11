import React, { useEffect, useState } from 'react';
import { ScrollView } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { AlertCircle, Check, Play, Sparkles, Trophy, X } from 'lucide-react-native';
import { useAuthStore } from '@application/stores/useAuthStore';
import { useGameStore } from '@application/stores/useGameStore';
import { startQuizUseCase } from '@application/useCases/startQuizUseCase';
import type { SignInIdentity } from '@domain/models/auth';
import { useAvailableCampaigns } from '@features/campaigns/hooks/useAvailableCampaigns';
import { useContainer } from '@infrastructure/di/container';
import { ActionTileRow } from '@shared/components/ActionTileRow';
import { AppButton } from '@shared/components/AppButton';
import { AuraMeshCard } from '@shared/components/AuraMeshCard';
import { SafeScreen } from '@shared/components/SafeScreen';
import { SegmentedPill } from '@shared/components/SegmentedPill';
import { TopNavBar } from '@shared/components/TopNavBar';
import { useAppPalette } from '@shared/theme/useAppPalette';
import { Alert, AlertText, Card, HStack, Spinner, Text, VStack } from '@shared/ui';
import { DevLoginForm } from '../components/DevLoginForm';
import { EmailLoginForm } from '../components/EmailLoginForm';
import { SignedInSummaryCard } from '../components/SignedInSummaryCard';

type AuthTab = 'email' | 'dev';

function parseCampaignId(raw: string | string[] | undefined): number | null {
  const value = Array.isArray(raw) ? raw[0] : raw;
  if (!value || !/^[1-9]\d*$/.test(value)) return null;
  const parsed = Number(value);
  return Number.isSafeInteger(parsed) ? parsed : null;
}

export function AuthScreen() {
  const router = useRouter();
  const palette = useAppPalette();
  const params = useLocalSearchParams<{ campaignId?: string }>();
  const campaignId = parseCampaignId(params.campaignId);

  const { authRepo, gameRepo, shopRepo, secureStorage } = useContainer();
  const identity = useAuthStore((s) => s.identity);
  const lastEmail = useAuthStore((s) => s.lastEmail);
  const setIdentity = useAuthStore((s) => s.setIdentity);
  const setCoinBalance = useAuthStore((s) => s.setCoinBalance);
  const signOut = useAuthStore((s) => s.signOut);

  const gameStatus = useGameStore((s) => s.status);
  const startError = useGameStore((s) => s.error);
  const startErrorCode = useGameStore((s) => s.errorCode);
  const clearStartError = useGameStore((s) => s.clearStartError);

  const { data: campaigns } = useAvailableCampaigns();
  const selectedCampaign =
    campaignId !== null ? campaigns?.find((c) => c.campaignId === campaignId) ?? null : null;

  const [emailStatus, setEmailStatus] = useState<'checking' | 'enabled' | 'disabled'>('checking');
  const [tab, setTab] = useState<AuthTab>('email');

  useEffect(() => {
    const controller = new AbortController();
    void authRepo.getEmailLoginEnabled(controller.signal).then((enabled) => {
      if (!controller.signal.aborted) {
        setEmailStatus(enabled ? 'enabled' : 'disabled');
      }
    });
    return () => controller.abort();
  }, [authRepo]);

  const handleSignedIn = async (next: SignInIdentity) => {
    clearStartError();
    let enriched: SignInIdentity = next;
    try {
      const session = await shopRepo.createPlayerSession(
        next.method === 'email'
          ? { signInTicket: next.signInTicket }
          : { fullName: next.fullName, phoneNumber: next.phoneNumber },
      );
      enriched = { ...next, playerToken: session.playerToken };
      setCoinBalance(session.coinBalance);
    } catch {
      // Keep base sign-in identity even if player-session endpoint is temporarily unreachable.
    }
    await setIdentity(enriched, secureStorage);
  };

  const handleSignOut = async () => {
    clearStartError();
    if (identity?.playerToken) {
      void shopRepo.revokePlayerSession(identity.playerToken);
    }
    await signOut(secureStorage);
  };

  const handleStartQuiz = async () => {
    if (campaignId === null) {
      router.replace('/');
      return;
    }
    const ok = await startQuizUseCase(
      { campaignId, identity },
      { gameRepo },
    );
    if (ok) {
      router.replace('/game');
    } else if (useGameStore.getState().errorCode === 'SIGN_IN_EXPIRED') {
      await signOut(secureStorage);
    }
  };

  const tabs: { id: AuthTab; label: string }[] = [
    { id: 'email', label: 'Email' },
    ...(__DEV__ ? [{ id: 'dev' as const, label: 'Dev' }] : []),
  ];

  const isStarting = gameStatus === 'starting';

  return (
    <SafeScreen keyboardAvoiding className="px-5">
      <TopNavBar
        title={selectedCampaign ? 'Yarışa giriş' : 'Hesab'}
        onBack={() => router.back()}
      />

      <ScrollView
        contentContainerStyle={{ paddingTop: 8, paddingBottom: 32, gap: 18 }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <AuraMeshCard variant="hero" className="items-center justify-center min-h-[158px]">
          <VStack space="sm" className="items-center">
            <Text
              className="text-[28px] leading-9 font-normal text-center tracking-tight"
              style={{ color: '#FFFFFF' }}
              numberOfLines={2}
            >
              {selectedCampaign ? selectedCampaign.quizMode.title : 'Daxil ol'}
            </Text>

            <HStack
              space="xs"
              className="items-center rounded-full px-4 py-2"
              style={{ backgroundColor: 'rgba(255,255,255,0.14)' }}
            >
              <Sparkles size={13} color="#FFFFFF" strokeWidth={2} />
              <Text size="xs" semibold style={{ color: '#FFFFFF' }}>
                {selectedCampaign
                  ? `${selectedCampaign.questionCount} sual · Keçid: ${selectedCampaign.passingScore}`
                  : 'Kitabxana 2.0 hesabı'}
              </Text>
            </HStack>
          </VStack>
        </AuraMeshCard>

        {!identity && tabs.length > 1 ? (
          <SegmentedPill options={tabs} value={tab} onChange={setTab} />
        ) : null}

        <Card variant="elevated" size="lg">
          {identity ? (
            <SignedInSummaryCard
              identity={identity}
              onSignOut={() => void handleSignOut()}
            />
          ) : tab === 'dev' && __DEV__ ? (
            <DevLoginForm
              onSubmit={(devIdentity) =>
                void handleSignedIn({ method: 'dev', ...devIdentity })
              }
            />
          ) : (
            <VStack space="md">
              {emailStatus === 'disabled' ? (
                <Alert action="warning">
                  <AlertCircle size={18} color={palette.warning} />
                  <AlertText>
                    Email ilə giriş hazırda serverdə aktiv deyil. Bir az sonra yenidən yoxlayın.
                  </AlertText>
                </Alert>
              ) : null}

              <EmailLoginForm
                authRepo={authRepo}
                initialName={lastEmail.fullName}
                initialEmail={lastEmail.email}
                onVerified={(verified) =>
                  void handleSignedIn({ method: 'email', ...verified })
                }
              />
            </VStack>
          )}
        </Card>

        {startError ? (
          <VStack space="sm" testID="start-error-box">
            <Alert action="error">
              <AlertCircle size={18} color={palette.error} />
              <AlertText>{startError}</AlertText>
            </Alert>
            {startErrorCode === 'ATTEMPT_LIMIT_REACHED' && campaignId !== null ? (
              <AppButton
                title="Lider cədvəlinə bax"
                variant="secondary"
                leftIcon={<Trophy size={16} color={palette.text} />}
                onPress={() =>
                  router.push({
                    pathname: '/leaderboard/[campaignId]',
                    params: { campaignId: String(campaignId) },
                  })
                }
              />
            ) : null}
          </VStack>
        ) : null}

        {identity ? (
          <ActionTileRow
            compact
            items={[
              {
                id: 'cancel',
                accessibilityLabel: 'Geri qayıt',
                icon: <X size={20} color={palette.text} strokeWidth={1.9} />,
                onPress: () => router.back(),
              },
              ...(campaignId !== null
                ? [
                    {
                      id: 'leaderboard',
                      accessibilityLabel: 'Lider cədvəli',
                      icon: <Trophy size={19} color={palette.text} strokeWidth={1.9} />,
                      onPress: () =>
                        router.push({
                          pathname: '/leaderboard/[campaignId]',
                          params: { campaignId: String(campaignId) },
                        }),
                    },
                  ]
                : []),
              {
                id: 'start',
                testID: 'start-quiz-btn',
                primary: true,
                disabled: isStarting,
                accessibilityLabel:
                  campaignId !== null ? 'Yarışa başla' : 'Kateqoriyalara qayıt',
                icon: isStarting ? (
                  <Spinner color={palette.onPrimary} size="small" />
                ) : campaignId !== null ? (
                  <Play size={20} color={palette.onPrimary} fill={palette.onPrimary} />
                ) : (
                  <Check size={20} color={palette.onPrimary} strokeWidth={2.3} />
                ),
                onPress: () => void handleStartQuiz(),
              },
            ]}
          />
        ) : null}
      </ScrollView>
    </SafeScreen>
  );
}
