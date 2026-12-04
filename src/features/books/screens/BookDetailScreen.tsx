import React from 'react';
import { Platform, ScrollView } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { BookOpen, Coins, Play, Sparkles, Trophy } from 'lucide-react-native';
import { useGameStore } from '@application/stores/useGameStore';
import { useAvailableCampaigns } from '@features/campaigns/hooks/useAvailableCampaigns';
import { AppButton } from '@shared/components/AppButton';
import { AuraMeshCard } from '@shared/components/AuraMeshCard';
import { SafeScreen } from '@shared/components/SafeScreen';
import { TopNavBar } from '@shared/components/TopNavBar';
import { useAppPalette } from '@shared/theme/useAppPalette';
import { Box, Card, Heading, HStack, Spinner, Text, VStack } from '@shared/ui';
import { BookCover3D } from '../components/BookCover3D';
import { useActiveBooks } from '../hooks/useActiveBooks';

const SERIF_FONT = Platform.select({ ios: 'Georgia', android: 'serif', default: 'Georgia' });

export function BookDetailScreen() {
  const router = useRouter();
  const palette = useAppPalette();
  const clearStartError = useGameStore((s) => s.clearStartError);
  const params = useLocalSearchParams<{ bookId?: string }>();
  const bookId = Number(Array.isArray(params.bookId) ? params.bookId[0] : params.bookId);

  const { data: books, isLoading } = useActiveBooks();
  const { data: campaigns } = useAvailableCampaigns();

  const book =
    books?.find((b) => b.id === bookId) ??
    campaigns?.find((c) => c.book?.id === bookId)?.book ??
    null;

  const linkedCampaign = campaigns?.find((c) => c.book?.id === bookId) ?? null;

  return (
    <SafeScreen className="px-5">
      <TopNavBar title="Kitab haqqında" onBack={() => router.back()} />

      {isLoading && !book ? (
        <Box className="flex-1 items-center justify-center">
          <Spinner size="large" />
        </Box>
      ) : !book ? (
        <Card className="mt-6 items-center py-10 gap-3">
          <BookOpen size={28} color={palette.textMuted} />
          <Heading size="md">Kitab tapılmadı</Heading>
          <AppButton title="Geri qayıt" variant="secondary" onPress={() => router.back()} />
        </Card>
      ) : (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingTop: 10, paddingBottom: 40, gap: 20 }}
        >
          <AuraMeshCard variant="hero" className="items-center py-7 px-5 gap-4">
            <BookCover3D
              coverImageUrl={book.coverImageUrl}
              title={book.title}
              author={book.author}
              width={142}
              height={204}
              showRibbon
            />

            <VStack space="xs" className="items-center mt-2">
              <Text
                className="text-2xl text-center leading-8"
                style={{ color: '#F6F2E9', fontFamily: SERIF_FONT, fontWeight: '600' }}
              >
                {book.title}
              </Text>
              <Text size="sm" style={{ color: '#F3CF82' }}>
                {book.author}
              </Text>
            </VStack>
          </AuraMeshCard>

          <Card variant="elevated" size="lg" className="gap-3">
            <HStack space="xs" className="items-center">
              <Sparkles size={15} color={palette.accent} />
              <Text size="xs" semibold style={{ color: palette.accent, letterSpacing: 1.2 }}>
                NİYƏ OXUMALISINIZ?
              </Text>
            </HStack>
            <Text
              size="md"
              className="text-typography-900 leading-7"
              style={{ fontFamily: SERIF_FONT }}
            >
              {book.description ||
                'Bu əsər Azərbaycan ədəbiyyatının və mədəni irsinin ən dəyərli nümunələrindən biridir. Oxuyun, düşünün və bilik yarışında özünüzü sınayın!'}
            </Text>
          </Card>

          {linkedCampaign ? (
            <Card variant="elevated" size="lg" className="gap-4">
              <HStack className="items-center justify-between">
                <VStack className="flex-1 gap-0.5">
                  <Text size="2xs" semibold style={{ color: palette.accent, letterSpacing: 1.2 }}>
                    AKTİV BİLİK YARIŞI
                  </Text>
                  <Heading size="md" className="text-typography-950">
                    {linkedCampaign.quizMode.title}
                  </Heading>
                  <Text size="xs" muted>
                    {linkedCampaign.questionCount} sual · Keçid: {linkedCampaign.passingScore} düzgün
                  </Text>
                </VStack>

                {(linkedCampaign.maxRewardCoins ?? 0) > 0 ? (
                  <HStack
                    space="xs"
                    className="items-center rounded-full px-3 py-1.5"
                    style={{ backgroundColor: palette.accentSoft }}
                  >
                    <Coins size={14} color={palette.accent} />
                    <Text size="xs" semibold style={{ color: palette.accent }}>
                      +{linkedCampaign.maxRewardCoins}
                    </Text>
                  </HStack>
                ) : null}
              </HStack>

              <HStack space="sm">
                <AppButton
                  title="Yarışa başla"
                  variant="primary"
                  leftIcon={<Play size={16} color={palette.onPrimary} fill={palette.onPrimary} />}
                  className="flex-1"
                  onPress={() => {
                    clearStartError();
                    router.push({
                      pathname: '/auth',
                      params: { campaignId: String(linkedCampaign.campaignId) },
                    });
                  }}
                />
                <AppButton
                  title="Reytinq"
                  variant="secondary"
                  leftIcon={<Trophy size={16} color={palette.text} />}
                  onPress={() =>
                    router.push({
                      pathname: '/leaderboard/[campaignId]',
                      params: { campaignId: String(linkedCampaign.campaignId) },
                    })
                  }
                />
              </HStack>
            </Card>
          ) : null}
        </ScrollView>
      )}
    </SafeScreen>
  );
}
