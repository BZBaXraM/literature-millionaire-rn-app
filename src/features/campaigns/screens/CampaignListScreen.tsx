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
import { useRouter } from 'expo-router';
import { useAuthStore } from '@application/stores/useAuthStore';
import { useGameStore } from '@application/stores/useGameStore';
import type { CampaignSummary } from '@domain/models/campaign';
import { CampaignLoadError, getCampaignErrorCopy } from '@domain/rules/errorClassifier';
import { useContainer } from '@infrastructure/di/container';
import { AppButton } from '@shared/components/AppButton';
import { AppCard } from '@shared/components/AppCard';
import { SafeScreen } from '@shared/components/SafeScreen';
import { colors, radii, spacing } from '@shared/theme/tokens';
import { CampaignCard } from '../components/CampaignCard';
import { useAvailableCampaigns } from '../hooks/useAvailableCampaigns';

export function CampaignListScreen() {
  const router = useRouter();
  const { authRepo, secureStorage } = useContainer();
  const identity = useAuthStore((s) => s.identity);
  const signOut = useAuthStore((s) => s.signOut);
  const clearStartError = useGameStore((s) => s.clearStartError);

  const { data, isLoading, isRefetching, error, refetch } = useAvailableCampaigns();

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

  const handleSignOut = () => {
    void signOut(secureStorage, authRepo);
  };

  const errorCopy =
    error instanceof CampaignLoadError
      ? getCampaignErrorCopy(error.kind)
      : error
        ? getCampaignErrorCopy('unexpected')
        : null;

  const listHeader = (
    <View style={styles.heroWrap}>
      <View style={styles.topBar}>
        <View style={styles.brandChip}>
          <Text style={styles.brandChipText}>KITABXANA 2.0</Text>
        </View>
        {identity ? (
          <View style={styles.signedInChip}>
            <Text style={styles.signedInCheck}>✓</Text>
            <Text style={styles.signedInName} numberOfLines={1}>
              {identity.fullName}
            </Text>
            <Pressable
              accessibilityRole="button"
              onPress={handleSignOut}
              style={styles.signOutBtn}
            >
              <Text style={styles.signOutText}>Çıxış</Text>
            </Pressable>
          </View>
        ) : (
          <Pressable
            accessibilityRole="button"
            onPress={() => router.push('/auth')}
            style={styles.loginPill}
          >
            <Text style={styles.loginPillText}>Daxil ol</Text>
          </Pressable>
        )}
      </View>

      <Text style={styles.heroTitle}>Bilik Bağı</Text>
      <Text style={styles.heroSubtitle}>
        {data && data.length > 0
          ? `Kateqoriyanı seçin — ${data.length} yarış sizi gözləyir`
          : 'Oxu · Tanı · Cavablandır'}
      </Text>
    </View>
  );

  if (isLoading) {
    return (
      <SafeScreen style={styles.container}>
        {listHeader}
        <AppCard style={styles.statusCard}>
          <ActivityIndicator size="large" color={colors.sun} />
          <Text style={styles.statusTitle}>Kateqoriyalar yüklənir…</Text>
        </AppCard>
      </SafeScreen>
    );
  }

  if (errorCopy) {
    return (
      <SafeScreen style={styles.container}>
        {listHeader}
        <AppCard style={styles.statusCard}>
          <Text style={styles.statusTitle}>{errorCopy.title}</Text>
          <Text style={styles.statusText}>{errorCopy.text}</Text>
          <AppButton
            title="Yenidən yoxla"
            variant="brand"
            onPress={() => void refetch()}
            style={styles.retryBtn}
          />
        </AppCard>
      </SafeScreen>
    );
  }

  const campaigns = data ?? [];

  return (
    <SafeScreen style={styles.container}>
      <FlatList
        data={campaigns}
        keyExtractor={(item) => String(item.campaignId)}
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
        renderItem={({ item, index }) => (
          <CampaignCard
            campaign={item}
            index={index}
            onPlay={handlePlay}
            onLeaderboard={handleLeaderboard}
          />
        )}
        ListEmptyComponent={
          <AppCard style={styles.statusCard}>
            <Text style={styles.statusTitle}>Hazırda aktiv bilik yarışı yoxdur</Text>
            <Text style={styles.statusText}>Yeni kateqoriyalar tezliklə əlavə olunacaq.</Text>
            <AppButton
              title="Yenilə"
              variant="secondary"
              onPress={() => void refetch()}
              style={styles.retryBtn}
            />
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
  heroWrap: {
    paddingTop: spacing.sm,
    paddingBottom: spacing.md,
    gap: 8,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  brandChip: {
    backgroundColor: 'rgba(109, 84, 240, 0.2)',
    borderColor: 'rgba(179, 163, 255, 0.4)',
    borderWidth: 1,
    borderRadius: radii.pill,
    paddingHorizontal: 12,
    paddingVertical: 5,
  },
  brandChipText: {
    color: colors.brandSoft,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1.2,
  },
  signedInChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surfaceSoft,
    borderColor: colors.borderSubtle,
    borderWidth: 1,
    borderRadius: radii.pill,
    paddingLeft: 8,
    paddingRight: 4,
    paddingVertical: 4,
    gap: 6,
    maxWidth: '65%',
  },
  signedInCheck: {
    color: colors.ok,
    fontWeight: '900',
    fontSize: 13,
  },
  signedInName: {
    color: colors.fg,
    fontSize: 13,
    fontWeight: '700',
    flexShrink: 1,
  },
  signOutBtn: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: radii.pill,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
  },
  signOutText: {
    color: colors.fg2,
    fontSize: 12,
    fontWeight: '700',
  },
  loginPill: {
    backgroundColor: colors.brand,
    borderRadius: radii.pill,
    paddingHorizontal: 14,
    paddingVertical: 7,
  },
  loginPillText: {
    color: colors.white,
    fontSize: 13,
    fontWeight: '800',
  },
  heroTitle: {
    color: colors.fg,
    fontSize: 32,
    fontWeight: '900',
    letterSpacing: -0.5,
    marginTop: 4,
  },
  heroSubtitle: {
    color: colors.fg2,
    fontSize: 15,
    fontWeight: '600',
  },
  separator: {
    height: 14,
  },
  statusCard: {
    alignItems: 'center',
    paddingVertical: spacing.xl,
    gap: 12,
  },
  statusTitle: {
    color: colors.fg,
    fontSize: 19,
    fontWeight: '800',
    textAlign: 'center',
  },
  statusText: {
    color: colors.fg2,
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
  },
  retryBtn: {
    marginTop: 8,
    minWidth: 180,
  },
});
