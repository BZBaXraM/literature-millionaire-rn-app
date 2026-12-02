import { AxiosError, type AxiosAdapter, type InternalAxiosRequestConfig } from 'axios';
import { createApiClient } from '@infrastructure/http/apiClient';

describe('createApiClient fallback', () => {
  it('falls back to secondary URL on network error and remembers working baseURL', async () => {
    const requestedBaseUrls: (string | undefined)[] = [];

    const adapter: AxiosAdapter = async (config: InternalAxiosRequestConfig) => {
      requestedBaseUrls.push(config.baseURL);

      if (config.baseURL === 'http://localhost:5169') {
        throw new AxiosError('Network Error', 'ERR_NETWORK', config);
      }

      return {
        data: { ok: true },
        status: 200,
        statusText: 'OK',
        headers: {},
        config,
      };
    };

    const client = createApiClient('http://localhost:5169', ['https://book.qrlog.az']);
    client.defaults.adapter = adapter;

    const first = await client.get('/api/campaigns/available');
    expect(first.data).toEqual({ ok: true });
    expect(requestedBaseUrls).toEqual(['http://localhost:5169', 'https://book.qrlog.az']);

    const second = await client.get('/api/campaigns/available');
    expect(second.data).toEqual({ ok: true });
    expect(requestedBaseUrls).toEqual([
      'http://localhost:5169',
      'https://book.qrlog.az',
      'https://book.qrlog.az',
    ]);
  });

  it('does not fall back when primary server responds with an HTTP error', async () => {
    const requestedBaseUrls: (string | undefined)[] = [];

    const adapter: AxiosAdapter = async (config: InternalAxiosRequestConfig) => {
      requestedBaseUrls.push(config.baseURL);
      throw new AxiosError('Not Found', 'ERR_BAD_REQUEST', config, undefined, {
        data: { message: 'Not Found' },
        status: 404,
        statusText: 'Not Found',
        headers: {},
        config,
      });
    };

    const client = createApiClient('http://localhost:5169', ['https://book.qrlog.az']);
    client.defaults.adapter = adapter;

    await expect(client.get('/api/missing')).rejects.toThrow('Not Found');
    expect(requestedBaseUrls).toEqual(['http://localhost:5169']);
  });
});
