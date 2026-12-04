import { create } from 'zustand';
import type { SignInIdentity } from '@domain/models/auth';
import type { SecureStoragePort } from '@domain/ports/secureStorage';

export const AUTH_IDENTITY_STORAGE_KEY = 'kitabxana_signin_identity_v1';

interface LastEmailInput {
  fullName: string;
  email: string;
}

export interface AuthState {
  identity: SignInIdentity | null;
  hydrated: boolean;
  lastEmail: LastEmailInput;
  coinBalance: number | null;
  hydrate: (storage: SecureStoragePort) => Promise<void>;
  setIdentity: (identity: SignInIdentity, storage: SecureStoragePort) => Promise<void>;
  setCoinBalance: (balance: number | null) => void;
  setLastEmail: (fullName: string, email: string) => void;
  signOut: (storage: SecureStoragePort) => Promise<void>;
  resetForTests: () => void;
}

function parseStoredIdentity(raw: string | null): SignInIdentity | null {
  if (!raw) return null;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return null;
    const record = parsed as Record<string, unknown>;
    if (
      record.method === 'email' &&
      typeof record.fullName === 'string' &&
      typeof record.email === 'string' &&
      typeof record.signInTicket === 'string'
    ) {
      return {
        method: 'email',
        fullName: record.fullName,
        email: record.email,
        signInTicket: record.signInTicket,
        ...(typeof record.playerToken === 'string' ? { playerToken: record.playerToken } : {}),
      };
    }
    if (
      record.method === 'dev' &&
      typeof record.fullName === 'string' &&
      typeof record.phoneNumber === 'string'
    ) {
      return {
        method: 'dev',
        fullName: record.fullName,
        phoneNumber: record.phoneNumber,
        ...(typeof record.playerToken === 'string' ? { playerToken: record.playerToken } : {}),
      };
    }
    return null;
  } catch {
    return null;
  }
}

export const useAuthStore = create<AuthState>((set) => ({
  identity: null,
  hydrated: false,
  lastEmail: { fullName: '', email: '' },
  coinBalance: null,

  hydrate: async (storage) => {
    try {
      const raw = await storage.getItem(AUTH_IDENTITY_STORAGE_KEY);
      const identity = parseStoredIdentity(raw);
      set({
        identity,
        hydrated: true,
        lastEmail:
          identity?.method === 'email'
            ? { fullName: identity.fullName, email: identity.email }
            : { fullName: '', email: '' },
      });
    } catch {
      set({ identity: null, hydrated: true });
    }
  },

  setIdentity: async (identity, storage) => {
    set((state) => ({
      identity,
      hydrated: true,
      lastEmail:
        identity.method === 'email'
          ? { fullName: identity.fullName, email: identity.email }
          : state.lastEmail,
    }));
    try {
      await storage.setItem(AUTH_IDENTITY_STORAGE_KEY, JSON.stringify(identity));
    } catch {
      // Keep in-memory identity even if secure storage is unavailable on a simulator/device.
    }
  },

  setCoinBalance: (coinBalance) => {
    set({ coinBalance });
  },

  setLastEmail: (fullName, email) => {
    set({ lastEmail: { fullName, email } });
  },

  signOut: async (storage) => {
    set({ identity: null, coinBalance: null });
    try {
      await storage.deleteItem(AUTH_IDENTITY_STORAGE_KEY);
    } catch {
      // Ignore secure-store cleanup failures; in-memory state is already cleared.
    }
  },

  resetForTests: () => {
    set({
      identity: null,
      hydrated: false,
      lastEmail: { fullName: '', email: '' },
      coinBalance: null,
    });
  },
}));
