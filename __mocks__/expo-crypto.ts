// Jest uses this file instead of expo-crypto in every test (Decision 24). Tests run in Node, without the
// app's native code, so Node's own crypto makes the UUIDs.
export function randomUUID(): string {
  return globalThis.crypto.randomUUID();
}
