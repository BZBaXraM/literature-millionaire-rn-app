import * as WebBrowser from 'expo-web-browser';
import type { BrowserAuthPort } from '@domain/ports/browserAuth';

export function createExpoBrowserAuth(): BrowserAuthPort {
  return {
    async openConfirmUrl(url: string): Promise<void> {
      await WebBrowser.openBrowserAsync(url);
    },
  };
}
