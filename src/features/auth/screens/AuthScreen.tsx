import React, { useEffect, useState } from 'react';
import { ScrollView } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { AlertCircle, Check, Play, Sparkles, Trophy } from 'lucide-react-native';
import { useAuthStore } from '@application/stores/useAuthStore';
import { useGameStore } from '@application/stores/useGameStore';
import { startQuizUseCase } from '@application/useCases/startQuizUseCase';
import type { SignInIdentity } from '@domain/models/auth';
import { useAvailableCampaigns } from '@features/campaigns/hooks/useAvailableCampaigns';
import { useContainer } from '@infrastructure/di/container';
import { AppButton } from '@shared/components/AppButton';
import { SafeScreen } from '@shared/components/SafeScreen';
import { SegmentedPill } from '@shared/components/SegmentedPill';
import { TopNavBar } from '@shared/components/TopNavBar';
import { useAppPalette } from '@shared/theme/useAppPalette';
import { SERIF_FONT } from '@shared/theme/tokens';
import { Alert, AlertText, Card, Heading, HStack, Text, VStack } from '@shared/ui';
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
        contentContainerStyle={{ paddingTop: 10, paddingBottom: 32, gap: 16 }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Clean Compact Context Header */}
        <VStack space="xs" className="px-1">
          <Heading
            size="2xl"
            className="text-typography-950"
            style={{ fontFamily: SERIF_FONT }}
            numberOfLines={2}
          >
            {selectedCampaign ? selectedCampaign.quizMode.title : 'Xoş gəldiniz'}
          </Heading>
          <HStack space="xs" className="items-center">
            <Sparkles size={13} color={palette.accent} strokeWidth={2} />
            <Text size="xs" muted>
              {selectedCampaign
                ? `${selectedCampaign.questionCount} sual · Keçid: ${selectedCampaign.passingScore} düzgün`
                : 'Kitabxana 2.0 hesabınıza daxil olun'}
            </Text>
          </HStack>
        </VStack>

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
          <VStack space="sm">
            <AppButton
              testID="start-quiz-btn"
              title={campaignId !== null ? 'Yarışa başla' : 'Kateqoriyalara qayıt'}
              variant="primary"
              size="lg"
              loading={isStarting}
              disabled={isStarting}
              leftIcon={
                campaignId !== null ? (
                  <Play size={16} color={palette.onPrimary} fill={palette.onPrimary} />
                ) : (
                  <Check size={17} color={palette.onPrimary} strokeWidth={2.2} />
                )
              }
              onPress={() => void handleStartQuiz()}
            />

            {campaignId !== null ? (
              <AppButton
                title="Lider cədvəli"
                variant="secondary"
                size="md"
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
      </ScrollView>
    </SafeScreen>
  );
}
