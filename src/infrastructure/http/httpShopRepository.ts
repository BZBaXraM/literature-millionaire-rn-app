import { isAxiosError, type AxiosInstance } from 'axios';
import type { PlayerAuthCredentials, ShopRepository } from '@domain/ports/shopRepository';
import {
  CreateShopOrderResultSchema,
  PlayerSessionSchema,
  ProblemDetailsSchema,
  ShopOrderListSchema,
  ShopProductListSchema,
  WalletSummarySchema,
} from './schemas';

export class ShopRequestError extends Error {
  constructor(
    message: string,
    public readonly code?: string,
    public readonly status?: number,
  ) {
    super(message);
    this.name = 'ShopRequestError';
  }
}

function buildAuthHeaders(auth: PlayerAuthCredentials): Record<string, string> {
  const headers: Record<string, string> = {};
  if (auth.playerToken) {
    headers.Authorization = `Bearer ${auth.playerToken}`;
  } else if (auth.signInTicket) {
    headers['X-Sign-In-Ticket'] = auth.signInTicket;
  }
  return headers;
}

function toShopError(err: unknown, fallback: string): ShopRequestError {
  if (isAxiosError(err) && err.response) {
    const parsed = ProblemDetailsSchema.safeParse(err.response.data);
    const detail = parsed.success ? parsed.data.detail : undefined;
    const code = parsed.success ? parsed.data.code : undefined;
    return new ShopRequestError(detail || fallback, code, err.response.status);
  }
  return new ShopRequestError(fallback);
}

export function createHttpShopRepository(client: AxiosInstance): ShopRepository {
  return {
    async createPlayerSession(input, signal) {
      try {
        const { data } = await client.post('/api/player/session', input, { signal });
        return PlayerSessionSchema.parse(data);
      } catch (err) {
        throw toShopError(err, 'Sessiya yaradılmadı.');
      }
    },

    async revokePlayerSession(playerToken) {
      try {
        await client.delete('/api/player/session', {
          headers: { Authorization: `Bearer ${playerToken}` },
        });
      } catch {
        // Best-effort cleanup on sign-out.
      }
    },

    async getWallet(auth, signal) {
      try {
        const { data } = await client.get('/api/wallet/me', {
          headers: buildAuthHeaders(auth),
          signal,
        });
        return WalletSummarySchema.parse(data);
      } catch (err) {
        throw toShopError(err, 'Balans yüklənmədi.');
      }
    },

    async getProducts(signal) {
      try {
        const { data } = await client.get('/api/shop/products', { signal });
        return ShopProductListSchema.parse(data);
      } catch (err) {
        throw toShopError(err, 'Mağaza məhsulları yüklənmədi.');
      }
    },

    async getMyOrders(auth, signal) {
      try {
        const { data } = await client.get('/api/shop/orders/me', {
          headers: buildAuthHeaders(auth),
          signal,
        });
        return ShopOrderListSchema.parse(data);
      } catch (err) {
        throw toShopError(err, 'Sifarişlər yüklənmədi.');
      }
    },

    async createOrder(input, auth) {
      try {
        const { data } = await client.post('/api/shop/orders', input, {
          headers: buildAuthHeaders(auth),
        });
        return CreateShopOrderResultSchema.parse(data);
      } catch (err) {
        throw toShopError(err, 'Sifariş yerinə yetirilmədi.');
      }
    },
  };
}
