import React, { useState } from 'react';
import { ScrollView } from 'react-native';
import { Redirect, useRouter } from 'expo-router';
import { Award, CheckCircle2, Home, Trophy } from 'lucide-react-native';
import { useAuthStore } from '@application/stores/useAuthStore';
import { useGameStore } from '@application/stores/useGameStore';
import { formatRank } from '@domain/rules/formatting';
import { useLeaderboardQuery } from '@features/leaderboard/hooks/useLeaderboardQuery';
import { useContainer } from '@infrastructure/di/container';
import { ActionTileRow } from '@shared/components/ActionTileRow';
import { AuraMeshCard } from '@shared/components/AuraMeshCard';
import { SafeScreen } from '@shared/components/SafeScreen';
import { SegmentedPill } from '@shared/components/SegmentedPill';
import { useAppPalette } from '@shared/theme/useAppPalette';
import { Card, Heading, HStack, Text, VStack } from '@shared/ui';
import { AnswerReviewList } from '../components/AnswerReviewList';
import { ScoreRing } from '../components/ScoreRing';
import { TopFivePreview } from '../components/TopFivePreview';

type ResultTab = 'answers' | 'top';

export function GameResultScreen() {
  const router = useRouter();
  const palette = useAppPalette();
  const { secureStorage } = useContainer();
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
    void signOut(secureStorage);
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

  const tabOptions: { id: ResultTab; label: string }[] = [
    ...(result.review.length > 0 ? [{ id: 'answers' as const, label: 'Cavablarım' }] : []),
    { id: 'top', label: 'İlk beşlik' },
  ];

  return (
    <SafeScreen className="px-5">
      <ScrollView
        contentContainerStyle={{ paddingTop: 14, paddingBottom: 36, gap: 18 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Signature Aura Mesh Result Hero */}
        <AuraMeshCard variant="hero" className="items-center gap-4 py-7">
          <HStack
            className="rounded-full px-3.5 py-1.5 self-center"
            style={{ backgroundColor: 'rgba(255,255,255,0.2)' }}
          >
            <Text size="xs" semibold style={{ color: '#FFFFFF' }}>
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
              className="text-center font-medium"
              style={{ color: '#FFFFFF' }}
            >
              {result.passed ? 'Təbriklər! Keçid balını topladınız' : 'Yarış tamamlandı'}
            </Heading>
            <Text size="xs" className="text-center" style={{ color: 'rgba(255,255,255,0.82)' }}>
              {result.pointsEarned} / {result.maxPoints} xal · Keçid: {result.passingScore} düzgün
            </Text>
          </VStack>
        </AuraMeshCard>

        {/* Action Strip */}
        <ActionTileRow
          items={[
            {
              id: 'home',
              testID: 'result-home-btn',
              label: 'Ana səhifə',
              icon: <Home size={19} color={palette.text} strokeWidth={1.9} />,
              onPress: handleGoHome,
            },
            ...(campaignId
              ? [
                  {
                    id: 'leaderboard',
                    testID: 'result-leaderboard-btn',
                    label: 'Tam lider cədvəli',
                    primary: true,
                    icon: <Trophy size={19} color={palette.onPrimary} strokeWidth={2} />,
                    onPress: handleFullLeaderboard,
                  },
                ]
              : []),
          ]}
        />

        {/* 2-Column Bento Stat Grid */}
        <HStack space="sm">
          <Card variant="elevated" size="md" className="flex-1 gap-1.5">
            <Text size="xs" muted>
              Xal
            </Text>
            <Text
              className="text-2xl font-normal text-typography-950"
              style={{ fontVariant: ['tabular-nums'] }}
            >
              {result.pointsEarned}/{result.maxPoints}
            </Text>
          </Card>

          <Card variant="elevated" size="md" className="flex-1 gap-1.5">
            <Text size="xs" muted>
              Keçid
            </Text>
            <Text
              className={`text-2xl font-normal ${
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
              <Card variant="elevated" size="md" className="flex-1 gap-1.5">
                <Text size="xs" muted>
                  Reytinq
                </Text>
                <Text className="text-2xl font-normal text-secondary-400">
                  {formatRank(result.leaderboardPosition)}
                </Text>
              </Card>
            ) : null}

            {result.passed && result.rewardTitle ? (
              <Card variant="elevated" size="md" className="flex-1 gap-1.5">
                <HStack space="xs" className="items-center">
                  <Award size={14} color={palette.accent} />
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

        {/* Review & Top 5 */}
        <VStack space="md">
          {tabOptions.length > 1 ? (
            <SegmentedPill options={tabOptions} value={tab} onChange={setTab} />
          ) : null}

          <Card variant="elevated" size="lg">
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
