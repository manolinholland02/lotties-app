import * as SecureStore from 'expo-secure-store';

// The only code that talks to SecureStore (Decision 14). It keeps each value as JSON text under one of
// the keys below (Decision 24).

// Every key the services use, in one place, so withdrawing consent can delete what it has to. SecureStore
// only accepts letters, digits, ".", "-" and "_" in a key.
export const storageKeys = {
  // The consent history: one entry per record, consent.0 being the first choice, and a counter.
  consentCount: 'consent.count',
  consentRecord: (index: number) => `consent.${index}`,
  // Saved by the onboarding answers and periods services (#14).
  onboardingAnswers: 'onboarding',
  periods: 'periods',
};

// Some iOS versions refuse values above about 2048 bytes (the SecureStore docs for SDK 58), so this helper
// refuses them on every phone: a value that is too big then fails in the tests, not on someone's iPhone.
export const maxValueBytes = 2048;

// For this phone only, so an iPhone backup can't move the data to another phone (Decision 24). A save
// without this option would keep the setting the entry already had, so every save passes it.
const saveOptions: SecureStore.SecureStoreOptions = {
  keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
};

// The value saved under key, or null if there is none. Only writeJson saves values, so the type is the
// one the value was saved with.
export async function readJson<T>(key: string): Promise<T | null> {
  const text = await SecureStore.getItemAsync(key);
  return text === null ? null : (JSON.parse(text) as T);
}

export async function writeJson(key: string, value: unknown): Promise<void> {
  const text = JSON.stringify(value);
  const bytes = new TextEncoder().encode(text).length;
  if (bytes > maxValueBytes) {
    // The message names the key, never the value, which can be health data.
    throw new Error(
      `The value for ${key} is ${bytes} bytes, more than the ${maxValueBytes} SecureStore can take`,
    );
  }
  await SecureStore.setItemAsync(key, text, saveOptions);
}

export async function remove(key: string): Promise<void> {
  await SecureStore.deleteItemAsync(key);
}

// Saves run one at a time, in the order they were asked for, so the steps of two saves can't mix: a
// double tap can't lose a consent record, and nothing can be saved between a withdrawal and its
// deletion. A save that fails doesn't stop the ones after it. A save must not call oneAtATime itself,
// because it would wait for itself.
let lastSave: Promise<unknown> = Promise.resolve();

export function oneAtATime<T>(save: () => Promise<T>): Promise<T> {
  const result = lastSave.then(() => save());
  lastSave = result.catch(() => undefined);
  return result;
}
