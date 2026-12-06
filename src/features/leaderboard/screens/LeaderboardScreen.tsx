import React, { useMemo, useState } from 'react';
import { FlatList, RefreshControl } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { AlertCircle, Home, RefreshCw, Trophy, UserPlus } from 'lucide-react-native';
import { useGameStore } from '@application/stores/useGameStore';
import { formatDuration } from '@domain/rules/formatting';
import { ActionTileRow } from '@shared/components/ActionTileRow';
import { AppButton } from '@shared/components/AppButton';
import { SafeScreen } from '@shared/components/SafeScreen';
import { SegmentedPill } from '@shared/components/SegmentedPill';
import { TopNavBar } from '@shared/components/TopNavBar';
import { useAppPalette } from '@shared/theme/useAppPalette';
import { Box, Card, Center, Heading, HStack, Pressable, Spinner, Text, VStack } from '@shared/ui';
import { LeaderboardRow } from '../components/LeaderboardRow';
import { Podium } from '../components/Podium';
import { ScoreBarChart } from '../components/ScoreBarChart';
import { useLeaderboardQuery } from '../hooks/useLeaderboardQuery';

type ViewMode = 'chart' | 'podium';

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
  const [viewMode, setViewMode] = useState<ViewMode>('chart');

  const { data, isLoading, isRefetching, isError, refetch } = useLeaderboardQuery(
    campaignId,
    'all',
  );

  const stats = useMemo(() => {
    const entries = data?.entries ?? [];
    if (entries.length === 0) {
      return null;
    }
    const topScore = entries[0]!.pointsEarned;
    const maxPoints = entries[0]!.maxPoints;
    const avgScore =
      entries.reduce((sum, e) => sum + e.pointsEarned, 0) / entries.length;
    const fastest = Math.min(...entries.map((e) => e.durationSeconds));
    return {
      count: entries.length,
      topScore,
      maxPoints,
      avgScore: avgScore.toFixed(1),
      fastest: formatDuration(fastest),
    };
  }, [data]);

  const headerBar = (
    <TopNavBar
      title={data?.quizMode.title ?? 'Lider cədvəli'}
      onBack={() => router.back()}
      rightSlot={
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Yenilə"
          onPress={() => void refetch()}
          className="w-11 h-11 rounded-full bg-background-0 border border-outline-100 items-center justify-center active:opacity-75"
        >
          <RefreshCw size={17} color={palette.text} strokeWidth={1.9} />
        </Pressable>
      }
    />
  );

  if (campaignId === null) {
    return (
      <SafeScreen className="px-5">
        {headerBar}
        <Card className="items-center py-10 px-6 gap-4 mt-4">
          <Center className="w-12 h-12 rounded-full bg-error-50 border border-error-200">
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
      <SafeScreen className="px-5">
        {headerBar}
        <Card className="items-center py-12 gap-3 mt-4">
          <Spinner size="large" />
          <Heading size="sm" className="text-center">
            Lider cədvəli yüklənir…
          </Heading>
        </Card>
      </SafeScreen>
    );
  }

  if (isError || !data) {
    return (
      <SafeScreen className="px-5">
        {headerBar}
        <Card className="items-center py-10 px-6 gap-4 mt-4">
          <Center className="w-12 h-12 rounded-full bg-error-50 border border-error-200">
            <AlertCircle size={22} color={palette.error} />
          </Center>
          <Heading size="md" className="text-center">
            Lider cədvəlini yükləmək mümkün olmadı
          </Heading>
          <AppButton
            title="Yenidən yoxla"
            variant="primary"
            leftIcon={<RefreshCw size={15} color={palette.onPrimary} />}
            onPress={() => void refetch()}
          />
        </Card>
      </SafeScreen>
    );
  }

  const listHeader = (
    <VStack space="md" className="pt-1 pb-4">
      {headerBar}

      {data.entries.length > 0 ? (
        <>
          <SegmentedPill
            value={viewMode}
            onChange={setViewMode}
            options={[
              { id: 'chart', label: 'Analitika' },
              { id: 'podium', label: 'İlk üçlük' },
            ]}
          />

          {viewMode === 'chart' ? (
            <ScoreBarChart entries={data.entries} />
          ) : (
            <Podium entries={data.entries} />
          )}

          {stats ? (
            <VStack space="sm">
              <HStack space="sm">
                <Card variant="elevated" size="md" className="flex-1 gap-1.5">
                  <Text size="xs" muted>
                    İştirakçılar
                  </Text>
                  <Text
                    className="text-2xl font-normal text-typography-950"
                    style={{ fontVariant: ['tabular-nums'] }}
                  >
                    {stats.count}
                  </Text>
                </Card>

                <Card variant="elevated" size="md" className="flex-1 gap-1.5">
                  <Text size="xs" muted>
                    Ən yüksək xal
                  </Text>
                  <Text
                    className="text-2xl font-normal text-typography-950"
                    style={{ fontVariant: ['tabular-nums'] }}
                  >
                    {stats.topScore}/{stats.maxPoints}
                  </Text>
                </Card>
              </HStack>

              <HStack space="sm">
                <Card variant="elevated" size="md" className="flex-1 gap-1.5">
                  <Text size="xs" muted>
                    Orta nəticə
                  </Text>
                  <Text
                    className="text-2xl font-normal text-typography-950"
                    style={{ fontVariant: ['tabular-nums'] }}
                  >
                    {stats.avgScore}
                  </Text>
                </Card>

                <Card variant="elevated" size="md" className="flex-1 gap-1.5">
                  <Text size="xs" muted>
                    Ən sürətli
                  </Text>
                  <Text
                    className="text-2xl font-normal text-typography-950"
                    style={{ fontVariant: ['tabular-nums'] }}
                  >
                    {stats.fastest}
                  </Text>
                </Card>
              </HStack>
            </VStack>
          ) : null}
        </>
      ) : null}

      <ActionTileRow
        items={[
          {
            id: 'home',
            label: 'Ana səhifə',
            icon: <Home size={18} color={palette.text} strokeWidth={1.9} />,
            onPress: () => router.replace('/'),
          },
          {
            id: 'next-player',
            label: 'Növbəti iştirakçı',
            primary: true,
            icon: <UserPlus size={18} color={palette.onPrimary} strokeWidth={2} />,
            onPress: () => {
              resetGame();
              router.push({
                pathname: '/auth',
                params: { campaignId: String(campaignId) },
              });
            },
          },
        ]}
      />

      {data.entries.length > 0 ? (
        <HStack className="items-center justify-between pt-1">
          <Heading size="md" className="text-typography-950 font-medium">
            Bütün iştirakçılar
          </Heading>
          <Text size="xs" muted>
            {data.entries.length} nəticə
          </Text>
        </HStack>
      ) : null}
    </VStack>
  );

  return (
    <SafeScreen className="px-5">
      <FlatList
        data={data.entries}
        keyExtractor={(item) => `${item.rank}-${item.completedAtUtc}`}
        ListHeaderComponent={listHeader}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 36 }}
        ItemSeparatorComponent={() => <Box className="h-2.5" />}
        refreshControl={
          <RefreshControl
            refreshing={isRefetching}
            onRefresh={() => void refetch()}
            tintColor={palette.accent}
          />
        }
        renderItem={({ item }) => <LeaderboardRow entry={item} />}
        ListEmptyComponent={
          <Card className="items-center py-12 gap-3">
            <Center className="w-12 h-12 rounded-full bg-background-100">
              <Trophy size={22} color={palette.textMuted} />
            </Center>
            <Heading size="md" className="text-center">
              Hələ tamamlanmış nəticə yoxdur
            </Heading>
          </Card>
        }
      />
    </SafeScreen>
  );
}
