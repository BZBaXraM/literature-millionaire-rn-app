import React, { useEffect, useState } from 'react';
import { KeyRound, Mail, Send } from 'lucide-react-native';
import {
  requestEmailCodeUseCase,
  verifyEmailCodeUseCase,
} from '@application/useCases/emailLoginUseCase';
import type { EmailLoginVerified } from '@domain/models/auth';
import type { AuthRepository } from '@domain/ports/authRepository';
import { EmailLoginError } from '@domain/rules/errorClassifier';
import { sanitizeOtpCode } from '@domain/rules/formatting';
import { AppButton } from '@shared/components/AppButton';
import { useAppPalette } from '@shared/theme/useAppPalette';
import {
  Center,
  FormControl,
  FormControlLabel,
  FormControlLabelText,
  Heading,
  Input,
  InputField,
  Text,
  VStack,
} from '@shared/ui';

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
  const palette = useAppPalette();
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
    <VStack space="md" testID="email-login-form">
      {step.kind === 'details' ? (
        <>
          <VStack space="xs" className="items-center">
            <Center className="w-11 h-11 rounded-2xl bg-secondary-50 border border-secondary-100 mb-1">
              <Mail size={21} color={palette.secondary} strokeWidth={2.2} />
            </Center>
            <Heading size="md" className="text-center">
              Email ilə daxil olun
            </Heading>
            <Text size="sm" muted className="text-center">
              Adınızı və email ünvanınızı yazın — ünvana 6 rəqəmli təsdiq kodu göndərəcəyik.
            </Text>
          </VStack>

          <FormControl isDisabled={busy}>
            <FormControlLabel>
              <FormControlLabelText>Ad və soyad</FormControlLabelText>
            </FormControlLabel>
            <Input>
              <InputField
                testID="email-name-input"
                value={fullName}
                onChangeText={setFullName}
                placeholder="Məsələn: Leyla Əliyeva"
                placeholderTextColor={palette.textMuted}
                autoComplete="name"
                textContentType="name"
                maxLength={120}
                editable={!busy}
              />
            </Input>
          </FormControl>

          <FormControl isDisabled={busy}>
            <FormControlLabel>
              <FormControlLabelText>Email</FormControlLabelText>
            </FormControlLabel>
            <Input>
              <InputField
                testID="email-address-input"
                value={email}
                onChangeText={setEmail}
                placeholder="ad@mail.az"
                placeholderTextColor={palette.textMuted}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete="email"
                textContentType="emailAddress"
                maxLength={254}
                editable={!busy}
              />
            </Input>
          </FormControl>

          <AppButton
            testID="email-send-btn"
            title={busy ? 'Göndərilir…' : 'Kod göndər'}
            variant="primary"
            leftIcon={<Send size={15} color={palette.white} />}
            loading={busy}
            onPress={() => void handleSend()}
          />
        </>
      ) : (
        <>
          <VStack space="xs" className="items-center">
            <Center className="w-11 h-11 rounded-2xl bg-primary-50 border border-primary-200 mb-1">
              <KeyRound size={21} color={palette.primary} strokeWidth={2.2} />
            </Center>
            <Heading size="md" className="text-center">
              Kodu daxil edin
            </Heading>
            <Text size="sm" muted className="text-center">
              6 rəqəmli kodu{' '}
              <Text size="sm" bold className="text-typography-900">
                {step.email}
              </Text>{' '}
              ünvanına göndərdik. Məktub görünmürsə, «Spam» qovluğuna da baxın.
            </Text>
          </VStack>

          <FormControl isDisabled={busy}>
            <FormControlLabel>
              <FormControlLabelText>Təsdiq kodu</FormControlLabelText>
            </FormControlLabel>
            <Input size="lg">
              <InputField
                testID="email-code-input"
                value={code}
                onChangeText={(value) => setCode(sanitizeOtpCode(value))}
                placeholder="••••••"
                placeholderTextColor={palette.textMuted}
                keyboardType="number-pad"
                textContentType="oneTimeCode"
                autoComplete="one-time-code"
                maxLength={6}
                editable={!busy}
                className="text-center text-2xl font-extrabold tracking-[10px]"
              />
            </Input>
          </FormControl>

          <AppButton
            testID="email-verify-btn"
            title={busy ? 'Yoxlanılır…' : 'Təsdiqlə'}
            variant="primary"
            disabled={code.length !== 6}
            loading={busy}
            onPress={() => void handleVerify()}
          />

          <VStack space="sm">
            <AppButton
              testID="email-resend-btn"
              title={
                resendIn > 0 ? `Yenidən göndər (${resendIn} san.)` : 'Kodu yenidən göndər'
              }
              variant="secondary"
              size="sm"
              disabled={busy || resendIn > 0}
              onPress={() => void handleSend()}
            />
            <AppButton
              testID="email-change-btn"
              title="Email-i dəyiş"
              variant="ghost"
              size="sm"
              disabled={busy}
              onPress={() => {
                setStep({ kind: 'details' });
                setError(null);
              }}
            />
          </VStack>
        </>
      )}

      {error ? (
        <Text testID="email-error-text" size="sm" bold className="text-error-600 text-center">
          {error}
        </Text>
      ) : null}
    </VStack>
  );
}
