import React, { useState } from 'react';
import { Platform } from 'react-native';
import { Feather, RefreshCw } from 'lucide-react-native';
import { useAppPalette } from '@shared/theme/useAppPalette';
import { Box, HStack, Pressable, Text, VStack } from '@shared/ui';

interface LiteraryQuote {
  text: string;
  author: string;
  work: string;
}

const LITERARY_QUOTES: readonly LiteraryQuote[] = [
  {
    text: 'Qüvvət elmdədir, başqa cür heç kəs, heç kəsə üstünlük eyləyə bilməz.',
    author: 'Nizami Gəncəvi',
    work: 'İskəndərnamə',
  },
  {
    text: 'Elmsiz şeir əsası yox divar kimidir, əsassız divar isə qayətdə bietibardır.',
    author: 'Məhəmməd Füzuli',
    work: 'Divan müqəddiməsi',
  },
  {
    text: 'Kitab oxumaq başqasının ağlı ilə düşünməyə başlayıb, öz qəlbinlə kəşf etməkdir.',
    author: 'Kitabxana 2.0',
    work: 'Oxucu gündəliyi',
  },
  {
    text: 'Kəssə hər kim tökülən qan izini, qurtaran dahi odur yer üzünü.',
    author: 'Hüseyn Cavid',
    work: 'Peyğəmbər',
  },
  {
    text: 'Oxu, tar, oxu, tar! Səsindən ən lətif şeirlər dinləyim.',
    author: 'Mikayıl Müşfiq',
    work: 'Oxu, tar',
  },
  {
    text: 'Mənə bir kitab ver — sənə yeni bir dünya açım.',
    author: 'Bilik Bağı',
    work: 'Mütaliə mədəniyyəti',
  },
];

const SERIF_FONT = Platform.select({ ios: 'Georgia', android: 'serif', default: 'Georgia' });

export function DailyQuoteCard() {
  const palette = useAppPalette();
  const daySeed = new Date().getDate() % LITERARY_QUOTES.length;
  const [offset, setOffset] = useState(0);
  const quote = LITERARY_QUOTES[(daySeed + offset) % LITERARY_QUOTES.length]!;

  return (
    <Box
      testID="daily-quote-card"
      className="rounded-[24px] p-5 bg-background-0 border border-outline-200"
      style={{
        borderLeftWidth: 3.5,
        borderLeftColor: palette.accent,
      }}
    >
      <HStack className="items-center justify-between mb-2.5">
        <HStack space="xs" className="items-center">
          <Feather size={13} color={palette.accent} strokeWidth={2} />
          <Text
            size="2xs"
            semibold
            style={{ color: palette.accent, letterSpacing: 1.4 }}
          >
            GÜNÜN ƏDƏBİ SÖZÜ
          </Text>
        </HStack>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Növbəti sitat"
          onPress={() => setOffset((n) => n + 1)}
          className="w-8 h-8 rounded-full bg-background-100 items-center justify-center active:opacity-70"
        >
          <RefreshCw size={13} color={palette.textMuted} strokeWidth={2} />
        </Pressable>
      </HStack>

      <Text
        style={{
          fontFamily: SERIF_FONT,
          fontStyle: 'italic',
          fontSize: 16,
          lineHeight: 24,
          color: palette.text,
        }}
      >
        “{quote.text}”
      </Text>

      <VStack className="mt-3">
        <Text size="xs" semibold className="text-typography-950">
          — {quote.author}
        </Text>
        <Text size="2xs" muted>
          {quote.work}
        </Text>
      </VStack>
    </Box>
  );
}
