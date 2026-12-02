import React, { useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import { validateDevLoginDetails } from '@domain/rules/formatting';
import { AppButton } from '@shared/components/AppButton';
import { colors, radii, spacing } from '@shared/theme/tokens';

interface DevLoginFormProps {
  onSubmit: (identity: { fullName: string; phoneNumber: string }) => void;
}

export function DevLoginForm({ onSubmit }: DevLoginFormProps) {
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
    <View style={styles.wrap} testID="dev-login-form">
      <Text style={styles.heading}>Lokal test girişi (Dev)</Text>
      <Text style={styles.description}>
        Yalnız inkişaf mühitində (`Game:RequireQrLogin = false`) istifadə olunur.
      </Text>

      <View style={styles.fieldGroup}>
        <Text style={styles.label}>Ad və soyad</Text>
        <TextInput
          testID="dev-name-input"
          style={styles.input}
          value={fullName}
          onChangeText={setFullName}
          placeholder="Test İştirakçı"
          placeholderTextColor={colors.fg3}
          maxLength={120}
        />
      </View>

      <View style={styles.fieldGroup}>
        <Text style={styles.label}>Telefon nömrəsi</Text>
        <TextInput
          testID="dev-phone-input"
          style={styles.input}
          value={phoneNumber}
          onChangeText={setPhoneNumber}
          placeholder="+994501234567"
          placeholderTextColor={colors.fg3}
          keyboardType="phone-pad"
          maxLength={24}
        />
      </View>

      {error ? <Text style={styles.errorText}>{error}</Text> : null}

      <AppButton
        testID="dev-submit-btn"
        title="Test profili ilə davam et"
        variant="brand"
        onPress={handleConfirm}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: 12,
  },
  heading: {
    color: colors.fg,
    fontSize: 19,
    fontWeight: '800',
    textAlign: 'center',
  },
  description: {
    color: colors.fg3,
    fontSize: 13,
    lineHeight: 19,
    textAlign: 'center',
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
  errorText: {
    color: colors.bad,
    fontSize: 13,
    fontWeight: '700',
    textAlign: 'center',
  },
});
