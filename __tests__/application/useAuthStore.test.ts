import { AUTH_IDENTITY_STORAGE_KEY, useAuthStore } from '@application/stores/useAuthStore';
import type { AuthRepository } from '@domain/ports/authRepository';
import type { SecureStoragePort } from '@domain/ports/secureStorage';

function createMemoryStorage(): SecureStoragePort & { map: Map<string, string> } {
  const map = new Map<string, string>();
  return {
    map,
    getItem: jest.fn((key) => Promise.resolve(map.get(key) ?? null)),
    setItem: jest.fn((key, value) => {
      map.set(key, value);
      return Promise.resolve();
    }),
    deleteItem: jest.fn((key) => {
      map.delete(key);
      return Promise.resolve();
    }),
  };
}

describe('useAuthStore', () => {
  beforeEach(() => {
    useAuthStore.getState().resetForTests();
  });

  it('persists, hydrates, and signs out identity through SecureStoragePort', async () => {
    const storage = createMemoryStorage();
    const authRepo = { endQrLogin: jest.fn().mockResolvedValue(undefined) } as unknown as AuthRepository;

    await useAuthStore.getState().setIdentity(
      {
        method: 'email',
        fullName: 'Aysel Həsənova',
        email: 'aysel@mail.az',
        signInTicket: 'ticket-email-1',
      },
      storage,
    );

    expect(storage.map.has(AUTH_IDENTITY_STORAGE_KEY)).toBe(true);
    expect(useAuthStore.getState().lastEmail).toEqual({
      fullName: 'Aysel Həsənova',
      email: 'aysel@mail.az',
    });

    useAuthStore.getState().resetForTests();
    await useAuthStore.getState().hydrate(storage);
    expect(useAuthStore.getState().hydrated).toBe(true);
    expect(useAuthStore.getState().identity).toEqual({
      method: 'email',
      fullName: 'Aysel Həsənova',
      email: 'aysel@mail.az',
      signInTicket: 'ticket-email-1',
    });

    await useAuthStore.getState().signOut(storage, authRepo);
    expect(useAuthStore.getState().identity).toBeNull();
    expect(storage.map.has(AUTH_IDENTITY_STORAGE_KEY)).toBe(false);
    expect(authRepo.endQrLogin).toHaveBeenCalledTimes(1);
  });

  it('handles corrupted storage JSON gracefully during hydration', async () => {
    const storage = createMemoryStorage();
    storage.map.set(AUTH_IDENTITY_STORAGE_KEY, '{bad-json');

    await useAuthStore.getState().hydrate(storage);
    expect(useAuthStore.getState().hydrated).toBe(true);
    expect(useAuthStore.getState().identity).toBeNull();
  });
});
