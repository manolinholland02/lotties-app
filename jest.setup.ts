import type * as SecureStoreStandIn from './__mocks__/expo-secure-store';

// Jest runs this file before every test file (Decision 25).

// Every test runs on the in-memory SecureStore from __mocks__, which starts empty for each test. Jest
// would use the stand-in without jest.mock too, but jest.requireMock would then load a second copy:
// jest.mock makes the tests and the services share one.
jest.mock('expo-secure-store');
const secureStore = jest.requireMock<typeof SecureStoreStandIn>('expo-secure-store');

// Health data must never reach the console (Decision 14), so a test fails if anything is written to it.
function watchConsole() {
  return (['log', 'info', 'warn', 'error', 'debug'] as const).map((method) =>
    jest.spyOn(console, method),
  );
}
let consoleSpies: ReturnType<typeof watchConsole> = [];

beforeEach(() => {
  secureStore.resetStore();
  consoleSpies = watchConsole();
});

afterEach(() => {
  const written = consoleSpies.flatMap((spy) => spy.mock.calls);
  consoleSpies.forEach((spy) => spy.mockRestore());
  expect(written).toEqual([]);
});
