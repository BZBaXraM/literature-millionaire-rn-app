import React, { useMemo, useState } from 'react';
import { FlatList, RefreshControl } from 'react-native';
import { useRouter } from 'expo-router';
import {
  AlertCircle,
  BookOpen,
  BookOpenCheck,
  ChevronDown,
  Coins,
  Moon,
  Play,
  RefreshCw,
  ShoppingBag,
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
import { ActionTileRow } from '@shared/components/ActionTileRow';
import { AppButton } from '@shared/components/AppButton';
import { AuraMeshCard } from '@shared/components/AuraMeshCard';
import { SafeScreen } from '@shared/components/SafeScreen';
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

  const handleCycleFilter = () => {
    const order: FilterMode[] = ['all'];
    if (hasLive) order.push('live');
    if (hasPreview) order.push('preview');
    if (order.length <= 1) return;
    const idx = order.indexOf(filter);
    setFilter(order[(idx + 1) % order.length]!);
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

  const filterLabel =
    filter === 'all' ? 'Hamısı' : filter === 'live' ? 'Aktiv' : 'Sınaq';

  const listHeader = (
    <VStack space="lg" className="pt-2 pb-5">
      {/* Editorial Greeting Header + Gilded Coin Pill + Theme Toggle */}
      <HStack className="items-center justify-between gap-2">
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Profilə keç"
          onPress={() => router.push('/(tabs)/profile')}
          className="flex-row items-center gap-3 flex-1 pr-2"
        >
          <Avatar
            size="md"
            style={{
              backgroundColor: palette.accentSoft,
              borderColor: palette.accent,
              borderWidth: 1,
            }}
          >
            <AvatarFallbackText style={{ color: palette.accent }}>
              {identity ? getInitials(identity.fullName) : 'K2'}
            </AvatarFallbackText>
          </Avatar>
          <VStack className="flex-1">
            <Text size="2xs" semibold style={{ color: palette.accent, letterSpacing: 1.1 }}>
              KİTABXANA 2.0
            </Text>
            <Text
              size="md"
              semibold
              className="text-typography-950"
              style={{ fontFamily: SERIF_FONT }}
              numberOfLines={1}
            >
              {identity ? identity.fullName : 'Xoş gəldiniz, Oxucu'}
            </Text>
          </VStack>
        </Pressable>

        <HStack space="xs" className="items-center">
          <Pressable
            testID="home-coin-pill"
            accessibilityRole="button"
            accessibilityLabel="Koin mağazasına keç"
            onPress={() => router.push('/(tabs)/shop')}
            className="flex-row items-center gap-1.5 rounded-full px-3 min-h-[44px] border active:opacity-80"
            style={{
              backgroundColor: palette.accentSoft,
              borderColor: palette.accent,
            }}
          >
            <Coins size={14} color={palette.accent} strokeWidth={2.2} />
            <Text
              size="xs"
              semibold
              style={{ color: palette.accent, fontVariant: ['tabular-nums'] }}
            >
              {coinBalance !== null ? `${coinBalance}` : 'Mağaza'}
            </Text>
          </Pressable>

          <Pressable
            testID="home-theme-toggle-btn"
            accessibilityRole="button"
            accessibilityLabel={palette.mode === 'dark' ? 'Krem Perqament mövzusu' : 'Gecə Kitabxanası mövzusu'}
            onPress={() => void toggleTheme(palette.mode, secureStorage)}
            className="w-11 h-11 rounded-full bg-background-0 border border-outline-200 items-center justify-center active:opacity-75"
          >
            {palette.mode === 'dark' ? (
              <Sun size={17} color={palette.accent} strokeWidth={1.9} />
            ) : (
              <Moon size={17} color={palette.primary} strokeWidth={1.9} />
            )}
          </Pressable>
        </HStack>
      </HStack>

      {/* Editorial Featured Literary Hero Card */}
      {featuredCampaign ? (
        <VStack space="md">
          <AuraMeshCard variant="card" testID="home-aura-card" className="min-h-[214px] justify-between">
            <HStack className="items-center justify-between gap-2">
              <Pressable
                testID="home-campaign-switcher"
                accessibilityRole="button"
                accessibilityLabel="Seçilmiş yarışı dəyiş"
                onPress={handleCycleFeatured}
                className="flex-row items-center gap-1.5 rounded-full px-3.5 py-1.5 active:opacity-80"
                style={{ backgroundColor: 'rgba(246, 242, 233, 0.94)' }}
              >
                <Text
                  size="xs"
                  semibold
                  style={{ color: '#142621' }}
                  numberOfLines={1}
                >
                  {featuredCampaign.quizMode.isPreview ? 'Sınaq yarışı' : 'Seçilmiş yarış'}
                  {campaigns.length > 1
                    ? ` · ${(featuredIndex % campaigns.length) + 1}/${campaigns.length}`
                    : ''}
                </Text>
                {campaigns.length > 1 ? (
                  <ChevronDown size={13} color="#142621" strokeWidth={2.2} />
                ) : null}
              </Pressable>

              {(featuredCampaign.maxRewardCoins ?? 0) > 0 ? (
                <HStack
                  space="xs"
                  className="items-center rounded-full px-3 py-1.5"
                  style={{
                    backgroundColor: 'rgba(240, 194, 107, 0.2)',
                    borderWidth: 1,
                    borderColor: 'rgba(240, 194, 107, 0.45)',
                  }}
                >
                  <Coins size={13} color="#F3CF82" strokeWidth={2.2} />
                  <Text size="xs" semibold style={{ color: '#F3CF82' }}>
                    +{featuredCampaign.maxRewardCoins} koin
                  </Text>
                </HStack>
              ) : null}
            </HStack>

            <HStack space="md" className="items-end mt-5">
              <VStack space="xs" className="flex-1">
                <Text
                  size="2xs"
                  semibold
                  style={{ color: '#F3CF82', letterSpacing: 1.2 }}
                  numberOfLines={1}
                >
                  {featuredCampaign.book
                    ? featuredCampaign.book.author.toUpperCase()
                    : formatDateRange(featuredCampaign.startDate, featuredCampaign.endDate)}
                </Text>
                <Text
                  className="text-[24px] leading-7"
                  style={{ color: '#F6F2E9', fontFamily: SERIF_FONT, fontWeight: '600' }}
                  numberOfLines={2}
                >
                  {featuredCampaign.book ? featuredCampaign.book.title : featuredCampaign.quizMode.title}
                </Text>
                <Text
                  size="xs"
                  style={{ color: 'rgba(246, 242, 233, 0.8)' }}
                  numberOfLines={2}
                >
                  {featuredCampaign.book
                    ? featuredCampaign.quizMode.title
                    : featuredCampaign.quizMode.description}
                </Text>
                <Text
                  size="2xs"
                  style={{ color: 'rgba(243, 207, 130, 0.88)', fontVariant: ['tabular-nums'], marginTop: 4 }}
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
                    width={86}
                    height={124}
                    showRibbon
                  />
                </Pressable>
              ) : null}
            </HStack>
          </AuraMeshCard>

          {/* 3-Tile Action Strip */}
          <ActionTileRow
            testID="home-action-row"
            items={[
              {
                id: 'leaderboard',
                label: 'Reytinq',
                icon: <Trophy size={18} color={palette.accent} strokeWidth={1.9} />,
                onPress: () => handleLeaderboard(featuredCampaign),
                testID: 'home-action-leaderboard',
              },
              {
                id: 'shop',
                label: featuredCampaign.book ? 'Kitab' : 'Mağaza',
                icon: featuredCampaign.book ? (
                  <BookOpen size={18} color={palette.text} strokeWidth={1.9} />
                ) : (
                  <ShoppingBag size={18} color={palette.accent} strokeWidth={1.9} />
                ),
                onPress: () =>
                  featuredCampaign.book
                    ? handleOpenBook(featuredCampaign.book.id)
                    : router.push('/(tabs)/shop'),
                testID: 'home-action-account',
              },
              {
                id: 'play',
                label: 'Başla',
                primary: true,
                icon: <Play size={18} color={palette.onPrimary} fill={palette.onPrimary} />,
                onPress: () => handlePlay(featuredCampaign),
                testID: 'home-action-play',
              },
            ]}
          />
        </VStack>
      ) : null}

      {/* Daily Azerbaijani Literary Quote */}
      <DailyQuoteCard />

      {/* Horizontal Book Shelf */}
      <BookShelfCarousel books={books} onSelectBook={(b) => handleOpenBook(b.id)} />

      {/* Section header */}
      {campaigns.length > 0 ? (
        <HStack className="items-center justify-between pt-1">
          <Heading
            size="lg"
            className="text-typography-950"
            style={{ fontFamily: SERIF_FONT }}
          >
            Bilik yarışları
          </Heading>

          {hasLive && hasPreview ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Filtr: ${filterLabel}`}
              onPress={handleCycleFilter}
              className="flex-row items-center gap-1 min-h-[44px] px-3"
            >
              <Text size="xs" muted>
                {filterLabel} ({filteredCampaigns.length})
              </Text>
              <ChevronDown size={13} color={palette.textMuted} />
            </Pressable>
          ) : (
            <Text size="xs" muted>
              {campaigns.length} mövzu
            </Text>
          )}
        </HStack>
      ) : null}
    </VStack>
  );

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
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 124 }}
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
