import React from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useGameStore } from '@application/stores/useGameStore';
import { AppButton } from '@shared/components/AppButton';
import { AppCard } from '@shared/components/AppCard';
import { SafeScreen } from '@shared/components/SafeScreen';
import { colors, radii, spacing } from '@shared/theme/tokens';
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
  const params = useLocalSearchParams<{ campaignId?: string }>();
  const campaignId = parseCampaignId(params.campaignId);
  const resetGame = useGameStore((s) => s.reset);

  const { data, isLoading, isRefetching, isError, refetch } = useLeaderboardQuery(
    campaignId,
    'all',
  );

  const headerBar = (
    <View style={styles.topRow}>
      <Pressable
        accessibilityRole="button"
        onPress={() => router.back()}
        style={styles.backBtn}
      >
        <Text style={styles.backText}>← Geri</Text>
      </Pressable>
      <Text style={styles.topTitle}>Lider cədvəli</Text>
    </View>
  );

  if (campaignId === null) {
    return (
      <SafeScreen style={styles.container}>
        {headerBar}
        <AppCard style={styles.statusCard}>
          <Text style={styles.statusTitle}>Kampaniya ünvanı düzgün deyil</Text>
          <AppButton title="Ana səhifə" variant="secondary" onPress={() => router.replace('/')} />
        </AppCard>
      </SafeScreen>
    );
  }

  if (isLoading) {
    return (
      <SafeScreen style={styles.container}>
        {headerBar}
        <AppCard style={styles.statusCard}>
          <ActivityIndicator size="large" color={colors.sun} />
          <Text style={styles.statusTitle}>Lider cədvəli yüklənir…</Text>
        </AppCard>
      </SafeScreen>
    );
  }

  if (isError || !data) {
    return (
      <SafeScreen style={styles.container}>
        {headerBar}
        <AppCard style={styles.statusCard}>
          <Text style={styles.statusTitle}>Lider cədvəlini yükləmək mümkün olmadı</Text>
          <AppButton title="Yenidən yoxla" variant="brand" onPress={() => void refetch()} />
        </AppCard>
      </SafeScreen>
    );
  }

  const listHeader = (
    <View style={styles.listHeader}>
      {headerBar}
      <AppCard style={styles.podiumCard}>
        <View style={styles.modeChip}>
          <Text style={styles.modeChipText}>{data.quizMode.title}</Text>
        </View>
        <Text style={styles.countText}>{data.entries.length} iştirakçı</Text>
        <Podium entries={data.entries} />
      </AppCard>

      <View style={styles.actionsRow}>
        <AppButton
          title="Növbəti iştirakçı"
          variant="primary"
          onPress={() => {
            resetGame();
            router.push({
              pathname: '/auth',
              params: { campaignId: String(campaignId) },
            });
          }}
          style={styles.actionBtn}
        />
        <AppButton
          title="Ana səhifə"
          variant="secondary"
          onPress={() => router.replace('/')}
          style={styles.actionBtn}
        />
      </View>
    </View>
  );

  return (
    <SafeScreen style={styles.container}>
      <FlatList
        data={data.entries}
        keyExtractor={(item) => `${item.rank}-${item.completedAtUtc}`}
        ListHeaderComponent={listHeader}
        contentContainerStyle={styles.listContent}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        refreshControl={
          <RefreshControl
            refreshing={isRefetching}
            onRefresh={() => void refetch()}
            tintColor={colors.sun}
          />
        }
        renderItem={({ item }) => <LeaderboardRow entry={item} />}
        ListEmptyComponent={
          <AppCard style={styles.statusCard}>
            <Text style={styles.statusTitle}>Hələ tamamlanmış nəticə yoxdur</Text>
          </AppCard>
        }
      />
    </SafeScreen>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: spacing.md,
  },
  listContent: {
    paddingBottom: spacing.xl,
  },
  listHeader: {
    gap: spacing.md,
    paddingTop: spacing.xs,
    paddingBottom: spacing.md,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  backBtn: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: radii.pill,
    backgroundColor: colors.surfaceSoft,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
  },
  backText: {
    color: colors.fg,
    fontSize: 14,
    fontWeight: '700',
  },
  topTitle: {
    color: colors.fg,
    fontSize: 20,
    fontWeight: '900',
  },
  podiumCard: {
    alignItems: 'center',
    gap: 8,
    paddingBottom: 0,
    overflow: 'hidden',
  },
  modeChip: {
    backgroundColor: 'rgba(109, 84, 240, 0.22)',
    borderColor: 'rgba(179, 163, 255, 0.4)',
    borderWidth: 1,
    borderRadius: radii.pill,
    paddingHorizontal: 14,
    paddingVertical: 5,
  },
  modeChipText: {
    color: colors.brandSoft,
    fontSize: 12,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  countText: {
    color: colors.fg3,
    fontSize: 13,
    fontWeight: '700',
  },
  actionsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  actionBtn: {
    flex: 1,
  },
  separator: {
    height: 8,
  },
  statusCard: {
    alignItems: 'center',
    paddingVertical: spacing.xl,
    gap: 14,
    marginTop: spacing.md,
  },
  statusTitle: {
    color: colors.fg,
    fontSize: 18,
    fontWeight: '800',
    textAlign: 'center',
  },
});
