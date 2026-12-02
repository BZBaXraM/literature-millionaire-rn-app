import React, { useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  ExternalLink,
  QrCode,
  RefreshCw,
} from 'lucide-react-native';
import {
  createQrLoginPollingController,
  type QrLoginFlowState,
  type QrLoginPollingController,
} from '@application/useCases/qrLoginPollingUseCase';
import { useContainer } from '@infrastructure/di/container';
import { AppButton } from '@shared/components/AppButton';
import { useAppPalette } from '@shared/theme/useAppPalette';
import {
  Alert,
  AlertText,
  Badge,
  BadgeText,
  Box,
  Center,
  Heading,
  HStack,
  Spinner,
  Text,
  VStack,
} from '@shared/ui';

interface QrLoginSectionProps {
  onConfirmed: (identity: {
    fullName: string;
    phoneNumber: string;
    signInTicket: string;
  }) => void;
}

export function QrLoginSection({ onConfirmed }: QrLoginSectionProps) {
  const palette = useAppPalette();
  const { authRepo, browserAuth } = useContainer();
  const [flowState, setFlowState] = useState<QrLoginFlowState>({ kind: 'idle' });
  const [browserError, setBrowserError] = useState<string | null>(null);
  const onConfirmedRef = useRef(onConfirmed);
  onConfirmedRef.current = onConfirmed;

  const controllerRef = useRef<QrLoginPollingController | null>(null);

  useEffect(() => {
    const controller = createQrLoginPollingController({
      authRepo,
      onStateChange: setFlowState,
      onConfirmed: (identity) => onConfirmedRef.current(identity),
    });
    controllerRef.current = controller;
    void controller.start();

    const sub = AppState.addEventListener('change', (nextState) => {
      if (nextState === 'active') {
        void controller.pollOnce();
      }
    });

    return () => {
      sub.remove();
      controller.stop();
      controllerRef.current = null;
    };
  }, [authRepo]);

  const handleOpenAppConfirm = async (url: string) => {
    setBrowserError(null);
    try {
      await browserAuth.openConfirmUrl(url);
      void controllerRef.current?.pollOnce();
    } catch {
      setBrowserError('QRLog səhifəsini açmaq mümkün olmadı. Yenidən cəhd edin.');
    }
  };

  const handleRetry = () => {
    setBrowserError(null);
    void controllerRef.current?.start();
  };

  return (
    <VStack space="md" testID="qr-login-section">
      <VStack space="xs" className="items-center">
        <Center className="w-11 h-11 rounded-2xl bg-primary-50 border border-primary-200 mb-1">
          <QrCode size={22} color={palette.primary} strokeWidth={2.2} />
        </Center>
        <Heading size="md" className="text-center">
          QRLog ilə daxil olun
        </Heading>
        <Text size="sm" muted className="text-center">
          Telefonunuzda QRLog tətbiqi ilə təsdiq edin — adınız və telefon nömrəniz avtomatik gələcək.
        </Text>
      </VStack>

      {flowState.kind === 'idle' || flowState.kind === 'starting' ? (
        <Center className="py-7 gap-3">
          <Spinner size="large" />
          <Text size="sm" muted>
            Giriş kodu hazırlanır…
          </Text>
        </Center>
      ) : null}

      {flowState.kind === 'waiting' ? (
        <VStack space="md" className="mt-1">
          <Box className="rounded-2xl bg-background-50 border border-outline-200 p-5 items-center gap-2">
            <Text size="2xs" bold className="uppercase tracking-widest text-typography-400">
              Giriş kodu
            </Text>
            <Text
              size="2xl"
              bold
              selectable
              className="text-primary-600 tracking-[4px]"
              style={{ fontVariant: ['tabular-nums'] }}
            >
              {flowState.code}
            </Text>
            <Badge action="primary" variant="outline" size="sm" className="self-center mt-1">
              <Clock size={12} color={palette.primary} />
              <BadgeText>Kodun vaxtı: {flowState.secondsLeft} saniyə</BadgeText>
            </Badge>
          </Box>

          {flowState.appConfirmUrl ? (
            <AppButton
              testID="qr-app-confirm-btn"
              title="QRLog tətbiqi ilə təsdiqlə"
              variant="primary"
              leftIcon={<ExternalLink size={16} color={palette.white} />}
              onPress={() => void handleOpenAppConfirm(flowState.appConfirmUrl!)}
            />
          ) : (
            <Text size="xs" muted className="text-center leading-5">
              Bu kodu QRLog tətbiqində təsdiqləyin. Təsdiqlənən kimi ekran avtomatik davam edəcək.
            </Text>
          )}

          {browserError ? (
            <Alert action="error">
              <AlertCircle size={16} color={palette.error} />
              <AlertText>{browserError}</AlertText>
            </Alert>
          ) : null}

          <AppButton
            title="Yeni kod al"
            variant="secondary"
            size="sm"
            leftIcon={<RefreshCw size={14} color={palette.text} />}
            onPress={handleRetry}
          />
        </VStack>
      ) : null}

      {flowState.kind === 'confirmed' ? (
        <Center className="py-6 gap-2">
          <Center className="w-12 h-12 rounded-full bg-success-50 border border-success-200">
            <CheckCircle2 size={24} color={palette.success} />
          </Center>
          <Heading size="md">Təsdiqləndi</Heading>
          <Text size="sm" muted>
            {flowState.fullName}
          </Text>
        </Center>
      ) : null}

      {flowState.kind === 'expired' || flowState.kind === 'error' ? (
        <Center className="py-5 gap-3">
          <HStack space="xs" className="items-center">
            <AlertCircle size={18} color={palette.error} />
            <Text size="md" bold className="text-error-600 text-center">
              {flowState.kind === 'expired' ? 'Kodun vaxtı bitdi' : 'Serverlə əlaqə alınmadı'}
            </Text>
          </HStack>
          <AppButton
            testID="qr-retry-btn"
            title="Yeni kod yarat"
            variant="primary"
            leftIcon={<RefreshCw size={15} color={palette.white} />}
            onPress={handleRetry}
            className="min-w-[190px]"
          />
        </Center>
      ) : null}
    </VStack>
  );
}
