import type * as SecureStoreStandIn from '../__mocks__/expo-secure-store';
import type { ConsentInput, ConsentRecord, OnboardingAnswers, Period } from '@/domain/types';
import { getConsent, putConsent, requireConsent } from '@/services/consent';
import { readJson, storageKeys, writeJson } from '@/services/storage';

// The consent service runs as it is, on the in-memory SecureStore from __mocks__ (Decision 24);
// jest.mock makes the test share the copy the service uses (see storage.test.ts). The answers and
// periods services come with #14, so these tests put that data in place with writeJson.
jest.mock('expo-secure-store');
const secureStore = jest.requireMock<typeof SecureStoreStandIn>('expo-secure-store');

const yes: ConsentInput = { type: 'health_data', granted: true, policyVersion: '1.0' };
const no: ConsentInput = { type: 'health_data', granted: false, policyVersion: '1.0' };

const answers: OnboardingAnswers = {
  cycleRegularity: 'regular',
  hormonalContraception: 'no',
  usualFlow: 'medium',
  usualComplaints: ['cramps', 'fatigue'],
  conditions: null,
  completedAt: '2026-12-10T09:30:00.000Z',
};
const periods: Period[] = [
  {
    id: '0b0d6a5e-7c3f-4f7e-9d2a-3c1e5b8f9a10',
    startDate: '2026-11-02',
    endDate: '2026-11-06',
    source: 'onboarding',
  },
];

const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
const consentRequired = { error: { code: 'CONSENT_REQUIRED', message: expect.any(String) } };

// putConsent returns a record or an error, and these tests expect a record.
async function decide(input: ConsentInput): Promise<ConsentRecord> {
  const result = await putConsent(input);
  if ('error' in result) {
    throw new Error(`Expected a consent record, got ${result.error.code}`);
  }
  return result;
}

async function saveCycleData(): Promise<void> {
  await writeJson(storageKeys.onboardingAnswers, answers);
  await writeJson(storageKeys.periods, periods);
}

// Health data must never reach the console (Decision 14), so every test fails if anything is written
// to it.
function watchConsole() {
  return (['log', 'info', 'warn', 'error', 'debug'] as const).map((method) =>
    jest.spyOn(console, method),
  );
}
let consoleSpies: ReturnType<typeof watchConsole> = [];

beforeEach(() => {
  secureStore.clearStore();
  jest.clearAllMocks();
  consoleSpies = watchConsole();
});

afterEach(() => {
  jest.useRealTimers();
  const written = consoleSpies.flatMap((spy) => spy.mock.calls);
  consoleSpies.forEach((spy) => spy.mockRestore());
  expect(written).toEqual([]);
});

describe('getConsent', () => {
  it('returns NOT_FOUND before the first choice', async () => {
    await expect(getConsent()).resolves.toEqual({
      error: { code: 'NOT_FOUND', message: expect.any(String) },
    });
  });

  it('returns the newest record', async () => {
    await decide(yes);
    await decide(no);
    const newest = await decide(yes);
    await expect(getConsent()).resolves.toEqual(newest);
  });
});

describe('putConsent', () => {
  it('saves a choice as a new record, with an id and the time in UTC', async () => {
    // 10:30 in the Netherlands in winter is 9:30 in UTC.
    jest.useFakeTimers({ now: new Date('2026-12-10T10:30:00+01:00') });
    const record = await decide(yes);
    expect(record).toEqual({
      id: expect.stringMatching(uuid),
      type: 'health_data',
      granted: true,
      policyVersion: '1.0',
      decidedAt: '2026-12-10T09:30:00.000Z',
    });
    await expect(getConsent()).resolves.toEqual(record);
  });

  it('adds a record for every choice, and keeps the earlier ones as they were', async () => {
    const first = await decide(yes);
    const second = await decide(no);
    const third = await decide(yes);
    await expect(readJson(storageKeys.consentRecord(0))).resolves.toEqual(first);
    await expect(readJson(storageKeys.consentRecord(1))).resolves.toEqual(second);
    await expect(readJson(storageKeys.consentRecord(2))).resolves.toEqual(third);
    await expect(readJson(storageKeys.consentCount)).resolves.toBe(3);
    expect(new Set([first.id, second.id, third.id]).size).toBe(3);
  });

  it('keeps working after many choices, because each record has its own entry', async () => {
    // One list of all records would pass the 2048-byte limit after about 13 choices (Decision 24).
    for (let choice = 1; choice <= 30; choice++) {
      await decide(choice % 2 === 1 ? yes : no);
    }
    await expect(readJson(storageKeys.consentCount)).resolves.toBe(30);
    await expect(getConsent()).resolves.toMatchObject({ granted: false });
  });

  it.each(['', '   '])(
    'refuses an empty privacy statement version (%j), and saves nothing',
    async (policyVersion) => {
      await expect(putConsent({ ...yes, policyVersion })).resolves.toEqual({
        error: {
          code: 'VALIDATION_FAILED',
          message: 'policyVersion breaks the rule policyVersionEmpty',
        },
      });
      expect(secureStore.setItemAsync).not.toHaveBeenCalled();
    },
  );

  it('saves both choices of a double tap', async () => {
    // A double tap asks for the second save before the first has finished.
    const [first, second] = await Promise.all([putConsent(yes), putConsent(yes)]);
    await expect(readJson(storageKeys.consentCount)).resolves.toBe(2);
    await expect(readJson(storageKeys.consentRecord(0))).resolves.toEqual(first);
    await expect(readJson(storageKeys.consentRecord(1))).resolves.toEqual(second);
  });
});

describe('withdrawing consent', () => {
  it('deletes the answers and periods straight away, and keeps the history', async () => {
    const given = await decide(yes);
    await saveCycleData();
    const withdrawn = await decide(no);
    await expect(readJson(storageKeys.onboardingAnswers)).resolves.toBeNull();
    await expect(readJson(storageKeys.periods)).resolves.toBeNull();
    await expect(readJson(storageKeys.consentRecord(0))).resolves.toEqual(given);
    await expect(getConsent()).resolves.toEqual(withdrawn);
  });

  it('saves a first no, with nothing to delete yet', async () => {
    const record = await decide(no);
    await expect(getConsent()).resolves.toEqual(record);
  });

  it('keeps the no if deleting fails, and deletes the data before the next yes', async () => {
    await decide(yes);
    await saveCycleData();
    secureStore.deleteItemAsync.mockRejectedValueOnce(new Error('Keychain error'));
    await expect(putConsent(no)).rejects.toThrow('Keychain error');
    // The no is saved, so the data left behind can't be read or saved any more.
    await expect(getConsent()).resolves.toMatchObject({ granted: false });
    await expect(requireConsent()).resolves.toEqual(consentRequired);
    await expect(readJson(storageKeys.periods)).resolves.toEqual(periods);
    await decide(yes);
    await expect(readJson(storageKeys.onboardingAnswers)).resolves.toBeNull();
    await expect(readJson(storageKeys.periods)).resolves.toBeNull();
  });
});

describe('requireConsent', () => {
  it('returns CONSENT_REQUIRED before the first choice', async () => {
    await expect(requireConsent()).resolves.toEqual(consentRequired);
  });

  it('returns CONSENT_REQUIRED when the newest choice is a no', async () => {
    await decide(yes);
    await decide(no);
    await expect(requireConsent()).resolves.toEqual(consentRequired);
  });

  it('returns null when the newest choice is a yes', async () => {
    await decide(no);
    await decide(yes);
    await expect(requireConsent()).resolves.toBeNull();
  });

  it('accepts a yes for any version of the privacy statement', async () => {
    await decide({ ...yes, policyVersion: '0.9' });
    await expect(requireConsent()).resolves.toBeNull();
  });
});
