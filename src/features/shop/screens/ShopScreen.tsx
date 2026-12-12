import React, { useMemo, useState } from 'react';
import { FlatList, RefreshControl, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import {
  AlertCircle,
  Clock,
  Coins,
  LogIn,
  PackageCheck,
  ReceiptText,
  ShoppingBag,
} from 'lucide-react-native';
import { useAuthStore } from '@application/stores/useAuthStore';
import type { ShopOrder, ShopProduct } from '@domain/models/shop';
import { AppButton } from '@shared/components/AppButton';
import { AuraMeshCard } from '@shared/components/AuraMeshCard';
import { SafeScreen } from '@shared/components/SafeScreen';
import { SegmentedPill } from '@shared/components/SegmentedPill';
import { TopNavBar } from '@shared/components/TopNavBar';
import { useAppPalette } from '@shared/theme/useAppPalette';
import { SERIF_FONT } from '@shared/theme/tokens';
import {
  Badge,
  BadgeText,
  Box,
  Card,
  Center,
  Heading,
  HStack,
  Pressable,
  Spinner,
  Text,
  VStack,
} from '@shared/ui';
import { ProductCard } from '../components/ProductCard';
import { RedeemProductModal } from '../components/RedeemProductModal';
import {
  useCreateShopOrderMutation,
  useMyOrdersQuery,
  useShopProductsQuery,
  useWalletQuery,
} from '../hooks/useShopQueries';

type ShopTab = 'catalog' | 'orders' | 'history';

export function ShopScreen() {
  const router = useRouter();
  const palette = useAppPalette();
  const identity = useAuthStore((s) => s.identity);
  const storedBalance = useAuthStore((s) => s.coinBalance);

  const [tab, setTab] = useState<ShopTab>('catalog');
  const [category, setCategory] = useState('Hamısı');
  const [selectedProduct, setSelectedProduct] = useState<ShopProduct | null>(null);
  const [receipt, setReceipt] = useState<ShopOrder | null>(null);
  const [orderError, setOrderError] = useState<string | null>(null);

  const productsQuery = useShopProductsQuery();
  const walletQuery = useWalletQuery();
  const ordersQuery = useMyOrdersQuery();
  const createOrder = useCreateShopOrderMutation();

  const products = useMemo(() => productsQuery.data ?? [], [productsQuery.data]);
  const orders = useMemo(() => ordersQuery.data ?? [], [ordersQuery.data]);
  const transactions = useMemo(
    () => walletQuery.data?.recentTransactions ?? [],
    [walletQuery.data?.recentTransactions],
  );
  const balance = walletQuery.data?.coinBalance ?? storedBalance ?? 0;

  const categories = useMemo(() => {
    const unique = Array.from(new Set(products.map((p) => p.category).filter(Boolean)));
    return ['Hamısı', ...unique];
  }, [products]);

  const visibleProducts = useMemo(
    () => (category === 'Hamısı' ? products : products.filter((p) => p.category === category)),
    [products, category],
  );

  const isRefreshing =
    productsQuery.isRefetching || walletQuery.isRefetching || ordersQuery.isRefetching;

  const handleRefresh = () => {
    void productsQuery.refetch();
    if (identity) {
      void walletQuery.refetch();
      void ordersQuery.refetch();
    }
  };

  const handleSelectProduct = (product: ShopProduct) => {
    if (!identity) {
      router.push('/auth');
      return;
    }
    setOrderError(null);
    setReceipt(null);
    setSelectedProduct(product);
  };

  const handleConfirmOrder = async (payload: {
    productId: number;
    quantity: number;
    selectedSize: string | null;
    note: string | null;
  }) => {
    setOrderError(null);
    try {
      const res = await createOrder.mutateAsync(payload);
      setSelectedProduct(null);
      setReceipt(res.order);
    } catch (err) {
      setOrderError(
        err instanceof Error ? err.message : 'Sifariş yerinə yetirilmədi. Yenidən cəhd edin.',
      );
    }
  };

  const header = (
    <VStack space="md" className="pb-4">
      <AuraMeshCard variant="gold" testID="shop-wallet-card" className="py-5 px-5">
        <HStack className="items-center justify-between gap-3">
          <VStack space="xs" className="flex-1">
            <Text size="2xs" semibold style={{ color: '#EAC878', letterSpacing: 1.2 }}>
              KOİN BALANSI
            </Text>
            <HStack space="xs" className="items-baseline">
              <Text
                className="text-3xl font-bold"
                style={{ color: '#FFFFFF', fontVariant: ['tabular-nums'] }}
              >
                {identity ? balance : '—'}
              </Text>
              <Text size="sm" semibold style={{ color: '#EAC878' }}>
                koin
              </Text>
            </HStack>
            <Text size="xs" style={{ color: 'rgba(245, 244, 240, 0.86)' }}>
              {identity
                ? 'Yarışlarda qazandığınız koinlərlə hədiyyə seçin'
                : 'Balansınızı görmək və hədiyyə almaq üçün daxil olun'}
            </Text>
          </VStack>

          <Center
            className="w-12 h-12 rounded-full"
            style={{ backgroundColor: 'rgba(234, 200, 120, 0.14)' }}
          >
            <Coins size={24} color="#EAC878" strokeWidth={1.8} />
          </Center>
        </HStack>

        {!identity ? (
          <Pressable
            accessibilityRole="button"
            onPress={() => router.push('/auth')}
            className="mt-4 h-11 rounded-[12px] flex-row items-center justify-center gap-2 active:opacity-85"
            style={{ backgroundColor: '#EAC878' }}
          >
            <LogIn size={15} color="#1E1810" strokeWidth={2.1} />
            <Text size="sm" semibold style={{ color: '#1E1810' }}>
              Daxil ol
            </Text>
          </Pressable>
        ) : null}
      </AuraMeshCard>

      <SegmentedPill<ShopTab>
        value={tab}
        onChange={setTab}
        options={[
          { id: 'catalog', label: 'Məhsullar' },
          { id: 'orders', label: `Sifarişlər (${orders.length})` },
          { id: 'history', label: 'Tarixçə' },
        ]}
      />

      {tab === 'catalog' && categories.length > 2 ? (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ gap: 8 }}
        >
          {categories.map((cat) => {
            const active = category === cat;
            return (
              <Pressable
                key={cat}
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
                onPress={() => setCategory(cat)}
                className="rounded-full px-3.5 h-9 justify-center border active:opacity-80"
                style={{
                  backgroundColor: active ? palette.primary : palette.surface,
                  borderColor: active ? palette.primary : palette.border,
                }}
              >
                <Text
                  size="xs"
                  semibold
                  style={{ color: active ? palette.onPrimary : palette.textSecondary }}
                >
                  {cat}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      ) : null}
    </VStack>
  );

  return (
    <SafeScreen edges={['top']} className="px-5">
      <TopNavBar title="Mağaza" />

      {tab === 'catalog' ? (
        <FlatList
          data={visibleProducts}
          keyExtractor={(item) => String(item.id)}
          numColumns={2}
          columnWrapperStyle={{ gap: 12 }}
          ItemSeparatorComponent={() => <Box className="h-3" />}
          ListHeaderComponent={header}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 32 }}
          refreshControl={
            <RefreshControl
              refreshing={isRefreshing}
              onRefresh={handleRefresh}
              tintColor={palette.accent}
            />
          }
          renderItem={({ item }) => (
            <ProductCard
              product={item}
              balance={identity ? balance : null}
              isSignedIn={Boolean(identity)}
              onPress={handleSelectProduct}
            />
          )}
          ListEmptyComponent={
            productsQuery.isLoading ? (
              <Card className="items-center py-12 gap-3">
                <Spinner size="large" />
                <Text size="sm" muted>
                  Mağaza məhsulları yüklənir…
                </Text>
              </Card>
            ) : productsQuery.isError ? (
              <Card className="items-center py-10 gap-3">
                <AlertCircle size={24} color={palette.error} />
                <Heading size="sm">Məhsullar yüklənmədi</Heading>
                <AppButton title="Yenidən yoxla" variant="secondary" onPress={handleRefresh} />
              </Card>
            ) : (
              <Card className="items-center py-10 gap-2">
                <ShoppingBag size={24} color={palette.textMuted} />
                <Text size="sm" muted>
                  Bu kateqoriyada məhsul yoxdur.
                </Text>
              </Card>
            )
          }
        />
      ) : (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 32, gap: 10 }}
          refreshControl={
            <RefreshControl
              refreshing={isRefreshing}
              onRefresh={handleRefresh}
              tintColor={palette.accent}
            />
          }
        >
          {header}

          {!identity ? (
            <Card className="items-center py-10 gap-3">
              <Text size="sm" muted className="text-center">
                Sifarişlərinizi və koin tarixçənizi görmək üçün daxil olun.
              </Text>
              <AppButton title="Daxil ol" variant="primary" onPress={() => router.push('/auth')} />
            </Card>
          ) : tab === 'orders' ? (
            orders.length === 0 ? (
              <Card className="items-center py-10 gap-2">
                <PackageCheck size={24} color={palette.textMuted} />
                <Text size="sm" muted>
                  Hələ sifarişiniz yoxdur.
                </Text>
              </Card>
            ) : (
              orders.map((order) => (
                <Card key={order.id} variant="elevated" size="md" className="gap-2.5">
                  <HStack className="items-center justify-between">
                    <Box
                      className="rounded-lg px-2.5 py-1 border"
                      style={{ backgroundColor: palette.accentSoft, borderColor: palette.accent }}
                    >
                      <Text size="xs" semibold style={{ color: palette.accent }}>
                        {order.orderCode}
                      </Text>
                    </Box>
                    <Badge
                      action={
                        order.status === 'fulfilled'
                          ? 'success'
                          : order.status === 'cancelled'
                            ? 'error'
                            : 'warning'
                      }
                      variant="outline"
                      size="sm"
                    >
                      <BadgeText>
                        {order.status === 'fulfilled'
                          ? 'Təhvil verilib'
                          : order.status === 'cancelled'
                            ? 'Ləğv edilib'
                            : 'Gözləyir'}
                      </BadgeText>
                    </Badge>
                  </HStack>

                  <HStack className="items-center justify-between gap-2">
                    <VStack className="flex-1">
                      <Text
                        size="md"
                        semibold
                        className="text-typography-950"
                        style={{ fontFamily: SERIF_FONT }}
                      >
                        {order.productName} {order.quantity > 1 ? `×${order.quantity}` : ''}
                      </Text>
                      <Text size="xs" muted>
                        {order.selectedSize ? `Ölçü: ${order.selectedSize} · ` : ''}
                        {order.createdAtUtc.slice(0, 10)}
                      </Text>
                    </VStack>
                    <Text
                      size="sm"
                      semibold
                      style={{ color: palette.accent, fontVariant: ['tabular-nums'] }}
                    >
                      -{order.totalCoins} koin
                    </Text>
                  </HStack>
                </Card>
              ))
            )
          ) : transactions.length === 0 ? (
            <Card className="items-center py-10 gap-2">
              <ReceiptText size={24} color={palette.textMuted} />
              <Text size="sm" muted>
                Hələ koin əməliyyatı yoxdur.
              </Text>
            </Card>
          ) : (
            transactions.map((tx) => (
              <Card key={tx.id} variant="elevated" size="sm">
                <HStack className="items-center justify-between gap-3">
                  <VStack className="flex-1 gap-0.5">
                    <Text size="sm" semibold className="text-typography-950">
                      {tx.description}
                    </Text>
                    <HStack space="xs" className="items-center">
                      <Clock size={11} color={palette.textMuted} />
                      <Text size="2xs" muted>
                        {tx.createdAtUtc.slice(0, 10)} · Qalıq: {tx.balanceAfter} koin
                      </Text>
                    </HStack>
                  </VStack>
                  <Text
                    size="sm"
                    semibold
                    style={{
                      color: tx.amount >= 0 ? palette.success : palette.error,
                      fontVariant: ['tabular-nums'],
                    }}
                  >
                    {tx.amount >= 0 ? `+${tx.amount}` : tx.amount}
                  </Text>
                </HStack>
              </Card>
            ))
          )}
        </ScrollView>
      )}

      <RedeemProductModal
        product={selectedProduct}
        balance={balance}
        submitting={createOrder.isPending}
        error={orderError}
        receipt={receipt}
        onClose={() => {
          setSelectedProduct(null);
          setReceipt(null);
          setOrderError(null);
        }}
        onConfirm={(payload) => void handleConfirmOrder(payload)}
      />
    </SafeScreen>
  );
}
