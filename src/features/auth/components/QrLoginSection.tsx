import React, { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, AppState, StyleSheet, Text, View } from 'react-native';
import {
  createQrLoginPollingController,
  type QrLoginFlowState,
  type QrLoginPollingController,
} from '@application/useCases/qrLoginPollingUseCase';
import { useContainer } from '@infrastructure/di/container';
import { AppButton } from '@shared/components/AppButton';
import { colors, radii, spacing } from '@shared/theme/tokens';

interface QrLoginSectionProps {
  onConfirmed: (identity: {
    fullName: string;
    phoneNumber: string;
    signInTicket: string;
  }) => void;
}

export function QrLoginSection({ onConfirmed }: QrLoginSectionProps) {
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
    <View style={styles.wrap} testID="qr-login-section">
      <Text style={styles.heading}>QRLog ilə daxil olun</Text>
      <Text style={styles.description}>
        Telefonunuzda QRLog tətbiqi ilə təsdiq edin — adınız və telefon nömrəniz avtomatik gələcək.
      </Text>

      {flowState.kind === 'idle' || flowState.kind === 'starting' ? (
        <View style={styles.centerBox}>
          <ActivityIndicator size="large" color={colors.brandSoft} />
          <Text style={styles.muted}>Giriş kodu hazırlanır…</Text>
        </View>
      ) : null}

      {flowState.kind === 'waiting' ? (
        <View style={styles.waitingBox}>
          <View style={styles.codeBox}>
            <Text style={styles.codeLabel}>Giriş kodu</Text>
            <Text style={styles.codeValue} selectable>
              {flowState.code}
            </Text>
            <Text style={styles.countdown}>Kodun vaxtı: {flowState.secondsLeft} saniyə</Text>
          </View>

          {flowState.appConfirmUrl ? (
            <AppButton
              testID="qr-app-confirm-btn"
              title="QRLog tətbiqi ilə təsdiqlə"
              variant="brand"
              onPress={() => void handleOpenAppConfirm(flowState.appConfirmUrl!)}
            />
          ) : (
            <Text style={styles.hint}>
              Bu kodu QRLog tətbiqində təsdiqləyin. Təsdiqlənən kimi ekran avtomatik davam edəcək.
            </Text>
          )}

          {browserError ? <Text style={styles.errorText}>{browserError}</Text> : null}

          <AppButton title="Yeni kod al" variant="ghost" onPress={handleRetry} />
        </View>
      ) : null}

      {flowState.kind === 'confirmed' ? (
        <View style={styles.centerBox}>
          <Text style={styles.okIcon}>✓</Text>
          <Text style={styles.okTitle}>Təsdiqləndi</Text>
          <Text style={styles.muted}>{flowState.fullName}</Text>
        </View>
      ) : null}

      {flowState.kind === 'expired' || flowState.kind === 'error' ? (
        <View style={styles.centerBox}>
          <Text style={styles.errorTitle}>
            {flowState.kind === 'expired' ? 'Kodun vaxtı bitdi' : 'Serverlə əlaqə alınmadı'}
          </Text>
          <AppButton
            testID="qr-retry-btn"
            title="Yeni kod yarat"
            variant="brand"
            onPress={handleRetry}
            style={styles.retryBtn}
          />
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: spacing.sm,
  },
  heading: {
    color: colors.fg,
    fontSize: 20,
    fontWeight: '800',
    textAlign: 'center',
  },
  description: {
    color: colors.fg2,
    fontSize: 14,
    lineHeight: 20,
    textAlign: 'center',
  },
  centerBox: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.lg,
    gap: 10,
  },
  waitingBox: {
    gap: 12,
    marginTop: 6,
  },
  codeBox: {
    backgroundColor: colors.ink900,
    borderColor: colors.borderStrong,
    borderWidth: 1,
    borderRadius: radii.md,
    padding: spacing.md,
    alignItems: 'center',
    gap: 6,
  },
  codeLabel: {
    color: colors.fg3,
    fontSize: 11,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 1.2,
  },
  codeValue: {
    color: colors.sun,
    fontSize: 22,
    fontWeight: '900',
    letterSpacing: 2,
  },
  countdown: {
    color: colors.fg2,
    fontSize: 13,
    fontWeight: '700',
  },
  hint: {
    color: colors.fg3,
    fontSize: 13,
    lineHeight: 19,
    textAlign: 'center',
  },
  muted: {
    color: colors.fg2,
    fontSize: 14,
    fontWeight: '600',
  },
  okIcon: {
    color: colors.ok,
    fontSize: 36,
    fontWeight: '900',
  },
  okTitle: {
    color: colors.fg,
    fontSize: 18,
    fontWeight: '800',
  },
  errorTitle: {
    color: colors.bad,
    fontSize: 16,
    fontWeight: '800',
    textAlign: 'center',
  },
  errorText: {
    color: colors.bad,
    fontSize: 13,
    fontWeight: '700',
    textAlign: 'center',
  },
  retryBtn: {
    minWidth: 180,
  },
});
