import type { SecureStoreOptions } from 'expo-secure-store';

// Jest uses this file instead of expo-secure-store in every test (Decision 24). It has the functions the
// services use, and keeps the values in memory. Like the real package, it refuses a key with characters
// other than letters, digits, ".", "-" and "_", and a value that isn't text.

const values = new Map<string, string>();

// Settings for when an entry can be read; here they only need to differ from each other.
export const WHEN_UNLOCKED = 5;
export const WHEN_UNLOCKED_THIS_DEVICE_ONLY = 6;

function checkKey(key: string): void {
  if (!/^[\w.-]+$/.test(key)) {
    throw new Error(
      'Invalid key provided to SecureStore. Keys must not be empty and contain only alphanumeric characters, ".", "-", and "_".',
    );
  }
}

export const getItemAsync = jest.fn(
  async (key: string, options?: SecureStoreOptions): Promise<string | null> => {
    checkKey(key);
    return values.get(key) ?? null;
  },
);

export const setItemAsync = jest.fn(
  async (key: string, value: string, options?: SecureStoreOptions): Promise<void> => {
    checkKey(key);
    if (typeof value !== 'string') {
      throw new Error('Invalid value provided to SecureStore. Values must be strings.');
    }
    values.set(key, value);
  },
);

export const deleteItemAsync = jest.fn(
  async (key: string, options?: SecureStoreOptions): Promise<void> => {
    checkKey(key);
    values.delete(key);
  },
);

// For the tests only: jest.setup.ts gives each test an empty store, without the calls of the test before.
export function resetStore(): void {
  values.clear();
  getItemAsync.mockClear();
  setItemAsync.mockClear();
  deleteItemAsync.mockClear();
}
