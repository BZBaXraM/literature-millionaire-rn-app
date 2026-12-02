import React, { useState } from 'react';
import { ScrollView } from 'react-native';
import { Redirect, useRouter } from 'expo-router';
import { Award, CheckCircle2, Home, Trophy } from 'lucide-react-native';
import { useAuthStore } from '@application/stores/useAuthStore';
import { useGameStore } from '@application/stores/useGameStore';
import { formatRank } from '@domain/rules/formatting';
import { useLeaderboardQuery } from '@features/leaderboard/hooks/useLeaderboardQuery';
import { useContainer } from '@infrastructure/di/container';
import { AppButton } from '@shared/components/AppButton';
import { SafeScreen } from '@shared/components/SafeScreen';
import { useAppPalette } from '@shared/theme/useAppPalette';
import {
  Badge,
  BadgeText,
  Card,
  Center,
  Heading,
  HStack,
  Pressable,
  Text,
  VStack,
} from '@shared/ui';
import { AnswerReviewList } from '../components/AnswerReviewList';
import { ScoreRing } from '../components/ScoreRing';
import { TopFivePreview } from '../components/TopFivePreview';

type ResultTab = 'answers' | 'top';

export function GameResultScreen() {
  const router = useRouter();
  const palette = useAppPalette();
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
    <SafeScreen className="px-4">
      <ScrollView
        contentContainerStyle={{ paddingTop: 12, paddingBottom: 32, gap: 16 }}
        showsVerticalScrollIndicator={false}
      >
        <Card variant="elevated" size="lg" className="items-center py-6 gap-4">
          <Badge action="primary" variant="outline" size="md" className="self-center">
            <BadgeText>{result.quizMode.title}</BadgeText>
          </Badge>

          <ScoreRing
            correct={result.correctAnswers}
            total={result.totalQuestions}
            passed={result.passed}
          />

          <VStack space="xs" className="items-center px-2">
            <Heading size="lg" className="text-center text-typography-950">
              {result.passed ? 'Təbriklər! Keçid balını topladınız' : 'Yarış tamamlandı'}
            </Heading>
            <Text size="sm" muted className="text-center">
              {result.pointsEarned} / {result.maxPoints} xal · Keçid: {result.passingScore} düzgün
            </Text>
          </VStack>

          <HStack space="sm" className="w-full pt-1">
            <VStack className="flex-1 rounded-2xl bg-background-50 border border-outline-200 p-3 items-center gap-0.5">
              <Text size="2xs" bold className="uppercase tracking-wider text-typography-400">
                Xal
              </Text>
              <Text
                size="md"
                bold
                className="text-typography-950"
                style={{ fontVariant: ['tabular-nums'] }}
              >
                {result.pointsEarned}/{result.maxPoints}
              </Text>
            </VStack>

            <VStack className="flex-1 rounded-2xl bg-background-50 border border-outline-200 p-3 items-center gap-0.5">
              <Text size="2xs" bold className="uppercase tracking-wider text-typography-400">
                Keçid
              </Text>
              <Text
                size="md"
                bold
                className={result.passed ? 'text-success-600' : 'text-typography-950'}
              >
                {result.passingScore} düzgün
              </Text>
            </VStack>

            {result.leaderboardPosition !== null ? (
              <VStack className="flex-1 rounded-2xl bg-primary-50 border border-primary-200 p-3 items-center gap-0.5">
                <Text size="2xs" bold className="uppercase tracking-wider text-primary-600">
                  Reytinq
                </Text>
                <Text size="md" bold className="text-primary-700">
                  {formatRank(result.leaderboardPosition)}
                </Text>
              </VStack>
            ) : null}
          </HStack>

          {result.passed && result.rewardTitle ? (
            <HStack
              space="md"
              className="w-full items-center rounded-2xl bg-secondary-50 border border-secondary-100 p-3.5"
            >
              <Center className="w-10 h-10 rounded-xl bg-background-0 border border-secondary-100">
                <Award size={20} color={palette.secondary} strokeWidth={2.2} />
              </Center>
              <VStack className="flex-1">
                <Text size="2xs" bold className="uppercase tracking-widest text-secondary-600">
                  Mükafat
                </Text>
                <Text size="sm" bold className="text-typography-950">
                  {result.rewardTitle}
                </Text>
              </VStack>
              <CheckCircle2 size={18} color={palette.success} />
            </HStack>
          ) : null}
        </Card>

        <VStack space="sm">
          {campaignId ? (
            <AppButton
              testID="result-leaderboard-btn"
              title="Tam lider cədvəli"
              variant="primary"
              leftIcon={<Trophy size={16} color={palette.white} />}
              onPress={handleFullLeaderboard}
            />
          ) : null}
          <AppButton
            testID="result-home-btn"
            title="Ana səhifə"
            variant="secondary"
            leftIcon={<Home size={16} color={palette.text} />}
            onPress={handleGoHome}
          />
        </VStack>

        <Card variant="elevated" size="lg" className="gap-4">
          <HStack className="bg-background-100 rounded-2xl p-1 gap-1 border border-outline-100">
            {result.review.length > 0 ? (
              <Pressable
                accessibilityRole="tab"
                accessibilityState={{ selected: tab === 'answers' }}
                onPress={() => setTab('answers')}
                className={`flex-1 py-2.5 rounded-xl items-center ${
                  tab === 'answers' ? 'bg-background-0 shadow-xs' : ''
                }`}
              >
                <Text
                  size="sm"
                  bold={tab === 'answers'}
                  semibold={tab !== 'answers'}
                  className={tab === 'answers' ? 'text-primary-600' : 'text-typography-600'}
                >
                  Cavablarım
                </Text>
              </Pressable>
            ) : null}
            <Pressable
              accessibilityRole="tab"
              accessibilityState={{ selected: tab === 'top' }}
              onPress={() => setTab('top')}
              className={`flex-1 py-2.5 rounded-xl items-center ${
                tab === 'top' ? 'bg-background-0 shadow-xs' : ''
              }`}
            >
              <Text
                size="sm"
                bold={tab === 'top'}
                semibold={tab !== 'top'}
                className={tab === 'top' ? 'text-primary-600' : 'text-typography-600'}
              >
                İlk beşlik
              </Text>
            </Pressable>
          </HStack>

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
      </ScrollView>
    </SafeScreen>
  );
}
