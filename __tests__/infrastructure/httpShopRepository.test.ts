import axios from 'axios';
import { createHttpShopRepository } from '@infrastructure/http/httpShopRepository';

describe('httpShopRepository', () => {
  it('parses active products, wallet summary, and creates orders with bearer auth', async () => {
    const adapter = jest.fn(async (config) => {
      if (config.url === '/api/shop/products') {
        return {
          status: 200,
          statusText: 'OK',
          headers: {},
          config,
          data: [
            {
              id: 1,
              name: 'Kitabxana 2.0 Maykası',
              description: 'Pambıq mayka',
              category: 'Geyim',
              priceCoins: 120,
              stockQuantity: 10,
              inStock: true,
              imageUrl: null,
              requiresSize: true,
              availableSizes: ['S', 'M', 'L'],
              displayOrder: 10,
            },
          ],
        };
      }
      if (config.url === '/api/wallet/me') {
        expect(config.headers?.Authorization).toBe('Bearer tok-123');
        return {
          status: 200,
          statusText: 'OK',
          headers: {},
          config,
          data: {
            participantId: 7,
            fullName: 'Leyla',
            coinBalance: 150,
            recentTransactions: [],
          },
        };
      }
      if (config.url === '/api/shop/orders' && config.method === 'post') {
        return {
          status: 201,
          statusText: 'Created',
          headers: {},
          config,
          data: {
            coinBalance: 30,
            order: {
              id: 9,
              orderCode: 'KTB-ABC123',
              productId: 1,
              productName: 'Kitabxana 2.0 Maykası',
              productImageUrl: null,
              quantity: 1,
              unitPriceCoins: 120,
              totalCoins: 120,
              selectedSize: 'M',
              note: null,
              status: 'pending',
              createdAtUtc: '2026-12-04T18:00:00Z',
              resolvedAtUtc: null,
            },
          },
        };
      }
      throw new Error(`Unexpected request: ${config.url}`);
    });

    const client = axios.create({ adapter });
    const repo = createHttpShopRepository(client);

    const products = await repo.getProducts();
    expect(products).toHaveLength(1);
    expect(products[0]?.availableSizes).toEqual(['S', 'M', 'L']);

    const wallet = await repo.getWallet({ playerToken: 'tok-123' });
    expect(wallet.coinBalance).toBe(150);

    const created = await repo.createOrder(
      { productId: 1, quantity: 1, selectedSize: 'M' },
      { playerToken: 'tok-123' },
    );
    expect(created.coinBalance).toBe(30);
    expect(created.order.orderCode).toBe('KTB-ABC123');
  });
});
