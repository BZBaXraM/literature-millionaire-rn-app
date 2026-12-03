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
  Phone,
  ShieldCheck,
  Smartphone,
  Sun,
  UserRound,
} from 'lucide-react-native';
import { useAuthStore } from '@application/stores/useAuthStore';
import { type ThemePreference, useThemeStore } from '@application/stores/useThemeStore';
import { useContainer } from '@infrastructure/di/container';
import { AppButton } from '@shared/components/AppButton';
import { AuraMeshCard } from '@shared/components/AuraMeshCard';
import { SafeScreen } from '@shared/components/SafeScreen';
import { SegmentedPill } from '@shared/components/SegmentedPill';
import { TopNavBar } from '@shared/components/TopNavBar';
import { useAppPalette } from '@shared/theme/useAppPalette';
import {
  Avatar,
  AvatarFallbackText,
  Card,
  Center,
  Divider,
  Heading,
  HStack,
  Text,
  VStack,
} from '@shared/ui';
import { getInitials } from '@shared/utils/initials';

export function ProfileScreen() {
  const router = useRouter();
  const palette = useAppPalette();
  const { secureStorage } = useContainer();
  const identity = useAuthStore((s) => s.identity);
  const signOut = useAuthStore((s) => s.signOut);
  const themePreference = useThemeStore((s) => s.preference);
  const setThemePreference = useThemeStore((s) => s.setPreference);

  const handleSignOut = () => {
    void signOut(secureStorage);
  };

  const methodLabel =
    identity?.method === 'email' ? 'Email təsdiqi' : 'Dev profili';

  const themeDescription =
    themePreference === 'system'
      ? `Sistem ayarına uyğun (${palette.mode === 'dark' ? 'Tünd' : 'Açıq'})`
      : themePreference === 'dark'
        ? 'Tünd mövzu aktivdir'
        : 'Açıq mövzu aktivdir';

  return (
    <SafeScreen edges={['top']} className="px-5">
      <TopNavBar
        title="Profil"
        leftSlot={
          <Center className="w-11 h-11 rounded-full bg-background-0 border border-outline-100">
            <UserRound size={18} color={palette.text} strokeWidth={1.9} />
          </Center>
        }
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingTop: 8, paddingBottom: 118, gap: 18 }}
      >
        {identity ? (
          <VStack space="md" testID="profile-signed-in-card">
            <AuraMeshCard variant="hero" className="items-center justify-center min-h-[176px]">
              <VStack space="sm" className="items-center">
                <Avatar
                  size="lg"
                  style={{
                    backgroundColor: 'rgba(255,255,255,0.22)',
                    borderColor: 'rgba(255,255,255,0.38)',
                  }}
                >
                  <AvatarFallbackText style={{ color: '#FFFFFF' }}>
                    {getInitials(identity.fullName)}
                  </AvatarFallbackText>
                </Avatar>

                <Text
                  className="text-2xl font-medium text-center tracking-tight"
                  style={{ color: '#FFFFFF' }}
                  numberOfLines={1}
                >
                  {identity.fullName}
                </Text>

                <HStack
                  space="xs"
                  className="items-center rounded-full px-3.5 py-1.5"
                  style={{ backgroundColor: 'rgba(255,255,255,0.22)' }}
                >
                  <CheckCircle2 size={13} color="#FFFFFF" />
                  <Text size="xs" semibold style={{ color: '#FFFFFF' }}>
                    {methodLabel}
                  </Text>
                </HStack>
              </VStack>
            </AuraMeshCard>

            <Card variant="elevated" size="md" className="gap-0 p-0 overflow-hidden">
              <HStack space="md" className="items-center px-4 py-4">
                <Center className="w-10 h-10 rounded-full bg-background-100">
                  {identity.method === 'email' ? (
                    <Mail size={17} color={palette.textSecondary} />
                  ) : (
                    <Phone size={17} color={palette.textSecondary} />
                  )}
                </Center>
                <VStack className="flex-1 gap-0.5">
                  <Text size="xs" muted>
                    {identity.method === 'email' ? 'Email ünvanı' : 'Telefon nömrəsi'}
                  </Text>
                  <Text size="md" semibold className="text-typography-950">
                    {identity.method === 'email' ? identity.email : identity.phoneNumber}
                  </Text>
                </VStack>
              </HStack>

              <Divider />

              <HStack space="md" className="items-center px-4 py-4">
                <Center className="w-10 h-10 rounded-full bg-success-50">
                  <ShieldCheck size={17} color={palette.success} />
                </Center>
                <VStack className="flex-1 gap-0.5">
                  <Text size="xs" muted>
                    Sessiya statusu
                  </Text>
                  <Text size="sm" semibold className="text-typography-950">
                    Yarışlara qoşulmaq üçün hazırdır
                  </Text>
                </VStack>
              </HStack>
            </Card>

            <AppButton
              testID="profile-sign-out-btn"
              title="Hesabdan çıxış"
              variant="danger"
              leftIcon={<LogOut size={16} color={palette.error} />}
              onPress={handleSignOut}
            />
          </VStack>
        ) : (
          <VStack space="md" testID="profile-guest-card">
            <AuraMeshCard variant="hero" className="items-center justify-center min-h-[176px]">
              <VStack space="sm" className="items-center px-2">
                <Text
                  className="text-[26px] leading-8 font-normal text-center tracking-tight"
                  style={{ color: '#FFFFFF' }}
                >
                  Hesaba daxil olun
                </Text>
                <Text
                  size="xs"
                  className="text-center leading-5"
                  style={{ color: 'rgba(255,255,255,0.85)' }}
                >
                  Email ilə təsdiq edin — nəticələriniz lider cədvəlində qeydə alınsın.
                </Text>
              </VStack>
            </AuraMeshCard>

            <AppButton
              testID="profile-sign-in-btn"
              title="Daxil ol"
              variant="primary"
              size="lg"
              leftIcon={<LogIn size={17} color={palette.onPrimary} />}
              onPress={() => router.push('/auth')}
            />
          </VStack>
        )}

        <Card variant="elevated" size="lg" className="gap-4">
          <VStack space="xs">
            <Heading size="sm" className="text-typography-950 font-medium">
              Görünüş mövzusu
            </Heading>
            <Text size="xs" muted>
              {themeDescription}
            </Text>
          </VStack>

          <SegmentedPill<ThemePreference>
            value={themePreference}
            onChange={(pref) => void setThemePreference(pref, secureStorage)}
            surface="inset"
            options={[
              {
                id: 'dark',
                label: 'Tünd',
                testID: 'theme-option-dark',
                icon: (active) => (
                  <Moon
                    size={14}
                    color={active ? palette.onPrimary : palette.textSecondary}
                    strokeWidth={2}
                  />
                ),
              },
              {
                id: 'light',
                label: 'Açıq',
                testID: 'theme-option-light',
                icon: (active) => (
                  <Sun
                    size={14}
                    color={active ? palette.onPrimary : palette.textSecondary}
                    strokeWidth={2}
                  />
                ),
              },
              {
                id: 'system',
                label: 'Sistem',
                testID: 'theme-option-system',
                icon: (active) => (
                  <MonitorSmartphone
                    size={14}
                    color={active ? palette.onPrimary : palette.textSecondary}
                    strokeWidth={2}
                  />
                ),
              },
            ]}
          />

          <Divider />

          <HStack space="md" className="items-center">
            <Center className="w-10 h-10 rounded-full bg-background-100">
              <Smartphone size={17} color={palette.textSecondary} />
            </Center>
            <VStack className="flex-1">
              <Text size="sm" semibold className="text-typography-950">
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
