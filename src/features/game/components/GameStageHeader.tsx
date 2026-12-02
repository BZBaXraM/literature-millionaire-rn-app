import React from 'react';
import { Clock, X } from 'lucide-react-native';
import { useAppPalette } from '@shared/theme/useAppPalette';
import {
  Badge,
  BadgeText,
  HStack,
  Pressable,
  Progress,
  ProgressFilledTrack,
  Text,
  VStack,
} from '@shared/ui';

interface GameStageHeaderProps {
  quizTitle: string;
  questionNumber: number;
  totalQuestions: number;
  remainingSeconds: number;
  progress: number;
  isUrgent: boolean;
  onRequestQuit: () => void;
}

export function GameStageHeader({
  quizTitle,
  questionNumber,
  totalQuestions,
  remainingSeconds,
  progress,
  isUrgent,
  onRequestQuit,
}: GameStageHeaderProps) {
  const palette = useAppPalette();
  const clampedPercent = Math.max(0, Math.min(100, Math.round(progress * 100)));

  return (
    <VStack space="sm" className="pb-2">
      <HStack space="sm" className="items-center justify-between">
        <Pressable
          testID="quit-game-btn"
          accessibilityRole="button"
          accessibilityLabel="Yarışdan çıx"
          onPress={onRequestQuit}
          className="w-10 h-10 rounded-full bg-background-0 border border-outline-200 items-center justify-center"
        >
          <X size={18} color={palette.textSecondary} strokeWidth={2.3} />
        </Pressable>

        <VStack className="flex-1 items-center px-1">
          <Text size="xs" muted numberOfLines={1}>
            {quizTitle}
          </Text>
          <Text size="sm" bold className="text-typography-950">
            Sual {questionNumber} / {totalQuestions}
          </Text>
        </VStack>

        <Badge
          action={isUrgent ? 'error' : 'primary'}
          variant="outline"
          size="md"
          className="min-w-[82px] justify-center px-3 py-1.5"
        >
          <Clock size={13} color={isUrgent ? palette.error : palette.primary} strokeWidth={2.4} />
          <BadgeText
            style={{ fontVariant: ['tabular-nums'] }}
            className="text-sm font-extrabold"
          >
            {remainingSeconds} san.
          </BadgeText>
        </Badge>
      </HStack>

      <Progress value={clampedPercent} size="sm">
        <ProgressFilledTrack
          className={isUrgent ? 'bg-error-500' : 'bg-primary-500'}
        />
      </Progress>
    </VStack>
  );
}
