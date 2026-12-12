import React from 'react';
import { BookMarked, Coins, Gift, PenTool, Shirt } from 'lucide-react-native';
import type { ShopProduct } from '@domain/models/shop';
import { AppImage } from '@shared/components/AppImage';
import { useAppPalette } from '@shared/theme/useAppPalette';
import { SERIF_FONT } from '@shared/theme/tokens';
import { Box, Center, HStack, Pressable, Text, VStack } from '@shared/ui';

interface ProductCardProps {
  product: ShopProduct;
  balance: number | null;
  isSignedIn: boolean;
  onPress: (product: ShopProduct) => void;
}

function CategoryGlyph({ category, color }: { category: string; color: string }) {
  const lower = category.toLowerCase();
  if (lower.includes('geyim') || lower.includes('mayka')) {
    return <Shirt size={28} color={color} strokeWidth={1.6} />;
  }
  if (lower.includes('dəftər') || lower.includes('qələm')) {
    return <PenTool size={26} color={color} strokeWidth={1.6} />;
  }
  if (lower.includes('kitab')) {
    return <BookMarked size={26} color={color} strokeWidth={1.6} />;
  }
  return <Gift size={26} color={color} strokeWidth={1.6} />;
}

export function ProductCard({ product, balance, isSignedIn, onPress }: ProductCardProps) {
  const palette = useAppPalette();
  const canAfford = !isSignedIn || (balance ?? 0) >= product.priceCoins;
  const disabled = !product.inStock;

  return (
    <Pressable
      testID={`shop-product-card-${product.id}`}
      accessibilityRole="button"
      accessibilityLabel={`${product.name}, ${product.priceCoins} koin`}
      disabled={disabled}
      onPress={() => onPress(product)}
      className={`flex-1 rounded-[18px] bg-background-0 border border-outline-100 overflow-hidden active:opacity-85 ${
        disabled ? 'opacity-55' : ''
      }`}
    >
      <Box
        className="h-[132px] w-full items-center justify-center relative"
        style={{ backgroundColor: palette.surfaceMuted }}
      >
        {product.imageUrl ? (
          <AppImage
            relativeUrl={product.imageUrl}
            alt={product.name}
            contentFit="cover"
            style={{ width: '100%', height: 132 }}
            fallbackStyle={{ width: '100%', height: 132 }}
            fallbackLabel={product.name}
          />
        ) : (
          <Center className="w-14 h-14 rounded-full" style={{ backgroundColor: palette.accentSoft }}>
            <CategoryGlyph category={product.category} color={palette.accent} />
          </Center>
        )}

        <HStack
          space="xs"
          className="absolute top-2.5 right-2.5 items-center rounded-full px-2.5 py-1"
          style={{ backgroundColor: 'rgba(18, 38, 32, 0.92)' }}
        >
          <Coins size={11} color="#EAC878" strokeWidth={2.2} />
          <Text size="xs" semibold style={{ color: '#EAC878', fontVariant: ['tabular-nums'] }}>
            {product.priceCoins}
          </Text>
        </HStack>
      </Box>

      <VStack space="xs" className="p-3 flex-1 justify-between">
        <VStack space="xs">
          <Text size="2xs" semibold style={{ color: palette.accent, letterSpacing: 0.7 }}>
            {product.category.toUpperCase()}
          </Text>
          <Text
            size="sm"
            semibold
            className="text-typography-950 leading-5"
            style={{ fontFamily: SERIF_FONT }}
            numberOfLines={2}
          >
            {product.name}
          </Text>
        </VStack>

        <VStack space="xs" className="pt-2">
          <Text size="2xs" muted numberOfLines={1}>
            {product.stockQuantity === null
              ? 'Mövcuddur'
              : product.stockQuantity > 0
                ? `Qalıq: ${product.stockQuantity} ədəd`
                : 'Bitib'}
            {product.requiresSize && product.availableSizes.length > 0
              ? ` · ${product.availableSizes.join('/')}`
              : ''}
          </Text>

          <Box
            className="rounded-[10px] py-2 items-center"
            style={{
              backgroundColor:
                disabled || (isSignedIn && !canAfford)
                  ? palette.surfaceMuted
                  : palette.primary,
            }}
          >
            <Text
              size="xs"
              semibold
              style={{
                color:
                  disabled || (isSignedIn && !canAfford)
                    ? palette.textMuted
                    : palette.onPrimary,
              }}
            >
              {disabled
                ? 'Bitib'
                : !isSignedIn
                  ? 'Daxil ol'
                  : !canAfford
                    ? `${product.priceCoins - (balance ?? 0)} koin çatmır`
                    : 'Əldə et'}
            </Text>
          </Box>
        </VStack>
      </VStack>
    </Pressable>
  );
}
