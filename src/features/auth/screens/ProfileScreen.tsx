import React from 'react';
import { ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import {
  CheckCircle2,
  LogIn,
  LogOut,
  Mail,
  MonitorSmartphone,
  Moon,
  Palette,
  Phone,
  ShieldCheck,
  Smartphone,
  Sun,
} from 'lucide-react-native';
import { useAuthStore } from '@application/stores/useAuthStore';
import { type ThemePreference, useThemeStore } from '@application/stores/useThemeStore';
import { useContainer } from '@infrastructure/di/container';
import { AppButton } from '@shared/components/AppButton';
import { BrandMark } from '@shared/components/BrandMark';
import { SafeScreen } from '@shared/components/SafeScreen';
import { useAppPalette } from '@shared/theme/useAppPalette';
import {
  Avatar,
  AvatarFallbackText,
  Badge,
  BadgeText,
  Card,
  Center,
  Divider,
  Heading,
  HStack,
  Pressable,
  Text,
  VStack,
} from '@shared/ui';
import { getInitials } from '@shared/utils/initials';

const THEME_OPTIONS: { id: ThemePreference; label: string }[] = [
  { id: 'system', label: 'Sistem' },
  { id: 'light', label: 'Açıq' },
  { id: 'dark', label: 'Tünd' },
];

export function ProfileScreen() {
  const router = useRouter();
  const palette = useAppPalette();
  const { authRepo, secureStorage } = useContainer();
  const identity = useAuthStore((s) => s.identity);
  const signOut = useAuthStore((s) => s.signOut);
  const themePreference = useThemeStore((s) => s.preference);
  const setThemePreference = useThemeStore((s) => s.setPreference);

  const handleSignOut = () => {
    void signOut(secureStorage, authRepo);
  };

  const methodLabel =
    identity?.method === 'qrlog'
      ? 'QRLog hesabı'
      : identity?.method === 'email'
        ? 'Email təsdiqi'
        : 'Dev profili';

  const themeDescription =
    themePreference === 'system'
      ? `Sistem ayarına uyğun (${palette.mode === 'dark' ? 'Tünd' : 'Açıq'})`
      : themePreference === 'dark'
        ? 'Tünd mövzu aktivdir'
        : 'Açıq mövzu aktivdir';

  return (
    <SafeScreen edges={['top']} className="px-4">
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingTop: 12, paddingBottom: 32, gap: 16 }}
      >
        <VStack space="xs">
          <Text size="xs" bold className="uppercase tracking-widest text-primary-600">
            Hesab
          </Text>
          <Heading size="2xl" className="text-typography-950">
            Profil
          </Heading>
        </VStack>

        {identity ? (
          <Card variant="elevated" size="lg" className="gap-5" testID="profile-signed-in-card">
            <HStack space="md" className="items-center">
              <Avatar size="lg">
                <AvatarFallbackText>{getInitials(identity.fullName)}</AvatarFallbackText>
              </Avatar>
              <VStack className="flex-1 gap-1">
                <Heading size="md" className="text-typography-950" numberOfLines={1}>
                  {identity.fullName}
                </Heading>
                <Badge action="success" variant="outline" size="sm">
                  <CheckCircle2 size={12} color={palette.success} />
                  <BadgeText>{methodLabel}</BadgeText>
                </Badge>
              </VStack>
            </HStack>

            <VStack className="rounded-2xl bg-background-50 border border-outline-200 overflow-hidden">
              <HStack space="md" className="items-center px-4 py-3.5">
                {identity.method === 'email' ? (
                  <Mail size={16} color={palette.textMuted} />
                ) : (
                  <Phone size={16} color={palette.textMuted} />
                )}
                <VStack className="flex-1">
                  <Text size="2xs" bold className="uppercase tracking-wider text-typography-400">
                    {identity.method === 'email' ? 'Email ünvanı' : 'Telefon nömrəsi'}
                  </Text>
                  <Text size="sm" semibold className="text-typography-900">
                    {identity.method === 'email' ? identity.email : identity.phoneNumber}
                  </Text>
                </VStack>
              </HStack>
              <Divider />
              <HStack space="md" className="items-center px-4 py-3.5">
                <ShieldCheck size={16} color={palette.success} />
                <VStack className="flex-1">
                  <Text size="2xs" bold className="uppercase tracking-wider text-typography-400">
                    Sessiya statusu
                  </Text>
                  <Text size="sm" semibold className="text-typography-900">
                    Yarışlara qoşulmaq üçün hazırdır
                  </Text>
                </VStack>
              </HStack>
            </VStack>

            <AppButton
              testID="profile-sign-out-btn"
              title="Hesabdan çıxış"
              variant="danger"
              leftIcon={<LogOut size={16} color={palette.error} />}
              onPress={handleSignOut}
            />
          </Card>
        ) : (
          <Card variant="elevated" size="lg" className="items-center py-8 gap-4" testID="profile-guest-card">
            <BrandMark size="lg" />
            <VStack space="xs" className="items-center px-2">
              <Heading size="lg" className="text-center">
                Hesaba daxil olun
              </Heading>
              <Text size="sm" muted className="text-center">
                QRLog və ya email ilə təsdiq edin — nəticələriniz lider cədvəlində qeydə alınsın.
              </Text>
            </VStack>
            <AppButton
              testID="profile-sign-in-btn"
              title="Daxil ol"
              variant="primary"
              leftIcon={<LogIn size={16} color={palette.white} />}
              onPress={() => router.push('/auth')}
              className="w-full mt-1"
            />
          </Card>
        )}

        <Card variant="elevated" size="md" className="gap-4">
          <Text size="xs" bold className="uppercase tracking-wider text-typography-400">
            Görünüş və tətbiq
          </Text>

          <VStack space="sm">
            <HStack space="md" className="items-center">
              <Center className="w-9 h-9 rounded-xl bg-primary-50">
                <Palette size={17} color={palette.primary} />
              </Center>
              <VStack className="flex-1">
                <Text size="sm" semibold className="text-typography-900">
                  Görünüş mövzusu
                </Text>
                <Text size="xs" muted>
                  {themeDescription}
                </Text>
              </VStack>
            </HStack>

            <HStack className="bg-background-100 rounded-2xl p-1 gap-1 border border-outline-100">
              {THEME_OPTIONS.map((option) => {
                const active = themePreference === option.id;
                const iconColor = active ? palette.primary : palette.textSecondary;
                return (
                  <Pressable
                    key={option.id}
                    testID={`theme-option-${option.id}`}
                    accessibilityRole="tab"
                    accessibilityState={{ selected: active }}
                    onPress={() => void setThemePreference(option.id, secureStorage)}
                    className={`flex-1 flex-row items-center justify-center gap-1.5 py-2.5 rounded-xl ${
                      active ? 'bg-background-0 shadow-xs' : ''
                    }`}
                  >
                    {option.id === 'system' ? (
                      <MonitorSmartphone size={14} color={iconColor} strokeWidth={2.2} />
                    ) : option.id === 'light' ? (
                      <Sun size={14} color={iconColor} strokeWidth={2.2} />
                    ) : (
                      <Moon size={14} color={iconColor} strokeWidth={2.2} />
                    )}
                    <Text
                      size="xs"
                      bold={active}
                      semibold={!active}
                      className={active ? 'text-primary-600' : 'text-typography-600'}
                    >
                      {option.label}
                    </Text>
                  </Pressable>
                );
              })}
            </HStack>
          </VStack>

          <Divider />

          <HStack space="md" className="items-center py-1">
            <Center className="w-9 h-9 rounded-xl bg-secondary-50">
              <Smartphone size={17} color={palette.secondary} />
            </Center>
            <VStack className="flex-1">
              <Text size="sm" semibold className="text-typography-900">
                Kitabxana 2.0 Mobil
              </Text>
              <Text size="xs" muted>
                Versiya 1.0.0
              </Text>
            </VStack>
          </HStack>
        </Card>
      </ScrollView>
    </SafeScreen>
  );
}
