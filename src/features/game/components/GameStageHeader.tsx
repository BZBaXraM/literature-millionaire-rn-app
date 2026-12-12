import React from 'react';
import { Clock, Radio, X } from 'lucide-react-native';
import type { TimerHubConnectionState } from '@domain/ports/gameTimerHub';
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
  connectionState?: TimerHubConnectionState;
  onRequestQuit: () => void;
}

export function GameStageHeader({
  quizTitle,
  questionNumber,
  totalQuestions,
  remainingSeconds,
  progress,
  isUrgent,
  connectionState,
  onRequestQuit,
}: GameStageHeaderProps) {
  const palette = useAppPalette();
  const clampedPercent = Math.max(0, Math.min(100, Math.round(progress * 100)));

  return (
    <VStack space="sm" className="pb-3 pt-1">
      <HStack space="sm" className="items-center justify-between">
        <Pressable
          testID="quit-game-btn"
          accessibilityRole="button"
          accessibilityLabel="Yarışdan çıx"
          onPress={onRequestQuit}
          className="w-10 h-10 rounded-full bg-background-0 border border-outline-100 items-center justify-center active:opacity-75"
        >
          <X size={18} color={palette.text} strokeWidth={2} />
        </Pressable>

        <VStack className="flex-1 items-center px-2">
          <HStack space="xs" className="items-center">
            <Text size="xs" muted numberOfLines={1}>
              {quizTitle}
            </Text>
            {connectionState === 'live' ? (
              <Radio size={11} color={palette.secondary} strokeWidth={2.2} />
            ) : null}
          </HStack>
          <Text
            size="sm"
            semibold
            className="text-typography-950"
            style={{ fontVariant: ['tabular-nums'] }}
          >
            Sual {questionNumber} / {totalQuestions}
          </Text>
        </VStack>

        <Badge
          action={isUrgent ? 'error' : 'muted'}
          variant="outline"
          size="md"
          accessibilityRole="timer"
          accessibilityLabel={`Qalan vaxt: ${remainingSeconds} saniyə`}
          className="min-w-[80px] justify-center px-3 py-2"
        >
          <Clock
            size={13}
            color={isUrgent ? palette.error : palette.accent}
            strokeWidth={2.2}
          />
          <BadgeText
            style={{ fontVariant: ['tabular-nums'] }}
            className="text-xs font-semibold"
          >
            {remainingSeconds} san.
          </BadgeText>
        </Badge>
      </HStack>

      <Progress value={clampedPercent} size="sm">
        <ProgressFilledTrack
          className={isUrgent ? 'bg-error-500' : 'bg-secondary-500'}
        />
      </Progress>
    </VStack>
  );
}
