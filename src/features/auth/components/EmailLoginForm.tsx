import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import {
  requestEmailCodeUseCase,
  verifyEmailCodeUseCase,
} from '@application/useCases/emailLoginUseCase';
import type { EmailLoginVerified } from '@domain/models/auth';
import type { AuthRepository } from '@domain/ports/authRepository';
import { EmailLoginError } from '@domain/rules/errorClassifier';
import { sanitizeOtpCode } from '@domain/rules/formatting';
import { AppButton } from '@shared/components/AppButton';
import { colors, radii, spacing } from '@shared/theme/tokens';

type Step = { kind: 'details' } | { kind: 'code'; loginId: string; email: string };

interface EmailLoginFormProps {
  authRepo: AuthRepository;
  initialName?: string;
  initialEmail?: string;
  onVerified: (identity: EmailLoginVerified) => void;
}

export function EmailLoginForm({
  authRepo,
  initialName = '',
  initialEmail = '',
  onVerified,
}: EmailLoginFormProps) {
  const [step, setStep] = useState<Step>({ kind: 'details' });
  const [fullName, setFullName] = useState(initialName);
  const [email, setEmail] = useState(initialEmail);
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [resendIn, setResendIn] = useState(0);

  useEffect(() => {
    if (resendIn <= 0) return;
    const id = setTimeout(() => setResendIn((prev) => Math.max(0, prev - 1)), 1000);
    return () => clearTimeout(id);
  }, [resendIn]);

  const handleSend = async () => {
    if (busy) return;
    setBusy(true);
    setError(null);
    try {
      const started = await requestEmailCodeUseCase(fullName, email, authRepo);
      setCode('');
      setStep({ kind: 'code', loginId: started.loginId, email: started.email });
      setResendIn(started.resendAfterSeconds);
    } catch (err) {
      if (err instanceof EmailLoginError) {
        setError(err.message);
        if (err.retryAfterSeconds && err.retryAfterSeconds > 0) {
          setResendIn(err.retryAfterSeconds);
        }
      } else {
        setError('Kodu göndərmək alınmadı.');
      }
    } finally {
      setBusy(false);
    }
  };

  const handleVerify = async () => {
    if (busy || step.kind !== 'code') return;
    setBusy(true);
    setError(null);
    try {
      const verified = await verifyEmailCodeUseCase(step.loginId, code, authRepo);
      onVerified(verified);
    } catch (err) {
      if (err instanceof EmailLoginError) {
        const suffix =
          err.attemptsLeft !== null && err.attemptsLeft > 0
            ? ` (Qalan cəhd: ${err.attemptsLeft})`
            : '';
        setError(`${err.message}${suffix}`);
      } else {
        setError('Kodu yoxlamaq alınmadı.');
      }
      setCode('');
    } finally {
      setBusy(false);
    }
  };

  return (
    <View style={styles.wrap} testID="email-login-form">
      {step.kind === 'details' ? (
        <>
          <Text style={styles.heading}>Email ilə daxil olun</Text>
          <Text style={styles.description}>
            Adınızı və email ünvanınızı yazın — ünvana 6 rəqəmli təsdiq kodu göndərəcəyik.
          </Text>

          <View style={styles.fieldGroup}>
            <Text style={styles.label}>Ad və soyad</Text>
            <TextInput
              testID="email-name-input"
              style={styles.input}
              value={fullName}
              onChangeText={setFullName}
              placeholder="Məsələn: Leyla Əliyeva"
              placeholderTextColor={colors.fg3}
              autoComplete="name"
              textContentType="name"
              maxLength={120}
              editable={!busy}
            />
          </View>

          <View style={styles.fieldGroup}>
            <Text style={styles.label}>Email</Text>
            <TextInput
              testID="email-address-input"
              style={styles.input}
              value={email}
              onChangeText={setEmail}
              placeholder="ad@mail.az"
              placeholderTextColor={colors.fg3}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="email"
              textContentType="emailAddress"
              maxLength={254}
              editable={!busy}
            />
          </View>

          <AppButton
            testID="email-send-btn"
            title={busy ? 'Göndərilir…' : 'Kod göndər'}
            variant="brand"
            loading={busy}
            onPress={() => void handleSend()}
          />
        </>
      ) : (
        <>
          <Text style={styles.heading}>Kodu daxil edin</Text>
          <Text style={styles.description}>
            6 rəqəmli kodu <Text style={styles.highlight}>{step.email}</Text> ünvanına göndərdik.
            Məktub görünmürsə, «Spam» qovluğuna da baxın.
          </Text>

          <View style={styles.fieldGroup}>
            <Text style={styles.label}>Təsdiq kodu</Text>
            <TextInput
              testID="email-code-input"
              style={[styles.input, styles.codeInput]}
              value={code}
              onChangeText={(value) => setCode(sanitizeOtpCode(value))}
              placeholder="••••••"
              placeholderTextColor={colors.fg3}
              keyboardType="number-pad"
              textContentType="oneTimeCode"
              autoComplete="one-time-code"
              maxLength={6}
              editable={!busy}
            />
          </View>

          <AppButton
            testID="email-verify-btn"
            title={busy ? 'Yoxlanılır…' : 'Təsdiqlə'}
            variant="brand"
            disabled={code.length !== 6}
            loading={busy}
            onPress={() => void handleVerify()}
          />

          <View style={styles.secondaryRow}>
            <AppButton
              testID="email-resend-btn"
              title={
                resendIn > 0 ? `Yenidən göndər (${resendIn} san.)` : 'Kodu yenidən göndər'
              }
              variant="ghost"
              disabled={busy || resendIn > 0}
              onPress={() => void handleSend()}
              style={styles.secondaryBtn}
            />
            <AppButton
              testID="email-change-btn"
              title="Email-i dəyiş"
              variant="ghost"
              disabled={busy}
              onPress={() => {
                setStep({ kind: 'details' });
                setError(null);
              }}
              style={styles.secondaryBtn}
            />
          </View>
        </>
      )}

      {error ? (
        <Text testID="email-error-text" style={styles.errorText}>
          {error}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: 12,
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
  highlight: {
    color: colors.fg,
    fontWeight: '800',
  },
  fieldGroup: {
    gap: 6,
  },
  label: {
    color: colors.fg3,
    fontSize: 11,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  input: {
    backgroundColor: colors.ink900,
    borderColor: colors.borderStrong,
    borderWidth: 1,
    borderRadius: radii.md,
    color: colors.fg,
    fontSize: 16,
    fontWeight: '600',
    paddingHorizontal: spacing.md,
    paddingVertical: 13,
  },
  codeInput: {
    textAlign: 'center',
    fontSize: 26,
    fontWeight: '900',
    letterSpacing: 10,
  },
  secondaryRow: {
    gap: 8,
  },
  secondaryBtn: {
    minHeight: 44,
  },
  errorText: {
    color: colors.bad,
    fontSize: 14,
    fontWeight: '700',
    textAlign: 'center',
  },
});
