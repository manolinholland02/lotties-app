// https://docs.expo.dev/guides/using-eslint/
const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');

module.exports = defineConfig([
  expoConfig,
  {
    ignores: ['dist/*', 'playwright-report/*', 'test-results/*'],
  },
  {
    // Health data must never reach the console (Decision 14), so the app's code doesn't use it at all
    // (Decision 24).
    files: ['src/**'],
    rules: {
      'no-console': 'error',
    },
  },
]);
