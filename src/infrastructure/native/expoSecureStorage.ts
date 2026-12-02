import * as SecureStore from 'expo-secure-store';
import type { SecureStoragePort } from '@domain/ports/secureStorage';

export function createExpoSecureStorage(): SecureStoragePort {
  return {
    async getItem(key: string): Promise<string | null> {
      try {
        return await SecureStore.getItemAsync(key);
      } catch {
        return null;
      }
    },

    async setItem(key: string, value: string): Promise<void> {
      try {
        await SecureStore.setItemAsync(key, value);
      } catch {
        // Ignore on unsupported simulators/platforms; caller retains in-memory state.
      }
    },

    async deleteItem(key: string): Promise<void> {
      try {
        await SecureStore.deleteItemAsync(key);
      } catch {
        // Ignore deletion errors on unsupported simulators/platforms.
      }
    },
  };
}
