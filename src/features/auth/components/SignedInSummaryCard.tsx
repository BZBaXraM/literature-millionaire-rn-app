import React from 'react';
import { CheckCircle2, LogOut } from 'lucide-react-native';
import type { SignInIdentity } from '@domain/models/auth';
import { AppButton } from '@shared/components/AppButton';
import { useAppPalette } from '@shared/theme/useAppPalette';
import {
  Avatar,
  AvatarFallbackText,
  Badge,
  BadgeText,
  Divider,
  Heading,
  Text,
  VStack,
} from '@shared/ui';
import { getInitials } from '@shared/utils/initials';

interface SignedInSummaryCardProps {
  identity: SignInIdentity;
  onSignOut: () => void;
}

export function SignedInSummaryCard({ identity, onSignOut }: SignedInSummaryCardProps) {
  const palette = useAppPalette();
  const isEmail = identity.method === 'email';
  const subtitle = isEmail
    ? 'Email ünvanınız təsdiqləndi. Məlumatları yoxlayın və yarışa başlayın.'
    : identity.method === 'qrlog'
      ? 'Məlumatlarınız QRLog-dan gəldi. Yoxlayın və yarışa başlayın.'
      : 'Lokal test profili aktivdir.';

  return (
    <VStack space="md" className="items-center" testID="signed-in-summary">
      <Avatar size="lg">
        <AvatarFallbackText>{getInitials(identity.fullName)}</AvatarFallbackText>
      </Avatar>

      <Badge action="success" variant="outline" size="sm" className="self-center">
        <CheckCircle2 size={12} color={palette.success} />
        <BadgeText>Təsdiqlənmiş profil</BadgeText>
      </Badge>

      <VStack space="xs" className="items-center">
        <Heading size="md" className="text-center">
          {identity.method === 'qrlog' ? 'Xoş gəldiniz, dəyərli QRLog üzvü!' : 'Xoş gəldiniz!'}
        </Heading>
        <Text size="sm" muted className="text-center">
          {subtitle}
        </Text>
      </VStack>

      <VStack className="w-full rounded-2xl bg-background-50 border border-outline-200 overflow-hidden">
        <VStack className="px-4 py-3 gap-0.5">
          <Text size="2xs" bold className="uppercase tracking-widest text-typography-400">
            Ad və soyad
          </Text>
          <Text size="md" semibold className="text-typography-900">
            {identity.fullName}
          </Text>
        </VStack>
        <Divider />
        <VStack className="px-4 py-3 gap-0.5">
          <Text size="2xs" bold className="uppercase tracking-widest text-typography-400">
            {isEmail ? 'Email' : 'Telefon nömrəsi'}
          </Text>
          <Text size="md" semibold className="text-typography-900">
            {isEmail ? identity.email : identity.phoneNumber}
          </Text>
        </VStack>
      </VStack>

      <AppButton
        testID="sign-out-btn"
        title="Bu mən deyiləm — çıxış et"
        variant="secondary"
        size="sm"
        leftIcon={<LogOut size={14} color={palette.textSecondary} />}
        onPress={onSignOut}
        className="w-full"
      />
    </VStack>
  );
}
