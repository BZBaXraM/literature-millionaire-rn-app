import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useAuthStore } from '@application/stores/useAuthStore';
import type { CreateShopOrderInput } from '@domain/models/shop';
import type { PlayerAuthCredentials } from '@domain/ports/shopRepository';
import { useContainer } from '@infrastructure/di/container';

export const SHOP_PRODUCTS_QUERY_KEY = ['shop', 'products'] as const;
export const WALLET_QUERY_KEY = ['wallet', 'me'] as const;
export const MY_ORDERS_QUERY_KEY = ['shop', 'orders', 'me'] as const;

export function usePlayerCredentials(): PlayerAuthCredentials | null {
  const identity = useAuthStore((s) => s.identity);
  if (!identity) return null;
  if (identity.playerToken) {
    return { playerToken: identity.playerToken };
  }
  if (identity.method === 'email' && identity.signInTicket) {
    return { signInTicket: identity.signInTicket };
  }
  return null;
}

export function useShopProductsQuery() {
  const { shopRepo } = useContainer();
  return useQuery({
    queryKey: SHOP_PRODUCTS_QUERY_KEY,
    queryFn: ({ signal }) => shopRepo.getProducts(signal),
    staleTime: 60_000,
  });
}

export function useWalletQuery() {
  const { shopRepo } = useContainer();
  const auth = usePlayerCredentials();
  const setCoinBalance = useAuthStore((s) => s.setCoinBalance);

  return useQuery({
    queryKey: [...WALLET_QUERY_KEY, auth?.playerToken ?? auth?.signInTicket ?? 'guest'],
    enabled: auth !== null,
    queryFn: async ({ signal }) => {
      const wallet = await shopRepo.getWallet(auth!, signal);
      setCoinBalance(wallet.coinBalance);
      return wallet;
    },
    staleTime: 30_000,
  });
}

export function useMyOrdersQuery() {
  const { shopRepo } = useContainer();
  const auth = usePlayerCredentials();

  return useQuery({
    queryKey: [...MY_ORDERS_QUERY_KEY, auth?.playerToken ?? auth?.signInTicket ?? 'guest'],
    enabled: auth !== null,
    queryFn: ({ signal }) => shopRepo.getMyOrders(auth!, signal),
    staleTime: 30_000,
  });
}

export function useCreateShopOrderMutation() {
  const { shopRepo, haptics } = useContainer();
  const auth = usePlayerCredentials();
  const setCoinBalance = useAuthStore((s) => s.setCoinBalance);
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: CreateShopOrderInput) => {
      if (!auth) {
        throw new Error('Sifariş vermək üçün əvvəlcə daxil olun.');
      }
      return shopRepo.createOrder(input, auth);
    },
    onSuccess: (res) => {
      setCoinBalance(res.coinBalance);
      haptics.success();
      void queryClient.invalidateQueries({ queryKey: SHOP_PRODUCTS_QUERY_KEY });
      void queryClient.invalidateQueries({ queryKey: WALLET_QUERY_KEY });
      void queryClient.invalidateQueries({ queryKey: MY_ORDERS_QUERY_KEY });
    },
  });
}
