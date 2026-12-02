import axios, { type AxiosInstance, type InternalAxiosRequestConfig } from 'axios';

interface FallbackRequestConfig extends InternalAxiosRequestConfig {
  _fallbackTried?: boolean;
}

export function createApiClient(
  baseURL: string,
  fallbackBaseURLs: string[] = [],
): AxiosInstance {
  const candidates = [
    baseURL,
    ...fallbackBaseURLs
      .map((url) => url.trim().replace(/\/+$/, ''))
      .filter((url, idx, arr) => url.length > 0 && url !== baseURL && arr.indexOf(url) === idx),
  ];

  const client = axios.create({
    baseURL,
    timeout: 15_000,
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
    },
  });

  if (candidates.length > 1) {
    client.interceptors.response.use(
      (response) => {
        const succeededBaseUrl = response.config.baseURL;
        if (succeededBaseUrl && succeededBaseUrl !== client.defaults.baseURL) {
          client.defaults.baseURL = succeededBaseUrl;
        }
        return response;
      },
      async (error: unknown) => {
        if (
          !axios.isAxiosError(error) ||
          axios.isCancel(error) ||
          error.code === 'ERR_CANCELED' ||
          error.response
        ) {
          return Promise.reject(error);
        }

        const config = error.config as FallbackRequestConfig | undefined;
        if (!config || config.signal?.aborted) {
          return Promise.reject(error);
        }

        const currentBaseUrl = config.baseURL ?? client.defaults.baseURL ?? baseURL;
        const currentIndex = candidates.indexOf(currentBaseUrl);
        const nextBaseUrl =
          currentIndex >= 0 ? candidates[currentIndex + 1] : candidates[1];

        if (!nextBaseUrl) {
          return Promise.reject(error);
        }

        const retryConfig: FallbackRequestConfig = {
          ...config,
          baseURL: nextBaseUrl,
          _fallbackTried: true,
        };

        return client.request(retryConfig);
      },
    );
  }

  return client;
}
