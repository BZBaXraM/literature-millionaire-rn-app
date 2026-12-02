import React, { useMemo, useState } from 'react';
import { FlatList, RefreshControl, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { AlertCircle, BookOpenCheck, LogIn, Moon, RefreshCw, Sparkles, Sun } from 'lucide-react-native';
import { useAuthStore } from '@application/stores/useAuthStore';
import { useGameStore } from '@application/stores/useGameStore';
import { useThemeStore } from '@application/stores/useThemeStore';
import type { CampaignSummary } from '@domain/models/campaign';
import { CampaignLoadError, getCampaignErrorCopy } from '@domain/rules/errorClassifier';
import { useContainer } from '@infrastructure/di/container';
import { AppButton } from '@shared/components/AppButton';
import { BrandMark } from '@shared/components/BrandMark';
import { SafeScreen } from '@shared/components/SafeScreen';
import { useAppPalette } from '@shared/theme/useAppPalette';
import {
  Avatar,
  AvatarFallbackText,
  Badge,
  BadgeText,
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

  const filterChips: { id: FilterMode; label: string }[] = [
    { id: 'all', label: `Hamısı (${campaigns.length})` },
    ...(hasLive ? [{ id: 'live' as const, label: 'Aktiv' }] : []),
    ...(hasPreview ? [{ id: 'preview' as const, label: 'Sınaq' }] : []),
  ];

  const listHeader = (
    <VStack space="lg" className="pt-2 pb-4">
      <HStack className="items-center justify-between">
        <HStack space="sm" className="items-center">
          <BrandMark size="sm" />
          <VStack>
            <Text size="xs" bold className="uppercase tracking-widest text-primary-600">
              Kitabxana 2.0
            </Text>
            <Text size="xs" muted>
              Mobil bilik studiyası
            </Text>
          </VStack>
        </HStack>

        <HStack space="sm" className="items-center">
          <Pressable
            testID="home-theme-toggle-btn"
            accessibilityRole="button"
            accessibilityLabel={palette.mode === 'dark' ? 'Açıq mövzuya keç' : 'Tünd mövzuya keç'}
            onPress={() => void toggleTheme(palette.mode, secureStorage)}
            className="w-9 h-9 rounded-full bg-background-0 border border-outline-200 items-center justify-center"
          >
            {palette.mode === 'dark' ? (
              <Sun size={16} color={palette.warning} strokeWidth={2.3} />
            ) : (
              <Moon size={16} color={palette.textSecondary} strokeWidth={2.3} />
            )}
          </Pressable>

          {identity ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Profilə keç"
              onPress={() => router.push('/(tabs)/profile')}
              className="flex-row items-center gap-2 bg-background-0 border border-outline-200 rounded-full pl-1.5 pr-3 py-1"
            >
              <Avatar size="xs">
                <AvatarFallbackText>{getInitials(identity.fullName)}</AvatarFallbackText>
              </Avatar>
              <Text size="xs" bold className="text-typography-900 max-w-[100px]" numberOfLines={1}>
                {identity.fullName}
              </Text>
            </Pressable>
          ) : (
            <Pressable
              accessibilityRole="button"
              onPress={() => router.push('/auth')}
              className="flex-row items-center gap-1.5 bg-primary-50 border border-primary-200 rounded-full px-3.5 py-2"
            >
              <LogIn size={14} color={palette.primary} strokeWidth={2.4} />
              <Text size="xs" bold className="text-primary-600">
                Daxil ol
              </Text>
            </Pressable>
          )}
        </HStack>
      </HStack>

      <VStack space="xs">
        <Heading size="2xl" className="text-typography-950">
          Bilik yarışları
        </Heading>
        <Text size="sm" muted>
          {campaigns.length > 0
            ? `${campaigns.length} aktiv mövzu — kateqoriya seçin və dərhal başlayın`
            : 'Oxu · Tanı · Cavablandır'}
        </Text>
      </VStack>

      {campaigns.length > 0 ? (
        <Card
          variant="filled"
          size="sm"
          className="bg-primary-50 border border-primary-200 px-4 py-3.5"
        >
          <HStack space="md" className="items-center">
            <Center className="w-10 h-10 rounded-2xl bg-background-0 border border-primary-200">
              <Sparkles size={18} color={palette.primary} strokeWidth={2.2} />
            </Center>
            <VStack className="flex-1">
              <Text size="xs" bold className="text-primary-700">
                Günün seçimi
              </Text>
              <Text size="sm" muted numberOfLines={1}>
                Hər yarışda vaxt limiti və lider cədvəli aktivdir
              </Text>
            </VStack>
            <Badge action="secondary" variant="outline" size="sm">
              <BadgeText>{campaigns.length} mövzu</BadgeText>
            </Badge>
          </HStack>
        </Card>
      ) : null}

      {filterChips.length > 1 ? (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ gap: 8 }}
        >
          {filterChips.map((chip) => {
            const active = filter === chip.id;
            return (
              <Pressable
                key={chip.id}
                accessibilityRole="tab"
                accessibilityState={{ selected: active }}
                onPress={() => setFilter(chip.id)}
                className={`px-4 py-2 rounded-full border ${
                  active
                    ? 'bg-primary-600 border-primary-600'
                    : 'bg-background-0 border-outline-200'
                }`}
              >
                <Text
                  size="xs"
                  bold
                  className={active ? 'text-typography-0' : 'text-typography-600'}
                >
                  {chip.label}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      ) : null}
    </VStack>
  );

  if (isLoading) {
    return (
      <SafeScreen edges={['top']} className="px-4">
        {listHeader}
        <Card className="items-center py-10 gap-3">
          <Spinner size="large" />
          <Heading size="md" className="text-center">
            Kateqoriyalar yüklənir…
          </Heading>
          <Text size="sm" muted className="text-center">
            Aktiv bilik yarışları serverdən alınır
          </Text>
        </Card>
      </SafeScreen>
    );
  }

  if (errorCopy) {
    return (
      <SafeScreen edges={['top']} className="px-4">
        {listHeader}
        <Card className="items-center py-8 px-6 gap-3">
          <Center className="w-12 h-12 rounded-2xl bg-error-50 border border-error-200">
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
            leftIcon={<RefreshCw size={16} color={palette.white} />}
            onPress={() => void refetch()}
            className="mt-2 min-w-[180px]"
          />
        </Card>
      </SafeScreen>
    );
  }

  return (
    <SafeScreen edges={['top']} className="px-4">
      <FlatList
        data={filteredCampaigns}
        keyExtractor={(item) => String(item.campaignId)}
        ListHeaderComponent={listHeader}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 28 }}
        ItemSeparatorComponent={() => <Box className="h-3.5" />}
        refreshControl={
          <RefreshControl
            refreshing={isRefetching}
            onRefresh={() => void refetch()}
            tintColor={palette.primary}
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
          <Card className="items-center py-10 px-6 gap-3">
            <Center className="w-12 h-12 rounded-2xl bg-background-100">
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
