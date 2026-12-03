import { nl } from './nl';

type Values = Record<string, string | number>;

// Returns a t() for one set of texts. t(key) returns the text for that key, and t(key, values) also
// fills in each {name} placeholder with values.name. The key's type is the list of keys in the texts,
// so a key that doesn't exist is a TypeScript error.
export function createTranslator<Texts extends Record<string, string>>(texts: Texts) {
  return function t(key: keyof Texts & string, values: Values = {}): string {
    const text = texts[key];
    if (text === undefined) {
      throw new Error(`Unknown text key "${key}"`);
    }
    return text.replace(/\{(\w+)\}/g, (_placeholder, name: string) => {
      const value = values[name];
      if (value === undefined) {
        // Fail loudly in tests and during development, instead of showing "{name}" to a user.
        throw new Error(`Text "${key}" needs a value for {${name}}`);
      }
      return String(value);
    });
  };
}

// The t() the app uses. English (NF-005) would only need an en.ts with the same keys.
export const t = createTranslator(nl);
