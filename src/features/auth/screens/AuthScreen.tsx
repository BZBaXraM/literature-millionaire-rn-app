import React, { useEffect, useState } from 'react';
import { ScrollView } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { AlertCircle, ArrowLeft, Play, Trophy } from 'lucide-react-native';
import { useAuthStore } from '@application/stores/useAuthStore';
import { useGameStore } from '@application/stores/useGameStore';
import { startQuizUseCase } from '@application/useCases/startQuizUseCase';
import type { SignInIdentity } from '@domain/models/auth';
import { useAvailableCampaigns } from '@features/campaigns/hooks/useAvailableCampaigns';
import { useContainer } from '@infrastructure/di/container';
import { AppButton } from '@shared/components/AppButton';
import { BrandMark } from '@shared/components/BrandMark';
import { SafeScreen } from '@shared/components/SafeScreen';
import { useAppPalette } from '@shared/theme/useAppPalette';
import {
  Alert,
  AlertText,
  Box,
  Card,
  Heading,
  HStack,
  Pressable,
  Text,
  VStack,
} from '@shared/ui';
import { DevLoginForm } from '../components/DevLoginForm';
import { EmailLoginForm } from '../components/EmailLoginForm';
import { QrLoginSection } from '../components/QrLoginSection';
import { SignedInSummaryCard } from '../components/SignedInSummaryCard';

type AuthTab = 'qrlog' | 'email' | 'dev';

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

  const { authRepo, gameRepo, secureStorage } = useContainer();
  const identity = useAuthStore((s) => s.identity);
  const lastEmail = useAuthStore((s) => s.lastEmail);
  const setIdentity = useAuthStore((s) => s.setIdentity);
  const signOut = useAuthStore((s) => s.signOut);

  const gameStatus = useGameStore((s) => s.status);
  const startError = useGameStore((s) => s.error);
  const startErrorCode = useGameStore((s) => s.errorCode);
  const clearStartError = useGameStore((s) => s.clearStartError);

  const { data: campaigns } = useAvailableCampaigns();
  const selectedCampaign =
    campaignId !== null ? campaigns?.find((c) => c.campaignId === campaignId) ?? null : null;

  const [emailEnabled, setEmailEnabled] = useState(false);
  const [tab, setTab] = useState<AuthTab>('qrlog');

  useEffect(() => {
    const controller = new AbortController();
    void authRepo.getEmailLoginEnabled(controller.signal).then((enabled) => {
      if (!controller.signal.aborted) {
        setEmailEnabled(enabled);
      }
    });
    return () => controller.abort();
  }, [authRepo]);

  const handleSignedIn = async (next: SignInIdentity) => {
    clearStartError();
    await setIdentity(next, secureStorage);
  };

  const handleSignOut = async () => {
    clearStartError();
    await signOut(secureStorage, authRepo);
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
      await signOut(secureStorage, authRepo);
    }
  };

  const tabs: { id: AuthTab; label: string }[] = [
    { id: 'qrlog', label: 'QRLog ilə' },
    ...(emailEnabled ? [{ id: 'email' as const, label: 'Email ilə' }] : []),
    ...(__DEV__ ? [{ id: 'dev' as const, label: 'Dev' }] : []),
  ];

  const isStarting = gameStatus === 'starting';

  return (
    <SafeScreen keyboardAvoiding className="px-4">
      <ScrollView
        contentContainerStyle={{ paddingTop: 10, paddingBottom: 32, gap: 16 }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <HStack space="md" className="items-center">
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Geri"
            onPress={() => router.back()}
            className="w-10 h-10 rounded-full bg-background-0 border border-outline-200 items-center justify-center"
          >
            <ArrowLeft size={18} color={palette.text} strokeWidth={2.2} />
          </Pressable>
          <VStack className="flex-1">
            <Text size="xs" muted>
              {selectedCampaign ? 'Yarışa giriş' : 'Hesab'}
            </Text>
            <Heading size="md" numberOfLines={1}>
              {selectedCampaign ? selectedCampaign.quizMode.title : 'Daxil ol'}
            </Heading>
          </VStack>
          <BrandMark size="sm" />
        </HStack>

        {selectedCampaign ? (
          <Card
            variant="filled"
            size="md"
            className="bg-primary-50 border border-primary-200 gap-1"
          >
            <Text size="2xs" bold className="uppercase tracking-widest text-primary-600">
              Seçilmiş kateqoriya
            </Text>
            <Heading size="md" className="text-typography-950">
              {selectedCampaign.quizMode.title}
            </Heading>
            <Text size="xs" muted>
              {selectedCampaign.questionCount} sual · Keçid balı: {selectedCampaign.passingScore}
              {selectedCampaign.rewardTitle ? ` · ${selectedCampaign.rewardTitle}` : ''}
            </Text>
          </Card>
        ) : null}

        <Card variant="elevated" size="lg">
          {identity ? (
            <SignedInSummaryCard
              identity={identity}
              onSignOut={() => void handleSignOut()}
            />
          ) : (
            <VStack space="lg">
              {tabs.length > 1 ? (
                <HStack className="bg-background-100 rounded-2xl p-1 gap-1 border border-outline-100">
                  {tabs.map((item) => {
                    const active = tab === item.id;
                    return (
                      <Pressable
                        key={item.id}
                        accessibilityRole="tab"
                        accessibilityState={{ selected: active }}
                        onPress={() => setTab(item.id)}
                        className={`flex-1 py-2.5 rounded-xl items-center ${
                          active ? 'bg-background-0 shadow-xs' : ''
                        }`}
                      >
                        <Text
                          size="xs"
                          bold={active}
                          semibold={!active}
                          className={active ? 'text-primary-600' : 'text-typography-600'}
                        >
                          {item.label}
                        </Text>
                      </Pressable>
                    );
                  })}
                </HStack>
              ) : null}

              {tab === 'email' && emailEnabled ? (
                <EmailLoginForm
                  authRepo={authRepo}
                  initialName={lastEmail.fullName}
                  initialEmail={lastEmail.email}
                  onVerified={(verified) =>
                    void handleSignedIn({ method: 'email', ...verified })
                  }
                />
              ) : tab === 'dev' && __DEV__ ? (
                <DevLoginForm
                  onSubmit={(devIdentity) =>
                    void handleSignedIn({ method: 'dev', ...devIdentity })
                  }
                />
              ) : (
                <QrLoginSection
                  onConfirmed={(qrIdentity) =>
                    void handleSignedIn({ method: 'qrlog', ...qrIdentity })
                  }
                />
              )}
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
          <Box>
            <AppButton
              testID="start-quiz-btn"
              title={campaignId !== null ? 'Yarışa başla' : 'Kateqoriyalara qayıt'}
              variant="primary"
              size="lg"
              loading={isStarting}
              leftIcon={
                campaignId !== null ? (
                  <Play size={16} color={palette.white} fill={palette.white} />
                ) : undefined
              }
              onPress={() => void handleStartQuiz()}
            />
          </Box>
        ) : null}
      </ScrollView>
    </SafeScreen>
  );
}
