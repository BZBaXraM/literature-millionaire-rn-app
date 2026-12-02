import React from 'react';
import { Award, Calendar, CheckCircle2, HelpCircle, Play, Trophy } from 'lucide-react-native';
import type { CampaignSummary } from '@domain/models/campaign';
import { formatDateRange } from '@domain/rules/formatting';
import { AppButton } from '@shared/components/AppButton';
import { AppImage } from '@shared/components/AppImage';
import {
  bookCategories,
  getCategoryIcon,
  getCategoryTheme,
} from '@shared/theme/categoryThemes';
import { useAppPalette } from '@shared/theme/useAppPalette';
import { Badge, BadgeText, Box, Card, Center, Divider, Heading, HStack, Text, VStack } from '@shared/ui';

interface CampaignCardProps {
  campaign: CampaignSummary;
  index: number;
  onPlay: (campaign: CampaignSummary) => void;
  onLeaderboard: (campaign: CampaignSummary) => void;
}

export function CampaignCard({ campaign, index, onPlay, onLeaderboard }: CampaignCardProps) {
  const palette = useAppPalette();
  const theme = getCategoryTheme(campaign.quizMode.slug, index);
  const IconComponent = getCategoryIcon(campaign.quizMode.iconKey);
  const iconBg = palette.mode === 'dark' ? theme.softDark : theme.softLight;
  const showBook = bookCategories.has(campaign.quizMode.slug) && campaign.book !== null;

  return (
    <Card
      testID={`campaign-card-${campaign.campaignId}`}
      variant="elevated"
      size="lg"
      className="gap-4"
    >
      <HStack space="md" className="items-start">
        <Center
          className="w-12 h-12 rounded-2xl"
          style={{ backgroundColor: iconBg }}
        >
          <IconComponent size={22} color={theme.accent} strokeWidth={2.2} />
        </Center>

        <VStack className="flex-1 gap-1">
          <HStack space="sm" className="items-center flex-wrap">
            <Heading size="md" className="flex-shrink text-typography-950" numberOfLines={2}>
              {campaign.quizMode.title}
            </Heading>
            {campaign.quizMode.isPreview ? (
              <Badge action="warning" variant="outline" size="sm">
                <BadgeText>Sınaq</BadgeText>
              </Badge>
            ) : null}
          </HStack>

          <HStack space="xs" className="items-center">
            <Calendar size={12} color={palette.textMuted} />
            <Text size="xs" muted>
              {formatDateRange(campaign.startDate, campaign.endDate)}
            </Text>
          </HStack>
        </VStack>
      </HStack>

      {campaign.quizMode.description ? (
        <Text size="sm" className="text-typography-600 leading-5">
          {campaign.quizMode.description}
        </Text>
      ) : null}

      {showBook && campaign.book ? (
        <Box className="flex-row items-center gap-3.5 p-3 rounded-2xl bg-background-50 border border-outline-200">
          <AppImage
            relativeUrl={campaign.book.coverImageUrl}
            alt={campaign.book.title}
            contentFit="cover"
            style={{ width: 52, height: 74, borderRadius: 10 }}
            fallbackStyle={{ width: 52, height: 74 }}
            fallbackLabel={campaign.book.title}
          />
          <VStack className="flex-1 gap-0.5">
            <Text size="2xs" bold className="uppercase tracking-widest text-primary-600">
              Ayın kitabı
            </Text>
            <Text size="md" bold className="text-typography-900" numberOfLines={2}>
              {campaign.book.title}
            </Text>
            <Text size="xs" muted numberOfLines={1}>
              {campaign.book.author}
            </Text>
          </VStack>
        </Box>
      ) : null}

      <VStack space="sm">
        <HStack space="sm" className="flex-wrap">
          <Badge action="muted" variant="outline" size="md">
            <HelpCircle size={12} color={palette.textSecondary} />
            <BadgeText>{campaign.questionCount} sual</BadgeText>
          </Badge>

          <Badge action="muted" variant="outline" size="md">
            <CheckCircle2 size={12} color={palette.textSecondary} />
            <BadgeText>Keçid: {campaign.passingScore}</BadgeText>
          </Badge>
        </HStack>

        {campaign.rewardTitle ? (
          <HStack
            space="sm"
            className="items-center px-3 py-2 rounded-xl bg-secondary-50 border border-secondary-100"
          >
            <Award size={15} color={palette.secondary} strokeWidth={2.2} />
            <Text size="xs" semibold className="flex-1 text-secondary-600" numberOfLines={1}>
              {campaign.rewardTitle}
            </Text>
          </HStack>
        ) : null}
      </VStack>

      <Divider />

      <HStack space="sm" className="items-center">
        <AppButton
          testID={`campaign-play-${campaign.campaignId}`}
          title="Oyna"
          variant="primary"
          size="md"
          leftIcon={<Play size={15} color={palette.white} fill={palette.white} />}
          onPress={() => onPlay(campaign)}
          className="flex-[1.3]"
        />
        <AppButton
          testID={`campaign-leaderboard-${campaign.campaignId}`}
          title="Lider cədvəli"
          variant="secondary"
          size="md"
          leftIcon={<Trophy size={15} color={palette.text} />}
          onPress={() => onLeaderboard(campaign)}
          className="flex-1"
        />
      </HStack>
    </Card>
  );
}
