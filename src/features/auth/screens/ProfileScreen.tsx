import React from 'react';
import { ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import {
  CheckCircle2,
  ChevronRight,
  Coins,
  LogIn,
  LogOut,
  Mail,
  Phone,
  ShieldCheck,
  ShoppingBag,
  Smartphone,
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
import { SERIF_FONT } from '@shared/theme/tokens';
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
      <TopNavBar title="Profil" />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ flexGrow: 1, paddingBottom: 24, gap: 16 }}
      >
        {identity ? (
          <VStack space="md" testID="profile-signed-in-card">
            <AuraMeshCard variant="hero" className="items-center justify-center py-6">
              <VStack space="sm" className="items-center">
                <Avatar
                  size="lg"
                  style={{
                    backgroundColor: 'rgba(234, 200, 120, 0.14)',
                    borderColor: 'rgba(234, 200, 120, 0.36)',
                    borderWidth: 1.5,
                  }}
                >
                  <AvatarFallbackText style={{ color: '#F5F4F0' }}>
                    {getInitials(identity.fullName)}
                  </AvatarFallbackText>
                </Avatar>

                <Text
                  className="text-2xl text-center tracking-tight"
                  style={{ color: '#F5F4F0', fontFamily: SERIF_FONT, fontWeight: '600' }}
                  numberOfLines={1}
                >
                  {identity.fullName}
                </Text>

                <HStack space="xs" className="items-center">
                  <HStack
                    space="xs"
                    className="items-center rounded-full px-3 py-1"
                    style={{ backgroundColor: 'rgba(255,255,255,0.12)' }}
                  >
                    <CheckCircle2 size={12} color="#F5F4F0" />
                    <Text size="xs" semibold style={{ color: '#F5F4F0' }}>
                      {methodLabel}
                    </Text>
                  </HStack>

                  <Pressable
                    accessibilityRole="button"
                    onPress={() => router.push('/(tabs)/shop')}
                    className="flex-row items-center gap-1.5 rounded-full px-3 py-1 active:opacity-85"
                    style={{ backgroundColor: '#EAC878' }}
                  >
                    <Coins size={12} color="#1E1810" strokeWidth={2.2} />
                    <Text size="xs" semibold style={{ color: '#1E1810', fontVariant: ['tabular-nums'] }}>
                      {coinBalance ?? 0} koin
                    </Text>
                  </Pressable>
                </HStack>
              </VStack>
            </AuraMeshCard>

            <Card variant="elevated" size="md" className="gap-0 p-0 overflow-hidden">
              <Pressable
                accessibilityRole="button"
                onPress={() => router.push('/(tabs)/shop')}
                className="flex-row items-center gap-3.5 px-4 py-3.5 active:opacity-75"
              >
                <Center className="w-9 h-9 rounded-full" style={{ backgroundColor: palette.accentSoft }}>
                  <ShoppingBag size={16} color={palette.accent} />
                </Center>
                <VStack className="flex-1 gap-0.5">
                  <Text size="sm" semibold className="text-typography-950">
                    Koin Mağazası və Sifarişlərim
                  </Text>
                  <Text size="xs" muted>
                    {coinBalance ?? 0} koin mövcuddur
                  </Text>
                </VStack>
                <ChevronRight size={16} color={palette.textMuted} />
              </Pressable>

              <Divider />

              <HStack space="md" className="items-center px-4 py-3.5">
                <Center className="w-9 h-9 rounded-full bg-background-100">
                  {identity.method === 'email' ? (
                    <Mail size={16} color={palette.textSecondary} />
                  ) : (
                    <Phone size={16} color={palette.textSecondary} />
                  )}
                </Center>
                <VStack className="flex-1 gap-0.5">
                  <Text size="xs" muted>
                    {identity.method === 'email' ? 'Email ünvanı' : 'Telefon nömrəsi'}
                  </Text>
                  <Text size="sm" semibold className="text-typography-950">
                    {identity.method === 'email' ? identity.email : identity.phoneNumber}
                  </Text>
                </VStack>
              </HStack>

              <Divider />

              <HStack space="md" className="items-center px-4 py-3.5">
                <Center className="w-9 h-9 rounded-full bg-success-50">
                  <ShieldCheck size={16} color={palette.success} />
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
          <Card variant="elevated" size="lg" className="gap-4" testID="profile-guest-card">
            <VStack space="xs">
              <Heading
                size="lg"
                className="text-typography-950"
                style={{ fontFamily: SERIF_FONT }}
              >
                Hesaba daxil olun
              </Heading>
              <Text size="xs" muted className="leading-5">
                Email ilə təsdiq edin — nəticələriniz lider cədvəlində qeydə alınsın və koin qazanın.
              </Text>
            </VStack>

            <AppButton
              testID="profile-sign-in-btn"
              title="Daxil ol"
              variant="primary"
              size="md"
              leftIcon={<LogIn size={16} color={palette.onPrimary} />}
              onPress={() => router.push('/auth')}
            />
          </Card>
        )}

        <Card variant="elevated" size="lg" className="gap-4 mt-auto">
          <VStack space="xs">
            <Heading size="sm" className="text-typography-950 font-semibold">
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
              { id: 'dark', label: 'Tünd', testID: 'theme-option-dark' },
              { id: 'light', label: 'Açıq', testID: 'theme-option-light' },
              { id: 'system', label: 'Sistem', testID: 'theme-option-system' },
            ]}
          />

          <Divider />

          <HStack space="md" className="items-center">
            <Center className="w-9 h-9 rounded-full bg-background-100">
              <Smartphone size={16} color={palette.textSecondary} />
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
