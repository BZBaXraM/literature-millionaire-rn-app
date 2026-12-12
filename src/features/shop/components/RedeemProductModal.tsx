import React, { useEffect, useState } from 'react';
import { Modal, ScrollView } from 'react-native';
import { AlertCircle, CheckCircle2, Coins, Minus, Plus, X } from 'lucide-react-native';
import type { ShopOrder, ShopProduct } from '@domain/models/shop';
import { AppButton } from '@shared/components/AppButton';
import { useAppPalette } from '@shared/theme/useAppPalette';
import { SERIF_FONT } from '@shared/theme/tokens';
import {
  Alert,
  AlertText,
  Box,
  Heading,
  HStack,
  Input,
  InputField,
  Pressable,
  Text,
  VStack,
} from '@shared/ui';

interface RedeemProductModalProps {
  product: ShopProduct | null;
  balance: number;
  submitting: boolean;
  error: string | null;
  receipt: ShopOrder | null;
  onClose: () => void;
  onConfirm: (payload: {
    productId: number;
    quantity: number;
    selectedSize: string | null;
    note: string | null;
  }) => void;
}

export function RedeemProductModal({
  product,
  balance,
  submitting,
  error,
  receipt,
  onClose,
  onConfirm,
}: RedeemProductModalProps) {
  const palette = useAppPalette();
  const [size, setSize] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [note, setNote] = useState('');

  useEffect(() => {
    if (product) {
      setSize(product.requiresSize ? product.availableSizes[0] ?? '' : '');
      setQuantity(1);
      setNote('');
    }
  }, [product]);

  const visible = product !== null || receipt !== null;
  const totalCoins = product ? product.priceCoins * quantity : 0;
  const maxQty = product ? Math.min(10, product.stockQuantity ?? 10) : 1;
  const insufficient = totalCoins > balance;

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Box
        className="flex-1 justify-end"
        style={{ backgroundColor: 'rgba(5, 10, 12, 0.72)' }}
      >
        <Box
          className="rounded-t-[28px] px-5 pt-3 pb-8 border-t"
          style={{
            backgroundColor: palette.surface,
            borderColor: palette.border,
            maxHeight: '86%',
          }}
        >
          <Box
            className="w-10 h-1 rounded-full self-center mb-4"
            style={{ backgroundColor: palette.borderStrong }}
          />
          <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
            {receipt ? (
              <VStack space="md" className="items-center py-3" testID="shop-receipt-modal">
                <Box
                  className="w-14 h-14 rounded-full items-center justify-center"
                  style={{ backgroundColor: palette.successSoft }}
                >
                  <CheckCircle2 size={30} color={palette.success} strokeWidth={2} />
                </Box>
                <Text size="xs" semibold style={{ color: palette.success, letterSpacing: 1.3 }}>
                  SİFARİŞ QƏBUL OLUNDU
                </Text>
                <Heading
                  size="lg"
                  className="text-center text-typography-950"
                  style={{ fontFamily: SERIF_FONT }}
                >
                  {receipt.productName}
                </Heading>
                <Text size="sm" muted className="text-center leading-5">
                  Hədiyyənizi təhvil almaq üçün bu kodu kitabxana əməkdaşına göstərin:
                </Text>

                <Box
                  className="w-full rounded-[20px] py-4 px-5 items-center border"
                  style={{
                    backgroundColor: palette.accentSoft,
                    borderColor: palette.accent,
                  }}
                >
                  <Text
                    testID="shop-receipt-code"
                    className="text-3xl font-bold tracking-widest"
                    style={{ color: palette.accent, fontVariant: ['tabular-nums'] }}
                  >
                    {receipt.orderCode}
                  </Text>
                  <Text size="xs" muted className="mt-1">
                    {receipt.selectedSize ? `Ölçü: ${receipt.selectedSize} · ` : ''}
                    Miqdar: {receipt.quantity} · -{receipt.totalCoins} koin
                  </Text>
                </Box>

                <AppButton title="Bağla" variant="primary" className="w-full mt-2" onPress={onClose} />
              </VStack>
            ) : product ? (
              <VStack space="md" testID="shop-redeem-modal">
                <HStack className="items-start justify-between gap-3">
                  <VStack className="flex-1 gap-0.5">
                    <Text size="2xs" semibold style={{ color: palette.accent, letterSpacing: 1.2 }}>
                      {product.category.toUpperCase()}
                    </Text>
                    <Heading
                      size="lg"
                      className="text-typography-950"
                      style={{ fontFamily: SERIF_FONT }}
                    >
                      {product.name}
                    </Heading>
                  </VStack>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Bağla"
                    onPress={onClose}
                    className="w-11 h-11 rounded-full bg-background-100 items-center justify-center"
                  >
                    <X size={18} color={palette.text} />
                  </Pressable>
                </HStack>

                {product.description ? (
                  <Text size="sm" muted className="leading-5">
                    {product.description}
                  </Text>
                ) : null}

                {product.requiresSize && product.availableSizes.length > 0 ? (
                  <VStack space="xs">
                    <Text size="xs" semibold muted>
                      Ölçü seçin
                    </Text>
                    <HStack space="xs" className="flex-wrap">
                      {product.availableSizes.map((s) => {
                        const active = size === s;
                        return (
                          <Pressable
                            key={s}
                            accessibilityRole="button"
                            accessibilityLabel={`Ölçü ${s}`}
                            accessibilityState={{ selected: active }}
                            onPress={() => setSize(s)}
                            className="min-w-[48px] min-h-[44px] px-4 rounded-full items-center justify-center border"
                            style={{
                              backgroundColor: active ? palette.accent : palette.surfaceMuted,
                              borderColor: active ? palette.accent : palette.border,
                            }}
                          >
                            <Text
                              size="sm"
                              semibold
                              style={{ color: active ? '#14110A' : palette.text }}
                            >
                              {s}
                            </Text>
                          </Pressable>
                        );
                      })}
                    </HStack>
                  </VStack>
                ) : null}

                <HStack className="items-center justify-between">
                  <Text size="sm" semibold className="text-typography-950">
                    Miqdar
                  </Text>
                  <HStack space="sm" className="items-center">
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel="Miqdarı azalt"
                      onPress={() => setQuantity((q) => Math.max(1, q - 1))}
                      className="w-11 h-11 rounded-full bg-background-100 items-center justify-center"
                    >
                      <Minus size={16} color={palette.text} />
                    </Pressable>
                    <Text
                      size="md"
                      semibold
                      className="min-w-[28px] text-center text-typography-950"
                      style={{ fontVariant: ['tabular-nums'] }}
                    >
                      {quantity}
                    </Text>
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel="Miqdarı artır"
                      onPress={() => setQuantity((q) => Math.min(maxQty, q + 1))}
                      className="w-11 h-11 rounded-full bg-background-100 items-center justify-center"
                    >
                      <Plus size={16} color={palette.text} />
                    </Pressable>
                  </HStack>
                </HStack>

                <VStack space="xs">
                  <Text size="xs" semibold muted>
                    Əlavə qeyd (istəyə bağlı)
                  </Text>
                  <Input>
                    <InputField
                      placeholder="Məs: rəng və ya əlavə istək"
                      value={note}
                      onChangeText={setNote}
                      maxLength={300}
                    />
                  </Input>
                </VStack>

                <Box
                  className="rounded-[18px] p-4 border gap-2"
                  style={{ backgroundColor: palette.surfaceMuted, borderColor: palette.border }}
                >
                  <HStack className="items-center justify-between">
                    <Text size="xs" muted>
                      Cəmi məbləğ
                    </Text>
                    <HStack space="xs" className="items-center">
                      <Coins size={14} color={palette.accent} />
                      <Text size="md" semibold style={{ color: palette.accent }}>
                        {totalCoins} koin
                      </Text>
                    </HStack>
                  </HStack>
                  <HStack className="items-center justify-between">
                    <Text size="xs" muted>
                      Sifarişdən sonra qalıq
                    </Text>
                    <Text
                      size="sm"
                      semibold
                      style={{ color: insufficient ? palette.error : palette.text }}
                    >
                      {balance - totalCoins} koin
                    </Text>
                  </HStack>
                </Box>

                {error ? (
                  <Alert action="error">
                    <AlertCircle size={18} color={palette.error} />
                    <AlertText>{error}</AlertText>
                  </Alert>
                ) : null}

                <HStack space="sm" className="pt-1">
                  <AppButton
                    title="Ləğv et"
                    variant="secondary"
                    className="flex-1"
                    onPress={onClose}
                  />
                  <AppButton
                    testID="shop-confirm-order-btn"
                    title={submitting ? 'Göndərilir…' : 'Təsdiqlə'}
                    variant="primary"
                    className="flex-1"
                    disabled={submitting || insufficient}
                    onPress={() =>
                      onConfirm({
                        productId: product.id,
                        quantity,
                        selectedSize: product.requiresSize ? size : null,
                        note: note.trim() || null,
                      })
                    }
                  />
                </HStack>
              </VStack>
            ) : null}
          </ScrollView>
        </Box>
      </Box>
    </Modal>
  );
}
