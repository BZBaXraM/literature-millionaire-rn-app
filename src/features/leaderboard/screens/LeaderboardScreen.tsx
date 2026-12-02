import React from 'react';
import { FlatList, RefreshControl } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { AlertCircle, ArrowLeft, Home, RefreshCw, Trophy, UserPlus } from 'lucide-react-native';
import { useGameStore } from '@application/stores/useGameStore';
import { AppButton } from '@shared/components/AppButton';
import { SafeScreen } from '@shared/components/SafeScreen';
import { useAppPalette } from '@shared/theme/useAppPalette';
import {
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
import { LeaderboardRow } from '../components/LeaderboardRow';
import { Podium } from '../components/Podium';
import { useLeaderboardQuery } from '../hooks/useLeaderboardQuery';

function parseCampaignId(raw: string | string[] | undefined): number | null {
  const value = Array.isArray(raw) ? raw[0] : raw;
  if (!value || !/^[1-9]\d*$/.test(value)) return null;
  const parsed = Number(value);
  return Number.isSafeInteger(parsed) ? parsed : null;
}

export function LeaderboardScreen() {
  const router = useRouter();
  const palette = useAppPalette();
  const params = useLocalSearchParams<{ campaignId?: string }>();
  const campaignId = parseCampaignId(params.campaignId);
  const resetGame = useGameStore((s) => s.reset);

  const { data, isLoading, isRefetching, isError, refetch } = useLeaderboardQuery(
    campaignId,
    'all',
  );

  const headerBar = (
    <HStack space="md" className="items-center py-1">
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Geri"
        onPress={() => router.back()}
        className="w-10 h-10 rounded-full bg-background-0 border border-outline-200 items-center justify-center"
      >
        <ArrowLeft size={18} color={palette.text} strokeWidth={2.2} />
      </Pressable>
      <Heading size="lg" className="flex-1 text-typography-950">
        Lider cədvəli
      </Heading>
    </HStack>
  );

  if (campaignId === null) {
    return (
      <SafeScreen className="px-4">
        {headerBar}
        <Card className="items-center py-10 px-6 gap-4 mt-4">
          <Center className="w-12 h-12 rounded-2xl bg-error-50 border border-error-200">
            <AlertCircle size={22} color={palette.error} />
          </Center>
          <Heading size="md" className="text-center">
            Kampaniya ünvanı düzgün deyil
          </Heading>
          <AppButton title="Ana səhifə" variant="secondary" onPress={() => router.replace('/')} />
        </Card>
      </SafeScreen>
    );
  }

  if (isLoading) {
    return (
      <SafeScreen className="px-4">
        {headerBar}
        <Card className="items-center py-10 gap-3 mt-4">
          <Spinner size="large" />
          <Heading size="md" className="text-center">
            Lider cədvəli yüklənir…
          </Heading>
        </Card>
      </SafeScreen>
    );
  }

  if (isError || !data) {
    return (
      <SafeScreen className="px-4">
        {headerBar}
        <Card className="items-center py-10 px-6 gap-4 mt-4">
          <Center className="w-12 h-12 rounded-2xl bg-error-50 border border-error-200">
            <AlertCircle size={22} color={palette.error} />
          </Center>
          <Heading size="md" className="text-center">
            Lider cədvəlini yükləmək mümkün olmadı
          </Heading>
          <AppButton
            title="Yenidən yoxla"
            variant="primary"
            leftIcon={<RefreshCw size={15} color={palette.white} />}
            onPress={() => void refetch()}
          />
        </Card>
      </SafeScreen>
    );
  }

  const listHeader = (
    <VStack space="md" className="pt-1 pb-4">
      {headerBar}

      <Card variant="elevated" size="lg" className="items-center gap-3">
        <Badge action="primary" variant="outline" size="md" className="self-center">
          <Trophy size={13} color={palette.primary} />
          <BadgeText>{data.quizMode.title}</BadgeText>
        </Badge>
        <Text size="xs" muted>
          {data.entries.length} iştirakçı
        </Text>
        <Podium entries={data.entries} />
      </Card>

      <HStack space="sm">
        <AppButton
          title="Növbəti iştirakçı"
          variant="primary"
          size="md"
          leftIcon={<UserPlus size={15} color={palette.white} />}
          onPress={() => {
            resetGame();
            router.push({
              pathname: '/auth',
              params: { campaignId: String(campaignId) },
            });
          }}
          className="flex-1"
        />
        <AppButton
          title="Ana səhifə"
          variant="secondary"
          size="md"
          leftIcon={<Home size={15} color={palette.text} />}
          onPress={() => router.replace('/')}
          className="flex-1"
        />
      </HStack>
    </VStack>
  );

  return (
    <SafeScreen className="px-4">
      <FlatList
        data={data.entries}
        keyExtractor={(item) => `${item.rank}-${item.completedAtUtc}`}
        ListHeaderComponent={listHeader}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 32 }}
        ItemSeparatorComponent={() => <Box className="h-2.5" />}
        refreshControl={
          <RefreshControl
            refreshing={isRefetching}
            onRefresh={() => void refetch()}
            tintColor={palette.primary}
          />
        }
        renderItem={({ item }) => <LeaderboardRow entry={item} />}
        ListEmptyComponent={
          <Card className="items-center py-10 gap-2">
            <Heading size="md" className="text-center">
              Hələ tamamlanmış nəticə yoxdur
            </Heading>
          </Card>
        }
      />
    </SafeScreen>
  );
}
