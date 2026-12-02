import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Redirect, useRouter } from 'expo-router';
import { useAuthStore } from '@application/stores/useAuthStore';
import { useGameStore } from '@application/stores/useGameStore';
import { formatRank } from '@domain/rules/formatting';
import { useLeaderboardQuery } from '@features/leaderboard/hooks/useLeaderboardQuery';
import { useContainer } from '@infrastructure/di/container';
import { AppButton } from '@shared/components/AppButton';
import { AppCard } from '@shared/components/AppCard';
import { SafeScreen } from '@shared/components/SafeScreen';
import { colors, radii, spacing } from '@shared/theme/tokens';
import { AnswerReviewList } from '../components/AnswerReviewList';
import { ScoreRing } from '../components/ScoreRing';
import { TopFivePreview } from '../components/TopFivePreview';

type ResultTab = 'answers' | 'top';

export function GameResultScreen() {
  const router = useRouter();
  const { authRepo, secureStorage } = useContainer();
  const result = useGameStore((s) => s.result);
  const resetGame = useGameStore((s) => s.reset);
  const signOut = useAuthStore((s) => s.signOut);

  const [tab, setTab] = useState<ResultTab>(() =>
    result && result.review.length > 0 ? 'answers' : 'top',
  );

  const campaignId = result && result.campaignId > 0 ? result.campaignId : null;
  const topFive = useLeaderboardQuery(campaignId, 5);

  if (!result) {
    return <Redirect href="/" />;
  }

  const handleGoHome = () => {
    void signOut(secureStorage, authRepo);
    resetGame();
    router.replace('/');
  };

  const handleFullLeaderboard = () => {
    if (!campaignId) return;
    router.push({
      pathname: '/leaderboard/[campaignId]',
      params: { campaignId: String(campaignId) },
    });
  };

  return (
    <SafeScreen style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <AppCard style={styles.summaryCard}>
          <View style={styles.modeChip}>
            <Text style={styles.modeChipText}>{result.quizMode.title}</Text>
          </View>

          <ScoreRing
            correct={result.correctAnswers}
            total={result.totalQuestions}
            passed={result.passed}
          />

          <Text style={styles.headline}>
            {result.passed ? 'Təbriklər! Keçid balını topladınız' : 'Yarış tamamlandı'}
          </Text>

          <Text style={styles.subline}>
            {result.pointsEarned} / {result.maxPoints} xal · Keçid: {result.passingScore} düzgün
          </Text>

          {result.leaderboardPosition !== null ? (
            <View style={styles.rankChip}>
              <Text style={styles.rankChipText}>
                Lider cədvəlində {formatRank(result.leaderboardPosition)} yer
              </Text>
            </View>
          ) : null}

          {result.passed && result.rewardTitle ? (
            <View style={styles.rewardBox}>
              <Text style={styles.rewardLabel}>MÜKAFAT</Text>
              <Text style={styles.rewardTitle}>{result.rewardTitle}</Text>
            </View>
          ) : null}
        </AppCard>

        <View style={styles.actionsRow}>
          {campaignId ? (
            <AppButton
              testID="result-leaderboard-btn"
              title="Tam lider cədvəli"
              variant="primary"
              onPress={handleFullLeaderboard}
            />
          ) : null}
          <AppButton
            testID="result-home-btn"
            title="Ana səhifə"
            variant="secondary"
            onPress={handleGoHome}
          />
        </View>

        <AppCard style={styles.panelCard}>
          <View style={styles.tabBar}>
            {result.review.length > 0 ? (
              <Pressable
                accessibilityRole="tab"
                accessibilityState={{ selected: tab === 'answers' }}
                onPress={() => setTab('answers')}
                style={[styles.tabBtn, tab === 'answers' && styles.tabBtnActive]}
              >
                <Text style={[styles.tabText, tab === 'answers' && styles.tabTextActive]}>
                  Cavablarım
                </Text>
              </Pressable>
            ) : null}
            <Pressable
              accessibilityRole="tab"
              accessibilityState={{ selected: tab === 'top' }}
              onPress={() => setTab('top')}
              style={[styles.tabBtn, tab === 'top' && styles.tabBtnActive]}
            >
              <Text style={[styles.tabText, tab === 'top' && styles.tabTextActive]}>
                İlk beşlik
              </Text>
            </Pressable>
          </View>

          {tab === 'answers' && result.review.length > 0 ? (
            <AnswerReviewList items={result.review} />
          ) : (
            <TopFivePreview
              data={topFive.data}
              isLoading={topFive.isLoading}
              isError={topFive.isError}
              onRetry={() => void topFive.refetch()}
            />
          )}
        </AppCard>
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
  summaryCard: {
    alignItems: 'center',
    gap: 12,
    paddingVertical: spacing.lg,
  },
  modeChip: {
    backgroundColor: 'rgba(109, 84, 240, 0.22)',
    borderColor: 'rgba(179, 163, 255, 0.4)',
    borderWidth: 1,
    borderRadius: radii.pill,
    paddingHorizontal: 14,
    paddingVertical: 5,
  },
  modeChipText: {
    color: colors.brandSoft,
    fontSize: 12,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  headline: {
    color: colors.fg,
    fontSize: 22,
    fontWeight: '900',
    textAlign: 'center',
  },
  subline: {
    color: colors.fg2,
    fontSize: 15,
    fontWeight: '700',
    textAlign: 'center',
  },
  rankChip: {
    backgroundColor: 'rgba(61, 220, 151, 0.14)',
    borderColor: 'rgba(61, 220, 151, 0.45)',
    borderWidth: 1,
    borderRadius: radii.pill,
    paddingHorizontal: 14,
    paddingVertical: 6,
  },
  rankChipText: {
    color: colors.ok,
    fontSize: 14,
    fontWeight: '800',
  },
  rewardBox: {
    width: '100%',
    backgroundColor: 'rgba(255, 201, 61, 0.12)',
    borderColor: 'rgba(255, 201, 61, 0.45)',
    borderWidth: 1,
    borderRadius: radii.md,
    padding: 12,
    alignItems: 'center',
    gap: 4,
  },
  rewardLabel: {
    color: colors.sun,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1.2,
  },
  rewardTitle: {
    color: colors.fg,
    fontSize: 16,
    fontWeight: '800',
    textAlign: 'center',
  },
  actionsRow: {
    gap: 10,
  },
  panelCard: {
    gap: 14,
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
  tabBtn: {
    flex: 1,
    paddingVertical: 11,
    borderRadius: radii.sm,
    alignItems: 'center',
  },
  tabBtnActive: {
    backgroundColor: colors.brand,
  },
  tabText: {
    color: colors.fg2,
    fontSize: 14,
    fontWeight: '700',
  },
  tabTextActive: {
    color: colors.white,
    fontWeight: '800',
  },
});
