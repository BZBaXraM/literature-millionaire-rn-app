import React, { useMemo, useState } from 'react';
import { FlatList, RefreshControl } from 'react-native';
import { useRouter } from 'expo-router';
import {
  AlertCircle,
  BookOpenCheck,
  ChevronDown,
  Coins,
  Moon,
  Play,
  RefreshCw,
  Sun,
  Trophy,
} from 'lucide-react-native';
import { useAuthStore } from '@application/stores/useAuthStore';
import { useGameStore } from '@application/stores/useGameStore';
import { useThemeStore } from '@application/stores/useThemeStore';
import type { CampaignSummary } from '@domain/models/campaign';
import { CampaignLoadError, getCampaignErrorCopy } from '@domain/rules/errorClassifier';
import { formatDateRange } from '@domain/rules/formatting';
import { BookCover3D } from '@features/books/components/BookCover3D';
import { BookShelfCarousel } from '@features/books/components/BookShelfCarousel';
import { DailyQuoteCard } from '@features/books/components/DailyQuoteCard';
import { useActiveBooks } from '@features/books/hooks/useActiveBooks';
import { useContainer } from '@infrastructure/di/container';
import { AppButton } from '@shared/components/AppButton';
import { AuraMeshCard } from '@shared/components/AuraMeshCard';
import { SafeScreen } from '@shared/components/SafeScreen';
import { SegmentedPill } from '@shared/components/SegmentedPill';
import { useAppPalette } from '@shared/theme/useAppPalette';
import { SERIF_FONT } from '@shared/theme/tokens';
import {
  Avatar,
  AvatarFallbackText,
  Box,
  Card,
  Center,
  Heading,
  HStack,
  Pressable,
  Spinner,
  Text,
  VStack,
} from '@shared/ui';
import { getInitials } from '@shared/utils/initials';
import { CampaignCard } from '../components/CampaignCard';
import { useAvailableCampaigns } from '../hooks/useAvailableCampaigns';

type FilterMode = 'all' | 'live' | 'preview';

export function CampaignListScreen() {
  const router = useRouter();
  const palette = useAppPalette();
  const { secureStorage } = useContainer();
  const identity = useAuthStore((s) => s.identity);
  const coinBalance = useAuthStore((s) => s.coinBalance);
  const clearStartError = useGameStore((s) => s.clearStartError);
  const toggleTheme = useThemeStore((s) => s.toggleTheme);

  const [filter, setFilter] = useState<FilterMode>('all');
  const [featuredIndex, setFeaturedIndex] = useState(0);
  const { data, isLoading, isRefetching, error, refetch } = useAvailableCampaigns();
  const { data: activeBooks, refetch: refetchBooks } = useActiveBooks();

  const campaigns = useMemo(() => data ?? [], [data]);
  const books = useMemo(() => activeBooks ?? [], [activeBooks]);
  const hasPreview = useMemo(
    () => campaigns.some((c) => c.quizMode.isPreview),
    [campaigns],
  );
  const hasLive = useMemo(
    () => campaigns.some((c) => !c.quizMode.isPreview),
    [campaigns],
  );

  const filteredCampaigns = useMemo(() => {
    if (filter === 'preview') return campaigns.filter((c) => c.quizMode.isPreview);
    if (filter === 'live') return campaigns.filter((c) => !c.quizMode.isPreview);
    return campaigns;
  }, [campaigns, filter]);

  const featuredCampaign =
    campaigns.length > 0 ? campaigns[featuredIndex % campaigns.length]! : null;

  const handleCycleFeatured = () => {
    if (campaigns.length <= 1) return;
    setFeaturedIndex((prev) => (prev + 1) % campaigns.length);
  };

  const handlePlay = (campaign: CampaignSummary) => {
    clearStartError();
    router.push({
      pathname: '/auth',
      params: { campaignId: String(campaign.campaignId) },
    });
  };

  const handleLeaderboard = (campaign: CampaignSummary) => {
    router.push({
      pathname: '/leaderboard/[campaignId]',
      params: { campaignId: String(campaign.campaignId) },
    });
  };

  const handleOpenBook = (bookId: number) => {
    router.push({
      pathname: '/book/[bookId]',
      params: { bookId: String(bookId) },
    });
  };

  const errorCopy =
    error instanceof CampaignLoadError
      ? getCampaignErrorCopy(error.kind)
      : error
        ? getCampaignErrorCopy('unexpected')
        : null;

  const listHeader = (
    <VStack space="lg" className="pt-2 pb-4">
      {/* Clean Editorial Header */}
      <HStack className="items-center justify-between gap-2">
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Profilə keç"
          onPress={() => router.push('/(tabs)/profile')}
          className="flex-row items-center gap-3 flex-1 pr-2 active:opacity-80"
        >
          <Avatar
            size="sm"
            style={{
              backgroundColor: palette.primarySoft,
              borderColor: palette.primaryBorder,
              borderWidth: 1,
            }}
          >
            <AvatarFallbackText style={{ color: palette.primary }}>
              {identity ? getInitials(identity.fullName) : 'K2'}
            </AvatarFallbackText>
          </Avatar>
          <VStack className="flex-1">
            <Text size="2xs" semibold style={{ color: palette.textMuted, letterSpacing: 0.9 }}>
              KİTABXANA 2.0
            </Text>
            <Text
              size="md"
              semibold
              className="text-typography-950"
              style={{ fontFamily: SERIF_FONT }}
              numberOfLines={1}
            >
              {identity ? identity.fullName : 'Xoş gəldiniz'}
            </Text>
          </VStack>
        </Pressable>

        <HStack space="xs" className="items-center">
          <Pressable
            testID="home-coin-pill"
            accessibilityRole="button"
            accessibilityLabel="Koin mağazasına keç"
            onPress={() => router.push('/(tabs)/shop')}
            hitSlop={4}
            className="flex-row items-center gap-1.5 rounded-full px-3 h-10 border active:opacity-80"
            style={{
              backgroundColor: palette.surface,
              borderColor: palette.border,
            }}
          >
            <Coins size={14} color={palette.accent} strokeWidth={2.1} />
            <Text
              size="xs"
              semibold
              style={{ color: palette.text, fontVariant: ['tabular-nums'] }}
            >
              {coinBalance !== null ? `${coinBalance}` : 'Mağaza'}
            </Text>
          </Pressable>

          <Pressable
            testID="home-theme-toggle-btn"
            accessibilityRole="button"
            accessibilityLabel={palette.mode === 'dark' ? 'Açıq mövzuya keç' : 'Tünd mövzuya keç'}
            onPress={() => void toggleTheme(palette.mode, secureStorage)}
            hitSlop={4}
            className="w-10 h-10 rounded-full bg-background-0 border border-outline-100 items-center justify-center active:opacity-75"
          >
            {palette.mode === 'dark' ? (
              <Sun size={16} color={palette.accent} strokeWidth={1.9} />
            ) : (
              <Moon size={16} color={palette.text} strokeWidth={1.9} />
            )}
          </Pressable>
        </HStack>
      </HStack>

      {/* Daily Literary Quote */}
      <DailyQuoteCard />

      {/* Featured Campaign Spotlight with Direct CTA */}
      {featuredCampaign ? (
        <AuraMeshCard variant="card" testID="home-aura-card" className="gap-5">
          <HStack className="items-center justify-between gap-2">
            <Pressable
              testID="home-campaign-switcher"
              accessibilityRole="button"
              accessibilityLabel="Seçilmiş yarışı dəyiş"
              onPress={handleCycleFeatured}
              disabled={campaigns.length <= 1}
              className="flex-row items-center gap-1.5 rounded-full px-3 py-1 active:opacity-80"
              style={{ backgroundColor: 'rgba(255, 255, 255, 0.1)' }}
            >
              <Text
                size="2xs"
                semibold
                style={{ color: 'rgba(245, 244, 240, 0.92)', letterSpacing: 0.4 }}
                numberOfLines={1}
              >
                {featuredCampaign.quizMode.isPreview ? 'Sınaq yarışı' : 'Seçilmiş yarış'}
                {campaigns.length > 1
                  ? ` · ${(featuredIndex % campaigns.length) + 1}/${campaigns.length}`
                  : ''}
              </Text>
              {campaigns.length > 1 ? (
                <ChevronDown size={12} color="rgba(245, 244, 240, 0.85)" strokeWidth={2.2} />
              ) : null}
            </Pressable>

            {(featuredCampaign.maxRewardCoins ?? 0) > 0 ? (
              <HStack
                space="xs"
                className="items-center rounded-full px-2.5 py-1"
                style={{
                  backgroundColor: 'rgba(234, 200, 120, 0.14)',
                  borderWidth: 1,
                  borderColor: 'rgba(234, 200, 120, 0.28)',
                }}
              >
                <Coins size={12} color="#EAC878" strokeWidth={2.2} />
                <Text size="2xs" semibold style={{ color: '#EAC878' }}>
                  +{featuredCampaign.maxRewardCoins} koin
                </Text>
              </HStack>
            ) : null}
          </HStack>

          <HStack space="md" className="items-center">
            <VStack space="xs" className="flex-1">
              <Text
                size="2xs"
                semibold
                style={{ color: '#EAC878', letterSpacing: 1 }}
                numberOfLines={1}
              >
                {featuredCampaign.book
                  ? featuredCampaign.book.author.toUpperCase()
                  : formatDateRange(featuredCampaign.startDate, featuredCampaign.endDate)}
              </Text>
              <Text
                className="text-[22px] leading-7"
                style={{ color: '#F5F4F0', fontFamily: SERIF_FONT, fontWeight: '600' }}
                numberOfLines={2}
              >
                {featuredCampaign.book ? featuredCampaign.book.title : featuredCampaign.quizMode.title}
              </Text>
              <Text
                size="xs"
                style={{ color: 'rgba(245, 244, 240, 0.88)' }}
                numberOfLines={2}
              >
                {featuredCampaign.book
                  ? featuredCampaign.quizMode.title
                  : featuredCampaign.quizMode.description}
              </Text>
              <Text
                size="2xs"
                style={{
                  color: 'rgba(245, 244, 240, 0.78)',
                  fontVariant: ['tabular-nums'],
                  marginTop: 2,
                }}
              >
                {featuredCampaign.questionCount} sual · Keçid: {featuredCampaign.passingScore} düzgün
              </Text>
            </VStack>

            {featuredCampaign.book ? (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`${featuredCampaign.book.title} haqqında`}
                onPress={() => handleOpenBook(featuredCampaign.book!.id)}
                className="active:opacity-90"
              >
                <BookCover3D
                  coverImageUrl={featuredCampaign.book.coverImageUrl}
                  title={featuredCampaign.book.title}
                  author={featuredCampaign.book.author}
                  width={78}
                  height={112}
                  showRibbon
                />
              </Pressable>
            ) : null}
          </HStack>

          <HStack space="sm" className="items-center">
            <Pressable
              testID="home-action-play"
              accessibilityRole="button"
              accessibilityLabel="Yarışa başla"
              onPress={() => handlePlay(featuredCampaign)}
              className="flex-1 h-12 rounded-[14px] flex-row items-center justify-center gap-2 active:opacity-85"
              style={{ backgroundColor: '#E4E2DC' }}
            >
              <Play size={15} color="#181B1F" fill="#181B1F" />
              <Text size="sm" semibold style={{ color: '#181B1F' }}>
                Yarışa başla
              </Text>
            </Pressable>

            <Pressable
              testID="home-action-leaderboard"
              accessibilityRole="button"
              accessibilityLabel="Lider cədvəli"
              onPress={() => handleLeaderboard(featuredCampaign)}
              className="w-12 h-12 rounded-[14px] items-center justify-center active:opacity-80"
              style={{
                backgroundColor: 'rgba(255, 255, 255, 0.1)',
                borderWidth: 1,
                borderColor: 'rgba(255, 255, 255, 0.12)',
              }}
            >
              <Trophy size={18} color="#EAC878" strokeWidth={1.9} />
            </Pressable>
          </HStack>
        </AuraMeshCard>
      ) : null}

      {/* Core Section: Quiz Campaigns Right Above the Fold */}
      {campaigns.length > 0 ? (
        <VStack space="sm" className="pt-1">
          <HStack className="items-baseline justify-between">
            <Heading
              size="lg"
              className="text-typography-950"
              style={{ fontFamily: SERIF_FONT }}
            >
              Bilik yarışları
            </Heading>
            <Text size="xs" muted>
              {filteredCampaigns.length} mövzu
            </Text>
          </HStack>

          {hasLive && hasPreview ? (
            <SegmentedPill<FilterMode>
              surface="inset"
              value={filter}
              onChange={setFilter}
              options={[
                { id: 'all', label: 'Hamısı' },
                { id: 'live', label: 'Aktiv' },
                { id: 'preview', label: 'Sınaq' },
              ]}
            />
          ) : null}
        </VStack>
      ) : null}
    </VStack>
  );

  const listFooter =
    books.length > 0 ? (
      <Box className="pt-6">
        <BookShelfCarousel books={books} onSelectBook={(b) => handleOpenBook(b.id)} />
      </Box>
    ) : undefined;

  if (isLoading) {
    return (
      <SafeScreen edges={['top']} className="px-5">
        {listHeader}
        <Card className="items-center py-12 gap-3">
          <Spinner size="large" />
          <Heading size="sm" className="text-center">
            Yarışlar yüklənir…
          </Heading>
          <Text size="xs" muted className="text-center">
            Aktiv bilik kateqoriyaları serverdən alınır
          </Text>
        </Card>
      </SafeScreen>
    );
  }

  if (errorCopy) {
    return (
      <SafeScreen edges={['top']} className="px-5">
        {listHeader}
        <Card className="items-center py-10 px-6 gap-3">
          <Center className="w-12 h-12 rounded-full bg-error-50 border border-error-200">
            <AlertCircle size={22} color={palette.error} />
          </Center>
          <Heading size="md" className="text-center">
            {errorCopy.title}
          </Heading>
          <Text size="sm" muted className="text-center">
            {errorCopy.text}
          </Text>
          <AppButton
            title="Yenidən yoxla"
            variant="primary"
            leftIcon={<RefreshCw size={15} color={palette.onPrimary} />}
            onPress={() => void refetch()}
            className="mt-2 min-w-[180px]"
          />
        </Card>
      </SafeScreen>
    );
  }

  return (
    <SafeScreen edges={['top']} className="px-5">
      <FlatList
        data={filteredCampaigns}
        keyExtractor={(item) => String(item.campaignId)}
        ListHeaderComponent={listHeader}
        ListFooterComponent={listFooter}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 32 }}
        ItemSeparatorComponent={() => <Box className="h-3" />}
        refreshControl={
          <RefreshControl
            refreshing={isRefetching}
            onRefresh={() => {
              void refetch();
              void refetchBooks();
            }}
            tintColor={palette.accent}
          />
        }
        renderItem={({ item, index }) => (
          <CampaignCard
            campaign={item}
            index={index}
            onPlay={handlePlay}
            onLeaderboard={handleLeaderboard}
          />
        )}
        ListEmptyComponent={
          <Card className="items-center py-12 px-6 gap-3">
            <Center className="w-12 h-12 rounded-full bg-background-100">
              <BookOpenCheck size={22} color={palette.textMuted} />
            </Center>
            <Heading size="md" className="text-center">
              Hazırda aktiv bilik yarışı yoxdur
            </Heading>
            <Text size="sm" muted className="text-center">
              Yeni kateqoriyalar tezliklə əlavə olunacaq.
            </Text>
            <AppButton
              title="Yenilə"
              variant="secondary"
              onPress={() => void refetch()}
              className="mt-1 min-w-[160px]"
            />
          </Card>
        }
      />
    </SafeScreen>
  );
}
