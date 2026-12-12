import React from 'react';
import { Award, Coins, Play, Trophy } from 'lucide-react-native';
import type { CampaignSummary } from '@domain/models/campaign';
import { formatDateRange } from '@domain/rules/formatting';
import { AppImage } from '@shared/components/AppImage';
import {
  bookCategories,
  getCategoryIcon,
  getCategoryTheme,
} from '@shared/theme/categoryThemes';
import { useAppPalette } from '@shared/theme/useAppPalette';
import { Badge, BadgeText, Box, Center, HStack, Pressable, Text, VStack } from '@shared/ui';

interface CampaignCardProps {
  campaign: CampaignSummary;
  index: number;
  onPlay: (campaign: CampaignSummary) => void;
  onLeaderboard: (campaign: CampaignSummary) => void;
}

/**
 * Clean editorial quiz card: soft tinted icon well, scannable metadata,
 * optional featured book strip, and direct Play / Leaderboard actions.
 */
export function CampaignCard({ campaign, index, onPlay, onLeaderboard }: CampaignCardProps) {
  const palette = useAppPalette();
  const theme = getCategoryTheme(campaign.quizMode.slug, index);
  const IconComponent = getCategoryIcon(campaign.quizMode.iconKey);
  const iconBg = palette.mode === 'dark' ? theme.softDark : theme.softLight;
  const showBook = bookCategories.has(campaign.quizMode.slug) && campaign.book !== null;

  return (
    <VStack
      testID={`campaign-card-${campaign.campaignId}`}
      space="sm"
      className="p-4 rounded-[20px] bg-background-0 border border-outline-100"
    >
      <HStack space="md" className="items-center">
        <Center
          className="w-11 h-11 rounded-[14px]"
          style={{ backgroundColor: iconBg }}
        >
          <IconComponent size={20} color={theme.accent} strokeWidth={1.9} />
        </Center>

        <VStack className="flex-1 gap-0.5">
          <HStack space="xs" className="items-center flex-wrap">
            <Text
              size="md"
              semibold
              className="text-typography-950 flex-shrink"
              numberOfLines={1}
            >
              {campaign.quizMode.title}
            </Text>
            {campaign.quizMode.isPreview ? (
              <Badge action="warning" variant="outline" size="sm">
                <BadgeText>Sınaq</BadgeText>
              </Badge>
            ) : null}
          </HStack>

          <Text size="xs" muted numberOfLines={1}>
            {campaign.questionCount} sual · Keçid {campaign.passingScore} ·{' '}
            {formatDateRange(campaign.startDate, campaign.endDate)}
          </Text>
          {(campaign.maxRewardCoins ?? 0) > 0 ? (
            <HStack space="xs" className="items-center mt-0.5">
              <Coins size={12} color={palette.accent} strokeWidth={2.1} />
              <Text size="2xs" semibold style={{ color: palette.accent }}>
                +{campaign.maxRewardCoins} koin-ə qədər
              </Text>
            </HStack>
          ) : null}
        </VStack>

        <HStack space="xs" className="items-center">
          <Pressable
            testID={`campaign-leaderboard-${campaign.campaignId}`}
            accessibilityRole="button"
            accessibilityLabel={`${campaign.quizMode.title} lider cədvəli`}
            onPress={() => onLeaderboard(campaign)}
            android_ripple={{ color: palette.border }}
            className="w-10 h-10 rounded-full bg-background-100 items-center justify-center active:opacity-75"
          >
            <Trophy size={16} color={palette.textSecondary} strokeWidth={1.9} />
          </Pressable>

          <Pressable
            testID={`campaign-play-${campaign.campaignId}`}
            accessibilityRole="button"
            accessibilityLabel={`${campaign.quizMode.title} oyna`}
            onPress={() => onPlay(campaign)}
            android_ripple={{ color: palette.primaryBorder }}
            className="h-10 px-4 rounded-full bg-primary-600 flex-row items-center justify-center gap-1.5 active:opacity-80"
          >
            <Play size={12} color={palette.onPrimary} fill={palette.onPrimary} />
            <Text size="xs" semibold className="text-typography-0">
              Oyna
            </Text>
          </Pressable>
        </HStack>
      </HStack>

      {showBook && campaign.book ? (
        <HStack
          space="sm"
          className="items-center rounded-[14px] bg-background-100 px-3 py-2.5"
        >
          <AppImage
            relativeUrl={campaign.book.coverImageUrl}
            alt={campaign.book.title}
            contentFit="cover"
            style={{ width: 36, height: 50, borderRadius: 6 }}
            fallbackStyle={{ width: 36, height: 50 }}
            fallbackLabel={campaign.book.title}
          />
          <VStack className="flex-1 gap-0.5">
            <Text size="2xs" semibold style={{ color: palette.accent }}>
              Ayın kitabı
            </Text>
            <Text size="sm" semibold className="text-typography-950" numberOfLines={1}>
              {campaign.book.title}
            </Text>
            <Text size="xs" muted numberOfLines={1}>
              {campaign.book.author}
            </Text>
          </VStack>
        </HStack>
      ) : null}

      {campaign.rewardTitle ? (
        <HStack space="xs" className="items-center pt-0.5">
          <Award size={13} color={palette.accent} strokeWidth={2} />
          <Text size="xs" className="text-typography-600 flex-1" numberOfLines={1}>
            {campaign.rewardTitle}
          </Text>
        </HStack>
      ) : campaign.quizMode.description ? (
        <Box className="pt-0.5">
          <Text size="xs" muted numberOfLines={2}>
            {campaign.quizMode.description}
          </Text>
        </Box>
      ) : null}
    </VStack>
  );
}
