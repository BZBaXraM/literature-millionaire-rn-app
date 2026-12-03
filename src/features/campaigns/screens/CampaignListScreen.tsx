import React, { useMemo, useState } from 'react';
import { FlatList, RefreshControl } from 'react-native';
import { useRouter } from 'expo-router';
import {
  AlertCircle,
  BookOpenCheck,
  ChevronDown,
  LogIn,
  Moon,
  Play,
  RefreshCw,
  Sparkles,
  Sun,
  Trophy,
  UserRound,
} from 'lucide-react-native';
import { useAuthStore } from '@application/stores/useAuthStore';
import { useGameStore } from '@application/stores/useGameStore';
import { useThemeStore } from '@application/stores/useThemeStore';
import type { CampaignSummary } from '@domain/models/campaign';
import { CampaignLoadError, getCampaignErrorCopy } from '@domain/rules/errorClassifier';
import { formatDateRange } from '@domain/rules/formatting';
import { useContainer } from '@infrastructure/di/container';
import { ActionTileRow } from '@shared/components/ActionTileRow';
import { AppButton } from '@shared/components/AppButton';
import { AuraMeshCard } from '@shared/components/AuraMeshCard';
import { SafeScreen } from '@shared/components/SafeScreen';
import { useAppPalette } from '@shared/theme/useAppPalette';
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
  const clearStartError = useGameStore((s) => s.clearStartError);
  const toggleTheme = useThemeStore((s) => s.toggleTheme);

  const [filter, setFilter] = useState<FilterMode>('all');
  const [featuredIndex, setFeaturedIndex] = useState(0);
  const { data, isLoading, isRefetching, error, refetch } = useAvailableCampaigns();

  const campaigns = useMemo(() => data ?? [], [data]);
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
      {/* Top greeting header — Avatar + Welcome back / Name + circular utility button */}
      <HStack className="items-center justify-between">
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Profilə keç"
          onPress={() => router.push('/(tabs)/profile')}
          className="flex-row items-center gap-3 flex-1 pr-3"
        >
          <Avatar size="md">
            <AvatarFallbackText>
              {identity ? getInitials(identity.fullName) : 'K2'}
            </AvatarFallbackText>
          </Avatar>
          <VStack className="flex-1">
            <Text size="xs" muted>
              Xoş gəldiniz,
            </Text>
            <Text size="md" semibold className="text-typography-950" numberOfLines={1}>
              {identity ? identity.fullName : 'Kitabxana 2.0'}
            </Text>
          </VStack>
        </Pressable>

        <Pressable
          testID="home-theme-toggle-btn"
          accessibilityRole="button"
          accessibilityLabel={palette.mode === 'dark' ? 'Açıq mövzuya keç' : 'Tünd mövzuya keç'}
          onPress={() => void toggleTheme(palette.mode, secureStorage)}
          className="w-11 h-11 rounded-full bg-background-0 border border-outline-100 items-center justify-center active:opacity-75"
        >
          {palette.mode === 'dark' ? (
            <Sun size={18} color={palette.text} strokeWidth={1.9} />
          ) : (
            <Moon size={18} color={palette.text} strokeWidth={1.9} />
          )}
        </Pressable>
      </HStack>

      {/* Signature Iridescent Aura Hero Card */}
      {featuredCampaign ? (
        <VStack space="md">
          <AuraMeshCard variant="card" testID="home-aura-card" className="min-h-[192px] justify-between">
            <HStack className="items-center justify-between">
              <Pressable
                testID="home-campaign-switcher"
                accessibilityRole="button"
                accessibilityLabel="Seçilmiş yarışı dəyiş"
                onPress={handleCycleFeatured}
                className="flex-row items-center gap-1.5 rounded-full px-3.5 py-2 active:opacity-80"
                style={{ backgroundColor: '#F5F5F7' }}
              >
                <Text
                  size="xs"
                  semibold
                  style={{ color: '#0D0D0F' }}
                  numberOfLines={1}
                >
                  {featuredCampaign.quizMode.isPreview ? 'Sınaq yarışı' : 'Aktiv yarış'}
                  {campaigns.length > 1
                    ? ` · ${(featuredIndex % campaigns.length) + 1}/${campaigns.length}`
                    : ''}
                </Text>
                {campaigns.length > 1 ? (
                  <ChevronDown size={14} color="#0D0D0F" strokeWidth={2.2} />
                ) : null}
              </Pressable>

              {/* Translucent dual-ring mark */}
              <HStack className="items-center">
                <Box
                  className="w-6 h-6 rounded-full"
                  style={{ backgroundColor: 'rgba(255,255,255,0.45)' }}
                />
                <Box
                  className="w-6 h-6 rounded-full -ml-2.5"
                  style={{ backgroundColor: 'rgba(255,255,255,0.28)' }}
                />
              </HStack>
            </HStack>

            <VStack space="xs" className="mt-10">
              <Text size="xs" style={{ color: 'rgba(255,255,255,0.82)' }} numberOfLines={1}>
                {featuredCampaign.book
                  ? `${featuredCampaign.book.title} · ${featuredCampaign.book.author}`
                  : formatDateRange(featuredCampaign.startDate, featuredCampaign.endDate)}
              </Text>
              <HStack className="items-end justify-between gap-2">
                <VStack className="flex-1">
                  <Text
                    className="text-[28px] leading-9 font-medium tracking-tight"
                    style={{ color: '#FFFFFF' }}
                    numberOfLines={1}
                  >
                    {featuredCampaign.quizMode.title}
                  </Text>
                  <Text
                    size="xs"
                    style={{ color: 'rgba(255,255,255,0.78)', fontVariant: ['tabular-nums'] }}
                  >
                    {featuredCampaign.questionCount} sual · Keçid: {featuredCampaign.passingScore} düzgün
                  </Text>
                </VStack>
                <Center
                  className="w-9 h-9 rounded-full"
                  style={{ backgroundColor: 'rgba(255,255,255,0.16)' }}
                >
                  <Sparkles size={16} color="#FFFFFF" strokeWidth={1.9} />
                </Center>
              </HStack>
            </VStack>
          </AuraMeshCard>

          {/* 3-Tile Action Strip: Dark | Dark | Crisp White CTA */}
          <ActionTileRow
            testID="home-action-row"
            items={[
              {
                id: 'leaderboard',
                label: 'Reytinq',
                icon: <Trophy size={19} color={palette.text} strokeWidth={1.8} />,
                onPress: () => handleLeaderboard(featuredCampaign),
                testID: 'home-action-leaderboard',
              },
              {
                id: 'account',
                label: identity ? 'Profil' : 'Daxil ol',
                icon: identity ? (
                  <UserRound size={19} color={palette.text} strokeWidth={1.8} />
                ) : (
                  <LogIn size={19} color={palette.text} strokeWidth={1.8} />
                ),
                onPress: () => router.push(identity ? '/(tabs)/profile' : '/auth'),
                testID: 'home-action-account',
              },
              {
                id: 'play',
                label: 'Başla',
                primary: true,
                icon: <Play size={19} color={palette.onPrimary} strokeWidth={2} />,
                onPress: () => handlePlay(featuredCampaign),
                testID: 'home-action-play',
              },
            ]}
          />
        </VStack>
      ) : null}

      {/* Section header */}
      {campaigns.length > 0 ? (
        <HStack className="items-center justify-between pt-1">
          <Heading size="lg" className="text-typography-950 font-medium">
            Bütün yarışlar
          </Heading>

          {hasLive && hasPreview ? (
            <Pressable
              accessibilityRole="button"
              onPress={handleCycleFilter}
              className="flex-row items-center gap-1 py-1 px-2"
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
        contentContainerStyle={{ paddingBottom: 118 }}
        ItemSeparatorComponent={() => <Box className="h-2.5" />}
        refreshControl={
          <RefreshControl
            refreshing={isRefetching}
            onRefresh={() => void refetch()}
            tintColor={palette.text}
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
