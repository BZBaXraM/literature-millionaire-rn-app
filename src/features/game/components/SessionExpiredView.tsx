import React from 'react';
import { Home, RotateCcw, TimerOff } from 'lucide-react-native';
import { AppButton } from '@shared/components/AppButton';
import { useAppPalette } from '@shared/theme/useAppPalette';
import { Card, Center, Heading, Text, VStack } from '@shared/ui';

interface SessionExpiredViewProps {
  message: string;
  onGoHome: () => void;
  onRetryCategory?: () => void;
}

export function SessionExpiredView({
  message,
  onGoHome,
  onRetryCategory,
}: SessionExpiredViewProps) {
  const palette = useAppPalette();

  return (
    <Center className="flex-1 px-5" testID="session-expired-view">
      <Card variant="elevated" size="lg" className="w-full items-center py-9 gap-4">
        <Center className="w-14 h-14 rounded-full bg-error-50 border border-error-200">
          <TimerOff size={24} color={palette.error} strokeWidth={2} />
        </Center>
        <VStack space="xs" className="items-center">
          <Heading size="lg" className="text-center">
            Sessiya bitdi
          </Heading>
          <Text size="sm" muted className="text-center leading-5">
            {message}
          </Text>
        </VStack>
        <VStack space="sm" className="w-full mt-2">
          {onRetryCategory ? (
            <AppButton
              title="Yenidən başla"
              variant="primary"
              leftIcon={<RotateCcw size={15} color={palette.onPrimary} />}
              onPress={onRetryCategory}
            />
          ) : null}
          <AppButton
            title="Ana səhifə"
            variant="secondary"
            leftIcon={<Home size={15} color={palette.text} />}
            onPress={onGoHome}
          />
        </VStack>
      </Card>
    </Center>
  );
}
