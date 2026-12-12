import React, { useMemo, useState } from 'react';
import { FlatList, RefreshControl } from 'react-native';
import { useRouter } from 'expo-router';
import { AlertCircle, Play, RefreshCw, Trophy } from 'lucide-react-native';
import { useAvailableCampaigns } from '@features/campaigns/hooks/useAvailableCampaigns';
import { formatDuration } from '@domain/rules/formatting';
import { AppButton } from '@shared/components/AppButton';
import { SafeScreen } from '@shared/components/SafeScreen';
import { SegmentedPill } from '@shared/components/SegmentedPill';
import { TopNavBar } from '@shared/components/TopNavBar';
import { useAppPalette } from '@shared/theme/useAppPalette';
import { Box, Card, Center, Heading, HStack, Pressable, Spinner, Text, VStack } from '@shared/ui';
import { LeaderboardRow } from '../components/LeaderboardRow';
import { ScoreBarChart } from '../components/ScoreBarChart';
import { useLeaderboardQuery } from '../hooks/useLeaderboardQuery';

type AnalyticsTab = 'leaders' | 'summary';

/**
 * Clean Leaderboard & Analytics Hub:
 * - "Nəticələr" focuses directly on the interactive score chart and top rankings.
 * - "Göstəricilər" surfaces the 2-column campaign statistics grid.
 */
export function AnalyticsHubScreen() {
  const router = useRouter();
  const palette = useAppPalette();
  const [tab, setTab] = useState<AnalyticsTab>('leaders');
  const [selectedIdx, setSelectedIdx] = useState(0);

  const campaignsQuery = useAvailableCampaigns();
  const campaigns = useMemo(() => campaignsQuery.data ?? [], [campaignsQuery.data]);
  const activeCampaign =
    campaigns.length > 0 ? campaigns[selectedIdx % campaigns.length]! : null;

  const leaderboardQuery = useLeaderboardQuery(activeCampaign?.campaignId ?? null, 'all');
  const entries = useMemo(
    () => leaderboardQuery.data?.entries ?? [],
    [leaderboardQuery.data],
  );

  const metrics = useMemo(() => {
    const count = entries.length;
    const topScore = count > 0 ? entries[0]!.pointsEarned : 0;
    const maxPoints = count > 0 ? entries[0]!.maxPoints : (activeCampaign?.questionCount ?? 0);
    const avgScore =
      count > 0
        ? (entries.reduce((acc, item) => acc + item.pointsEarned, 0) / count).toFixed(1)
        : '0.0';
    const fastest =
      count > 0 ? formatDuration(Math.min(...entries.map((e) => e.durationSeconds))) : '—';

    return [
      { label: 'İştirakçılar', value: String(count) },
      { label: 'Ən yüksək xal', value: `${topScore}/${maxPoints}` },
      { label: 'Orta nəticə', value: avgScore },
      { label: 'Ən sürətli', value: fastest },
      { label: 'Sual sayı', value: String(activeCampaign?.questionCount ?? 0) },
      { label: 'Keçid balı', value: String(activeCampaign?.passingScore ?? 0) },
    ];
  }, [entries, activeCampaign]);

  const handleCycleCampaign = () => {
    if (campaigns.length <= 1) return;
    setSelectedIdx((prev) => (prev + 1) % campaigns.length);
  };

  const handleRefresh = () => {
    void campaignsQuery.refetch();
    void leaderboardQuery.refetch();
  };

  const headerBar = (
    <TopNavBar
      title="Reytinq"
      rightSlot={
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Yenilə"
          onPress={handleRefresh}
          className="w-10 h-10 rounded-full bg-background-0 border border-outline-100 items-center justify-center active:opacity-75"
        >
          <RefreshCw size={16} color={palette.text} strokeWidth={1.9} />
        </Pressable>
      }
    />
  );

  if (campaignsQuery.isLoading) {
    return (
      <SafeScreen edges={['top']} className="px-5">
        {headerBar}
        <Card className="items-center py-12 gap-3 mt-4">
          <Spinner size="large" />
          <Text size="sm" muted>
            Reytinq yüklənir…
          </Text>
        </Card>
      </SafeScreen>
    );
  }

  if (campaignsQuery.isError || !activeCampaign) {
    return (
      <SafeScreen edges={['top']} className="px-5">
        {headerBar}
        <Card className="items-center py-10 px-6 gap-4 mt-4">
          <Center className="w-12 h-12 rounded-full bg-background-100">
            <AlertCircle size={22} color={palette.textMuted} />
          </Center>
          <Heading size="md" className="text-center">
            Aktiv kampaniya tapılmadı
          </Heading>
          <AppButton title="Yenilə" variant="primary" onPress={handleRefresh} />
        </Card>
      </SafeScreen>
    );
  }

  const listHeader = (
    <VStack space="md" className="pb-4">
      {headerBar}

      <SegmentedPill
        value={tab}
        onChange={setTab}
        options={[
          { id: 'leaders', label: 'Nəticələr' },
          { id: 'summary', label: 'Göstəricilər' },
        ]}
      />

      {leaderboardQuery.isLoading ? (
        <Card className="items-center py-12 gap-3">
          <Spinner size="large" />
          <Text size="sm" muted>
            Reytinq hesablanır…
          </Text>
        </Card>
      ) : entries.length > 0 ? (
        <ScoreBarChart
          entries={entries}
          selectorLabel={activeCampaign.quizMode.title}
          onPressSelector={handleCycleCampaign}
        />
      ) : (
        <Card className="items-center py-10 px-5 gap-3">
          <Center className="w-12 h-12 rounded-full bg-background-100">
            <Trophy size={22} color={palette.textMuted} />
          </Center>
          <Heading size="sm" className="text-center">
            {activeCampaign.quizMode.title}
          </Heading>
          <Text size="xs" muted className="text-center">
            Bu kateqoriyada hələ tamamlanmış nəticə yoxdur. İlk lider siz olun!
          </Text>
          <HStack space="sm" className="w-full pt-1">
            {campaigns.length > 1 ? (
              <AppButton
                title="Digər mövzu"
                variant="secondary"
                size="sm"
                onPress={handleCycleCampaign}
                className="flex-1"
              />
            ) : null}
            <AppButton
              title="Oyna"
              variant="primary"
              size="sm"
              leftIcon={<Play size={14} color={palette.onPrimary} fill={palette.onPrimary} />}
              onPress={() =>
                router.push({
                  pathname: '/auth',
                  params: { campaignId: String(activeCampaign.campaignId) },
                })
              }
              className="flex-1"
            />
          </HStack>
        </Card>
      )}

      {tab === 'summary' ? (
        <VStack space="sm">
          {[0, 2, 4].map((start) => {
            const left = metrics[start]!;
            const right = metrics[start + 1]!;
            return (
              <HStack key={start} space="sm">
                <Card variant="elevated" size="sm" className="flex-1 gap-1.5">
                  <Text size="xs" muted numberOfLines={1}>
                    {left.label}
                  </Text>
                  <Text
                    className="text-[22px] leading-7 font-semibold text-typography-950"
                    style={{ fontVariant: ['tabular-nums'] }}
                  >
                    {left.value}
                  </Text>
                </Card>
                <Card variant="elevated" size="sm" className="flex-1 gap-1.5">
                  <Text size="xs" muted numberOfLines={1}>
                    {right.label}
                  </Text>
                  <Text
                    className="text-[22px] leading-7 font-semibold text-typography-950"
                    style={{ fontVariant: ['tabular-nums'] }}
                  >
                    {right.value}
                  </Text>
                </Card>
              </HStack>
            );
          })}
        </VStack>
      ) : null}

      {tab === 'leaders' && entries.length > 0 ? (
        <HStack className="items-center justify-between pt-1">
          <Heading size="md" className="text-typography-950 font-semibold">
            Lider cədvəli
          </Heading>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Tam lider cədvəlinə bax"
            onPress={() =>
              router.push({
                pathname: '/leaderboard/[campaignId]',
                params: { campaignId: String(activeCampaign.campaignId) },
              })
            }
            hitSlop={8}
            className="active:opacity-70"
          >
            <Text size="xs" semibold style={{ color: palette.accent }}>
              Hamısına bax
            </Text>
          </Pressable>
        </HStack>
      ) : null}
    </VStack>
  );

  return (
    <SafeScreen edges={['top']} className="px-5">
      <FlatList
        data={tab === 'leaders' ? entries.slice(0, 10) : []}
        keyExtractor={(item) => `${item.rank}-${item.completedAtUtc}`}
        ListHeaderComponent={listHeader}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 32 }}
        ItemSeparatorComponent={() => <Box className="h-2.5" />}
        refreshControl={
          <RefreshControl
            refreshing={leaderboardQuery.isRefetching}
            onRefresh={handleRefresh}
            tintColor={palette.accent}
          />
        }
        renderItem={({ item }) => <LeaderboardRow entry={item} />}
      />
    </SafeScreen>
  );
}
