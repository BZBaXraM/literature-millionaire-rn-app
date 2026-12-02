import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { CampaignSummary } from '@domain/models/campaign';
import { formatDateRange } from '@domain/rules/formatting';
import { AppButton } from '@shared/components/AppButton';
import { AppCard } from '@shared/components/AppCard';
import { AppImage } from '@shared/components/AppImage';
import { bookCategories, getCategoryAccent, getCategoryGlyph } from '@shared/theme/categoryThemes';
import { colors, radii, spacing } from '@shared/theme/tokens';

interface CampaignCardProps {
  campaign: CampaignSummary;
  index: number;
  onPlay: (campaign: CampaignSummary) => void;
  onLeaderboard: (campaign: CampaignSummary) => void;
}

export function CampaignCard({ campaign, index, onPlay, onLeaderboard }: CampaignCardProps) {
  const accent = getCategoryAccent(campaign.quizMode.slug, index);
  const glyph = getCategoryGlyph(campaign.quizMode.iconKey);
  const showBook = bookCategories.has(campaign.quizMode.slug) && campaign.book !== null;

  return (
    <AppCard
      testID={`campaign-card-${campaign.campaignId}`}
      style={[styles.card, { borderColor: `${accent}88` }]}
    >
      <View style={[styles.headerBand, { backgroundColor: `${accent}33` }]}>
        <View style={styles.headerLeft}>
          <View style={[styles.glyphBox, { backgroundColor: accent }]}>
            <Text style={styles.glyph}>{glyph}</Text>
          </View>
          <View style={styles.titleWrap}>
            <View style={styles.titleRow}>
              <Text style={styles.title} numberOfLines={2}>
                {campaign.quizMode.title}
              </Text>
              {campaign.quizMode.isPreview ? (
                <View style={styles.previewBadge}>
                  <Text style={styles.previewText}>Sınaq</Text>
                </View>
              ) : null}
            </View>
            <Text style={styles.dateRange}>
              {formatDateRange(campaign.startDate, campaign.endDate)}
            </Text>
          </View>
        </View>
      </View>

      {campaign.quizMode.description ? (
        <Text style={styles.description}>{campaign.quizMode.description}</Text>
      ) : null}

      {showBook && campaign.book ? (
        <View style={styles.bookBox}>
          <AppImage
            relativeUrl={campaign.book.coverImageUrl}
            alt={campaign.book.title}
            contentFit="cover"
            style={styles.bookCover}
            fallbackStyle={styles.bookCover}
            fallbackLabel={campaign.book.title}
          />
          <View style={styles.bookMeta}>
            <Text style={styles.bookLabel}>Ayın kitabı</Text>
            <Text style={styles.bookTitle} numberOfLines={2}>
              {campaign.book.title}
            </Text>
            <Text style={styles.bookAuthor} numberOfLines={1}>
              {campaign.book.author}
            </Text>
          </View>
        </View>
      ) : null}

      <View style={styles.pillsRow}>
        <View style={styles.pill}>
          <Text style={styles.pillText}>{campaign.questionCount} sual</Text>
        </View>
        <View style={styles.pill}>
          <Text style={styles.pillText}>Keçid: {campaign.passingScore}</Text>
        </View>
        {campaign.rewardTitle ? (
          <View style={[styles.pill, styles.rewardPill]}>
            <Text style={styles.rewardText} numberOfLines={1}>
              ★ {campaign.rewardTitle}
            </Text>
          </View>
        ) : null}
      </View>

      <View style={styles.actions}>
        <AppButton
          testID={`campaign-play-${campaign.campaignId}`}
          title="Oyna"
          variant="primary"
          onPress={() => onPlay(campaign)}
          style={styles.playButton}
        />
        <AppButton
          testID={`campaign-leaderboard-${campaign.campaignId}`}
          title="Lider cədvəli"
          variant="secondary"
          onPress={() => onLeaderboard(campaign)}
          style={styles.leaderboardButton}
        />
      </View>
    </AppCard>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: 0,
    overflow: 'hidden',
    gap: spacing.sm,
  },
  headerBand: {
    padding: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderSubtle,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  glyphBox: {
    width: 46,
    height: 46,
    borderRadius: radii.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  glyph: {
    fontSize: 22,
  },
  titleWrap: {
    flex: 1,
    gap: 3,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
  },
  title: {
    color: colors.fg,
    fontSize: 19,
    fontWeight: '800',
    flexShrink: 1,
  },
  previewBadge: {
    backgroundColor: 'rgba(255, 201, 61, 0.2)',
    borderColor: colors.sun,
    borderWidth: 1,
    borderRadius: radii.pill,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  previewText: {
    color: colors.sun,
    fontSize: 11,
    fontWeight: '800',
    textTransform: 'uppercase',
  },
  dateRange: {
    color: colors.fg2,
    fontSize: 13,
    fontWeight: '600',
  },
  description: {
    color: colors.fg2,
    fontSize: 14,
    lineHeight: 20,
    paddingHorizontal: spacing.md,
  },
  bookBox: {
    flexDirection: 'row',
    gap: 12,
    marginHorizontal: spacing.md,
    padding: 10,
    borderRadius: radii.md,
    backgroundColor: colors.surfaceSoft,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    alignItems: 'center',
  },
  bookCover: {
    width: 56,
    height: 78,
    borderRadius: radii.sm,
  },
  bookMeta: {
    flex: 1,
    gap: 3,
  },
  bookLabel: {
    color: colors.sun,
    fontSize: 11,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  bookTitle: {
    color: colors.fg,
    fontSize: 15,
    fontWeight: '800',
  },
  bookAuthor: {
    color: colors.fg3,
    fontSize: 13,
    fontWeight: '600',
  },
  pillsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    paddingHorizontal: spacing.md,
  },
  pill: {
    backgroundColor: colors.surfaceSoft,
    borderColor: colors.borderSubtle,
    borderWidth: 1,
    borderRadius: radii.pill,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  pillText: {
    color: colors.fg2,
    fontSize: 12,
    fontWeight: '700',
  },
  rewardPill: {
    backgroundColor: 'rgba(255, 201, 61, 0.14)',
    borderColor: 'rgba(255, 201, 61, 0.45)',
    maxWidth: '100%',
  },
  rewardText: {
    color: colors.sun,
    fontSize: 12,
    fontWeight: '800',
  },
  actions: {
    flexDirection: 'row',
    gap: 10,
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.md,
    paddingTop: 4,
  },
  playButton: {
    flex: 1.2,
  },
  leaderboardButton: {
    flex: 1,
  },
});
