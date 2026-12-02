import React, { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useAuthStore } from '@application/stores/useAuthStore';
import { useGameStore } from '@application/stores/useGameStore';
import { startQuizUseCase } from '@application/useCases/startQuizUseCase';
import type { SignInIdentity } from '@domain/models/auth';
import { useAvailableCampaigns } from '@features/campaigns/hooks/useAvailableCampaigns';
import { useContainer } from '@infrastructure/di/container';
import { AppButton } from '@shared/components/AppButton';
import { AppCard } from '@shared/components/AppCard';
import { SafeScreen } from '@shared/components/SafeScreen';
import { colors, radii, spacing } from '@shared/theme/tokens';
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
    <SafeScreen keyboardAvoiding style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.headerRow}>
          <Pressable
            accessibilityRole="button"
            onPress={() => router.back()}
            style={styles.backBtn}
          >
            <Text style={styles.backText}>← Geri</Text>
          </Pressable>
          <Text style={styles.headerTitle}>
            {selectedCampaign ? selectedCampaign.quizMode.title : 'Giriş'}
          </Text>
        </View>

        {selectedCampaign ? (
          <AppCard style={styles.campaignBanner}>
            <Text style={styles.campaignBannerLabel}>Seçilmiş kateqoriya</Text>
            <Text style={styles.campaignBannerTitle}>{selectedCampaign.quizMode.title}</Text>
            <Text style={styles.campaignBannerMeta}>
              {selectedCampaign.questionCount} sual · Keçid balı: {selectedCampaign.passingScore}
              {selectedCampaign.rewardTitle ? ` · ${selectedCampaign.rewardTitle}` : ''}
            </Text>
          </AppCard>
        ) : null}

        <AppCard style={styles.mainCard}>
          {identity ? (
            <SignedInSummaryCard
              identity={identity}
              onSignOut={() => void handleSignOut()}
            />
          ) : (
            <View style={styles.authContent}>
              {tabs.length > 1 ? (
                <View style={styles.tabBar}>
                  {tabs.map((item) => (
                    <Pressable
                      key={item.id}
                      accessibilityRole="tab"
                      accessibilityState={{ selected: tab === item.id }}
                      onPress={() => setTab(item.id)}
                      style={[styles.tabItem, tab === item.id && styles.tabItemActive]}
                    >
                      <Text
                        style={[styles.tabLabel, tab === item.id && styles.tabLabelActive]}
                      >
                        {item.label}
                      </Text>
                    </Pressable>
                  ))}
                </View>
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
            </View>
          )}
        </AppCard>

        {startError ? (
          <View style={styles.errorBox} testID="start-error-box">
            <Text style={styles.errorText}>{startError}</Text>
            {startErrorCode === 'ATTEMPT_LIMIT_REACHED' && campaignId !== null ? (
              <AppButton
                title="Lider cədvəlinə bax"
                variant="secondary"
                onPress={() =>
                  router.push({
                    pathname: '/leaderboard/[campaignId]',
                    params: { campaignId: String(campaignId) },
                  })
                }
                style={styles.errorAction}
              />
            ) : null}
          </View>
        ) : null}

        {identity ? (
          <AppButton
            testID="start-quiz-btn"
            title={
              campaignId !== null ? 'Yarışa başla' : 'Kateqoriyalara qayıt'
            }
            variant="primary"
            loading={isStarting}
            onPress={() => void handleStartQuiz()}
          />
        ) : null}
      </ScrollView>
    </SafeScreen>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: spacing.md,
  },
  scrollContent: {
    paddingVertical: spacing.sm,
    paddingBottom: spacing.xl,
    gap: spacing.md,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  backBtn: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: radii.pill,
    backgroundColor: colors.surfaceSoft,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
  },
  backText: {
    color: colors.fg,
    fontSize: 14,
    fontWeight: '700',
  },
  headerTitle: {
    color: colors.fg,
    fontSize: 19,
    fontWeight: '800',
    flex: 1,
  },
  campaignBanner: {
    gap: 4,
    backgroundColor: 'rgba(109, 84, 240, 0.16)',
    borderColor: 'rgba(179, 163, 255, 0.35)',
  },
  campaignBannerLabel: {
    color: colors.brandSoft,
    fontSize: 11,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  campaignBannerTitle: {
    color: colors.fg,
    fontSize: 18,
    fontWeight: '800',
  },
  campaignBannerMeta: {
    color: colors.fg2,
    fontSize: 13,
    fontWeight: '600',
  },
  mainCard: {
    padding: spacing.md,
  },
  authContent: {
    gap: spacing.md,
  },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: colors.ink900,
    borderRadius: radii.md,
    padding: 4,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    gap: 4,
  },
  tabItem: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: radii.sm,
    alignItems: 'center',
  },
  tabItemActive: {
    backgroundColor: colors.brand,
  },
  tabLabel: {
    color: colors.fg2,
    fontSize: 13,
    fontWeight: '700',
  },
  tabLabelActive: {
    color: colors.white,
    fontWeight: '800',
  },
  errorBox: {
    backgroundColor: 'rgba(255, 122, 138, 0.14)',
    borderColor: colors.bad,
    borderWidth: 1,
    borderRadius: radii.md,
    padding: spacing.md,
    gap: 10,
  },
  errorText: {
    color: colors.fg,
    fontSize: 14,
    fontWeight: '700',
    lineHeight: 20,
    textAlign: 'center',
  },
  errorAction: {
    marginTop: 4,
  },
});
