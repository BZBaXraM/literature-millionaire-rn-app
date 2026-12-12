import React, { useEffect, useState } from 'react';
import { ScrollView } from 'react-native';
import { Redirect, useRouter } from 'expo-router';
import { Award, CheckCircle2, Coins, Home, ShoppingBag, Trophy } from 'lucide-react-native';
import { useAuthStore } from '@application/stores/useAuthStore';
import { useGameStore } from '@application/stores/useGameStore';
import { formatRank } from '@domain/rules/formatting';
import { useLeaderboardQuery } from '@features/leaderboard/hooks/useLeaderboardQuery';
import { ActionTileRow } from '@shared/components/ActionTileRow';
import { AuraMeshCard } from '@shared/components/AuraMeshCard';
import { SafeScreen } from '@shared/components/SafeScreen';
import { SegmentedPill } from '@shared/components/SegmentedPill';
import { useAppPalette } from '@shared/theme/useAppPalette';
import { SERIF_FONT } from '@shared/theme/tokens';
import { Box, Card, Heading, HStack, Pressable, Text, VStack } from '@shared/ui';
import { AnswerReviewList } from '../components/AnswerReviewList';
import { ScoreRing } from '../components/ScoreRing';
import { TopFivePreview } from '../components/TopFivePreview';

type ResultTab = 'answers' | 'top';

export function GameResultScreen() {
  const router = useRouter();
  const palette = useAppPalette();
  const result = useGameStore((s) => s.result);
  const resetGame = useGameStore((s) => s.reset);
  const setCoinBalance = useAuthStore((s) => s.setCoinBalance);

  useEffect(() => {
    if (typeof result?.coinBalance === 'number') {
      setCoinBalance(result.coinBalance);
    }
  }, [result?.coinBalance, setCoinBalance]);

  const [tab, setTab] = useState<ResultTab>(() =>
    result && result.review.length > 0 ? 'answers' : 'top',
  );

  const campaignId = result && result.campaignId > 0 ? result.campaignId : null;
  const topFive = useLeaderboardQuery(campaignId, 5);

  if (!result) {
    return <Redirect href="/" />;
  }

  const handleGoHome = () => {
    resetGame();
    router.replace('/');
  };

  const handleOpenShop = () => {
    resetGame();
    router.replace('/(tabs)/shop');
  };

  const handleFullLeaderboard = () => {
    if (!campaignId) return;
    router.push({
      pathname: '/leaderboard/[campaignId]',
      params: { campaignId: String(campaignId) },
    });
  };

  const tabOptions: { id: ResultTab; label: string }[] = [
    ...(result.review.length > 0 ? [{ id: 'answers' as const, label: 'Cavablarım' }] : []),
    { id: 'top', label: 'İlk beşlik' },
  ];

  return (
    <SafeScreen className="px-5">
      <ScrollView
        contentContainerStyle={{ paddingTop: 12, paddingBottom: 36, gap: 16 }}
        showsVerticalScrollIndicator={false}
      >
        <AuraMeshCard variant="hero" className="items-center gap-4 py-6">
          <HStack
            className="rounded-full px-3.5 py-1 self-center"
            style={{ backgroundColor: 'rgba(255,255,255,0.12)' }}
          >
            <Text size="xs" semibold style={{ color: '#F5F4F0' }}>
              {result.quizMode.title}
            </Text>
          </HStack>

          <ScoreRing
            correct={result.correctAnswers}
            total={result.totalQuestions}
            passed={result.passed}
            onAura
          />

          <VStack space="xs" className="items-center px-2">
            <Heading
              size="lg"
              className="text-center font-semibold"
              style={{ color: '#FFFFFF', fontFamily: SERIF_FONT }}
            >
              {result.passed ? 'Təbriklər! Keçid balını topladınız' : 'Yarış tamamlandı'}
            </Heading>
            <Text size="xs" className="text-center" style={{ color: 'rgba(255,255,255,0.88)' }}>
              {result.pointsEarned} / {result.maxPoints} xal · Keçid: {result.passingScore} düzgün
            </Text>
          </VStack>
        </AuraMeshCard>

        {result.passed && (result.coinsAwarded ?? 0) > 0 ? (
          <AuraMeshCard variant="gold" testID="result-coins-card" className="py-4 px-5">
            <HStack className="items-center justify-between gap-3">
              <HStack space="sm" className="items-center flex-1">
                <Box
                  className="w-10 h-10 rounded-full items-center justify-center"
                  style={{ backgroundColor: 'rgba(234, 200, 120, 0.16)' }}
                >
                  <Coins size={20} color="#EAC878" strokeWidth={2} />
                </Box>
                <VStack className="flex-1">
                  <Text size="2xs" semibold style={{ color: '#EAC878', letterSpacing: 1 }}>
                    KOİN MÜKAFATI
                  </Text>
                  <Text
                    className="text-lg font-bold"
                    style={{ color: '#FFFFFF', fontVariant: ['tabular-nums'] }}
                  >
                    +{result.coinsAwarded} koin qazandınız
                  </Text>
                  <Text size="xs" style={{ color: 'rgba(255,255,255,0.86)' }}>
                    Ümumi balans: {result.coinBalance ?? result.coinsAwarded} koin
                  </Text>
                </VStack>
              </HStack>

              <Pressable
                testID="result-open-shop-btn"
                accessibilityRole="button"
                onPress={handleOpenShop}
                className="flex-row items-center gap-1.5 rounded-full px-3.5 py-2 active:opacity-80"
                style={{ backgroundColor: '#EAC878' }}
              >
                <ShoppingBag size={13} color="#1E1810" strokeWidth={2.2} />
                <Text size="xs" semibold style={{ color: '#1E1810' }}>
                  Mağaza
                </Text>
              </Pressable>
            </HStack>
          </AuraMeshCard>
        ) : null}

        <ActionTileRow
          items={[
            {
              id: 'home',
              testID: 'result-home-btn',
              label: 'Ana səhifə',
              icon: <Home size={17} color={palette.text} strokeWidth={1.9} />,
              onPress: handleGoHome,
            },
            ...(campaignId
              ? [
                  {
                    id: 'leaderboard',
                    testID: 'result-leaderboard-btn',
                    label: 'Reytinq',
                    primary: true,
                    icon: <Trophy size={17} color={palette.onPrimary} strokeWidth={2} />,
                    onPress: handleFullLeaderboard,
                  },
                ]
              : []),
          ]}
        />

        <HStack space="sm">
          <Card variant="elevated" size="sm" className="flex-1 gap-1">
            <Text size="xs" muted>
              Xal
            </Text>
            <Text
              className="text-xl font-semibold text-typography-950"
              style={{ fontVariant: ['tabular-nums'] }}
            >
              {result.pointsEarned}/{result.maxPoints}
            </Text>
          </Card>

          <Card variant="elevated" size="sm" className="flex-1 gap-1">
            <Text size="xs" muted>
              Keçid
            </Text>
            <Text
              className={`text-xl font-semibold ${
                result.passed ? 'text-success-600' : 'text-typography-950'
              }`}
            >
              {result.passingScore} düzgün
            </Text>
          </Card>
        </HStack>

        {result.leaderboardPosition !== null || (result.passed && result.rewardTitle) ? (
          <HStack space="sm">
            {result.leaderboardPosition !== null ? (
              <Card variant="elevated" size="sm" className="flex-1 gap-1">
                <Text size="xs" muted>
                  Reytinq
                </Text>
                <Text className="text-xl font-semibold text-secondary-400">
                  {formatRank(result.leaderboardPosition)}
                </Text>
              </Card>
            ) : null}

            {result.passed && result.rewardTitle ? (
              <Card variant="elevated" size="sm" className="flex-1 gap-1">
                <HStack space="xs" className="items-center">
                  <Award size={13} color={palette.accent} />
                  <Text size="xs" muted>
                    Mükafat
                  </Text>
                  <CheckCircle2 size={13} color={palette.success} />
                </HStack>
                <Text size="sm" semibold className="text-typography-950" numberOfLines={2}>
                  {result.rewardTitle}
                </Text>
              </Card>
            ) : null}
          </HStack>
        ) : null}

        <VStack space="md">
          {tabOptions.length > 1 ? (
            <SegmentedPill options={tabOptions} value={tab} onChange={setTab} />
          ) : null}

          <Card variant="elevated" size="md">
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
          </Card>
        </VStack>
      </ScrollView>
    </SafeScreen>
  );
}
