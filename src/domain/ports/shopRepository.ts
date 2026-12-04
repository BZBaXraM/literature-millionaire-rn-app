import type {
  CreateShopOrderInput,
  CreateShopOrderResult,
  PlayerSession,
  ShopOrder,
  ShopProduct,
  WalletSummary,
} from '../models/shop';

export interface PlayerAuthCredentials {
  playerToken?: string | null;
  signInTicket?: string | null;
}

export interface ShopRepository {
  createPlayerSession(
    input: { signInTicket?: string; fullName?: string; phoneNumber?: string },
    signal?: AbortSignal,
  ): Promise<PlayerSession>;
  revokePlayerSession(playerToken: string): Promise<void>;
  getWallet(auth: PlayerAuthCredentials, signal?: AbortSignal): Promise<WalletSummary>;
  getProducts(signal?: AbortSignal): Promise<ShopProduct[]>;
  getMyOrders(auth: PlayerAuthCredentials, signal?: AbortSignal): Promise<ShopOrder[]>;
  createOrder(
    input: CreateShopOrderInput,
    auth: PlayerAuthCredentials,
  ): Promise<CreateShopOrderResult>;
}
