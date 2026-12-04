import React from 'react';
import { Platform, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import {
  CheckCircle2,
  Coins,
  LogIn,
  LogOut,
  Mail,
  MonitorSmartphone,
  Moon,
  Phone,
  ShieldCheck,
  ShoppingBag,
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
  Pressable,
  Text,
  VStack,
} from '@shared/ui';
import { getInitials } from '@shared/utils/initials';

const SERIF_FONT = Platform.select({ ios: 'Georgia', android: 'serif', default: 'Georgia' });

export function ProfileScreen() {
  const router = useRouter();
  const palette = useAppPalette();
  const { secureStorage, shopRepo } = useContainer();
  const identity = useAuthStore((s) => s.identity);
  const coinBalance = useAuthStore((s) => s.coinBalance);
  const signOut = useAuthStore((s) => s.signOut);
  const themePreference = useThemeStore((s) => s.preference);
  const setThemePreference = useThemeStore((s) => s.setPreference);

  const handleSignOut = () => {
    if (identity?.playerToken) {
      void shopRepo.revokePlayerSession(identity.playerToken);
    }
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
            <AuraMeshCard variant="hero" className="items-center justify-center min-h-[196px]">
              <VStack space="sm" className="items-center">
                <Text size="2xs" semibold style={{ color: '#F3CF82', letterSpacing: 1.8 }}>
                  OXUCU KARTI · KİTABXANA 2.0
                </Text>

                <Avatar
                  size="lg"
                  style={{
                    backgroundColor: 'rgba(243, 207, 130, 0.2)',
                    borderColor: 'rgba(243, 207, 130, 0.55)',
                    borderWidth: 1.5,
                  }}
                >
                  <AvatarFallbackText style={{ color: '#F6F2E9' }}>
                    {getInitials(identity.fullName)}
                  </AvatarFallbackText>
                </Avatar>

                <Text
                  className="text-2xl text-center tracking-tight"
                  style={{ color: '#F6F2E9', fontFamily: SERIF_FONT, fontWeight: '600' }}
                  numberOfLines={1}
                >
                  {identity.fullName}
                </Text>

                <HStack space="xs" className="items-center">
                  <HStack
                    space="xs"
                    className="items-center rounded-full px-3 py-1.5"
                    style={{ backgroundColor: 'rgba(255,255,255,0.16)' }}
                  >
                    <CheckCircle2 size={12} color="#F6F2E9" />
                    <Text size="xs" semibold style={{ color: '#F6F2E9' }}>
                      {methodLabel}
                    </Text>
                  </HStack>

                  <Pressable
                    accessibilityRole="button"
                    onPress={() => router.push('/(tabs)/shop')}
                    className="flex-row items-center gap-1.5 rounded-full px-3.5 py-1.5"
                    style={{ backgroundColor: '#F3CF82' }}
                  >
                    <Coins size={13} color="#1A1308" strokeWidth={2.2} />
                    <Text size="xs" semibold style={{ color: '#1A1308', fontVariant: ['tabular-nums'] }}>
                      {coinBalance ?? 0} koin
                    </Text>
                  </Pressable>
                </HStack>
              </VStack>
            </AuraMeshCard>

            <Pressable
              accessibilityRole="button"
              onPress={() => router.push('/(tabs)/shop')}
              className="rounded-[20px] px-4 py-3.5 bg-background-0 border border-outline-200 flex-row items-center justify-between active:opacity-80"
            >
              <HStack space="sm" className="items-center">
                <Center className="w-10 h-10 rounded-full" style={{ backgroundColor: palette.accentSoft }}>
                  <ShoppingBag size={18} color={palette.accent} />
                </Center>
                <VStack>
                  <Text size="sm" semibold className="text-typography-950">
                    Koin Mağazası və Sifarişlərim
                  </Text>
                  <Text size="xs" muted>
                    Mayka, qələm və oxucu hədiyyələri
                  </Text>
                </VStack>
              </HStack>
              <Text size="sm" semibold style={{ color: palette.accent }}>
                {coinBalance ?? 0} ✦
              </Text>
            </Pressable>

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
