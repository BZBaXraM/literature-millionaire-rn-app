import React, { useState } from 'react';
import { Terminal } from 'lucide-react-native';
import { validateDevLoginDetails } from '@domain/rules/formatting';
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

interface DevLoginFormProps {
  onSubmit: (identity: { fullName: string; phoneNumber: string }) => void;
}

export function DevLoginForm({ onSubmit }: DevLoginFormProps) {
  const palette = useAppPalette();
  const [fullName, setFullName] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleConfirm = () => {
    const validationError = validateDevLoginDetails(fullName, phoneNumber);
    if (validationError) {
      setError(validationError);
      return;
    }
    setError(null);
    onSubmit({ fullName: fullName.trim(), phoneNumber: phoneNumber.trim() });
  };

  return (
    <VStack space="md" testID="dev-login-form">
      <VStack space="xs" className="items-center">
        <Center className="w-11 h-11 rounded-2xl bg-background-100 border border-outline-200 mb-1">
          <Terminal size={20} color={palette.textSecondary} />
        </Center>
        <Heading size="md" className="text-center">
          Lokal test girişi (Dev)
        </Heading>
        <Text size="xs" muted className="text-center">
          Yalnız inkişaf mühitində (`Game:RequireQrLogin = false`) istifadə olunur.
        </Text>
      </VStack>

      <FormControl>
        <FormControlLabel>
          <FormControlLabelText>Ad və soyad</FormControlLabelText>
        </FormControlLabel>
        <Input>
          <InputField
            testID="dev-name-input"
            value={fullName}
            onChangeText={setFullName}
            placeholder="Test İştirakçı"
            placeholderTextColor={palette.textMuted}
            maxLength={120}
          />
        </Input>
      </FormControl>

      <FormControl>
        <FormControlLabel>
          <FormControlLabelText>Telefon nömrəsi</FormControlLabelText>
        </FormControlLabel>
        <Input>
          <InputField
            testID="dev-phone-input"
            value={phoneNumber}
            onChangeText={setPhoneNumber}
            placeholder="+994501234567"
            placeholderTextColor={palette.textMuted}
            keyboardType="phone-pad"
            maxLength={24}
          />
        </Input>
      </FormControl>

      {error ? (
        <Text size="sm" bold className="text-error-600 text-center">
          {error}
        </Text>
      ) : null}

      <AppButton
        testID="dev-submit-btn"
        title="Test profili ilə davam et"
        variant="primary"
        onPress={handleConfirm}
      />
    </VStack>
  );
}
