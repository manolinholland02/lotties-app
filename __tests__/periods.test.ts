import type * as SecureStoreStandIn from '../__mocks__/expo-secure-store';
import type { ConsentInput, IsoDate, Period, PeriodInput } from '@/domain/types';
import { putConsent } from '@/services/consent';
import { getPeriods, postPeriod } from '@/services/periods';
import { readJson, storageKeys } from '@/services/storage';

// The periods service runs as it is, on the in-memory SecureStore that jest.setup.ts gives every test,
// with consent given and withdrawn through the real consent service.
const secureStore = jest.requireMock<typeof SecureStoreStandIn>('expo-secure-store');

const yes: ConsentInput = { type: 'health_data', granted: true, policyVersion: '1.0' };
const no: ConsentInput = { type: 'health_data', granted: false, policyVersion: '1.0' };

// Periods from onboarding: Monday 2 to Friday 6 November 2026, and 1 to 5 October, more than 28 days
// before today.
const november: PeriodInput = { startDate: '2026-11-02', endDate: '2026-11-06', source: 'onboarding' };
const october: PeriodInput = { startDate: '2026-10-01', endDate: '2026-10-05', source: 'onboarding' };

// A period from logging. No MVP screen makes these yet, but the contract allows them, with or without
// an end date.
function logged(startDate: IsoDate, endDate: IsoDate | null): PeriodInput {
  return { startDate, endDate, source: 'log' };
}

const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
const consentRequired = { error: { code: 'CONSENT_REQUIRED', message: expect.any(String) } };

// postPeriod returns a period or an error, and most tests expect a period.
async function save(input: PeriodInput): Promise<Period> {
  const result = await postPeriod(input);
  if ('error' in result) {
    throw new Error(`Expected a period, got ${result.error.code}: ${result.error.message}`);
  }
  return result;
}

beforeEach(() => {
  // Today is Thursday 10 December 2026: 10:30 in the Netherlands.
  jest.useFakeTimers({ now: new Date('2026-12-10T10:30:00+01:00') });
});

afterEach(() => {
  jest.useRealTimers();
});

describe('without consent', () => {
  it('returns CONSENT_REQUIRED before the first choice, and saves nothing', async () => {
    await expect(getPeriods()).resolves.toEqual(consentRequired);
    await expect(postPeriod(november)).resolves.toEqual(consentRequired);
    expect(secureStore.setItemAsync).not.toHaveBeenCalled();
  });

  it('returns CONSENT_REQUIRED after a no, and saves nothing', async () => {
    await putConsent(yes);
    await putConsent(no);
    await expect(postPeriod(november)).resolves.toEqual(consentRequired);
    await expect(getPeriods()).resolves.toEqual(consentRequired);
    await expect(readJson(storageKeys.periods)).resolves.toBeNull();
  });

  it('checks consent before the period', async () => {
    const startingTomorrow = { ...november, startDate: '2026-12-11', endDate: '2026-12-15' };
    await expect(postPeriod(startingTomorrow)).resolves.toEqual(consentRequired);
  });
});

describe('with consent', () => {
  beforeEach(async () => {
    await putConsent(yes);
  });

  it('returns an empty list before any period is saved', async () => {
    await expect(getPeriods()).resolves.toEqual([]);
  });

  it('saves a period with an id, and reads it back', async () => {
    const period = await save(november);
    expect(period).toEqual({ id: expect.stringMatching(uuid), ...november });
    await expect(getPeriods()).resolves.toEqual([period]);
  });

  it.each<[string, PeriodInput]>([
    ['one that started today', { startDate: '2026-12-10', endDate: '2026-12-14', source: 'onboarding' }],
    // Decision 8: the last day of a period still going on is the day it's expected to end.
    ['one still going on', { startDate: '2026-12-08', endDate: '2026-12-12', source: 'onboarding' }],
    ['one more than 28 days ago', october],
  ])('accepts a period: %s', async (_, input) => {
    await expect(postPeriod(input)).resolves.toEqual({ id: expect.stringMatching(uuid), ...input });
  });

  it.each<[string, string, PeriodInput]>([
    ['startDate', 'startInFuture', { ...november, startDate: '2026-12-11', endDate: '2026-12-15' }],
    ['startDate', 'notADate', { ...november, startDate: '2026-11-31' }],
    ['endDate', 'notADate', { ...november, endDate: '2026-11-31' }],
    ['endDate', 'endBeforeStart', { ...november, endDate: '2026-11-01' }],
    // 2 to 17 November is 16 days, one more than the 15 a period can last (Decision 8).
    ['endDate', 'tooLong', { ...november, endDate: '2026-11-17' }],
    ['endDate', 'endMissing', { ...november, endDate: null }],
  ])('refuses %s that breaks the rule %s, and saves nothing', async (field, rule, input) => {
    await expect(postPeriod(input)).resolves.toEqual({
      error: { code: 'VALIDATION_FAILED', message: `${field} breaks the rule ${rule}` },
    });
    await expect(getPeriods()).resolves.toEqual([]);
  });

  it("uses the phone's own day for today, also just after midnight", async () => {
    // 00:30 on Thursday 10 December on the phone, while UTC still has Wednesday 9 December: the tests
    // run in Dutch time (Decision 21).
    jest.setSystemTime(new Date(2026, 11, 10, 0, 30));
    const startingToday = { ...november, startDate: '2026-12-10', endDate: '2026-12-14' };
    await expect(postPeriod(startingToday)).resolves.toMatchObject({ startDate: '2026-12-10' });
  });

  it('replaces the period from onboarding when the dates are corrected to earlier ones', async () => {
    await save(november);
    const corrected = await save(october);
    await expect(getPeriods()).resolves.toEqual([corrected]);
  });

  it('keeps one period from onboarding after a double tap', async () => {
    const [, second] = await Promise.all([postPeriod(november), postPeriod(november)]);
    await expect(getPeriods()).resolves.toEqual([second]);
  });

  it('keeps both periods when two saves are asked for at the same time', async () => {
    const [fromOnboarding, fromLogging] = await Promise.all([
      postPeriod(november),
      postPeriod(logged('2026-10-01', '2026-10-05')),
    ]);
    await expect(getPeriods()).resolves.toEqual([fromOnboarding, fromLogging]);
  });

  it('lists the latest first day first', async () => {
    const fromOnboarding = await save(november);
    const october1 = await save(logged('2026-10-01', '2026-10-05'));
    const december1 = await save(logged('2026-12-01', null));
    await expect(getPeriods()).resolves.toEqual([december1, fromOnboarding, october1]);
  });

  it('lists the one saved last first, of two periods with the same first day', async () => {
    const fromOnboarding = await save(november);
    const fromLogging = await save(logged('2026-11-02', '2026-11-05'));
    await expect(getPeriods()).resolves.toEqual([fromLogging, fromOnboarding]);
  });

  it('saves only the fields the contract names', async () => {
    const withExtraField = { ...november, note: 'not part of the contract' };
    const period = await save(withExtraField);
    expect(period).toEqual({ id: expect.stringMatching(uuid), ...november });
    await expect(readJson(storageKeys.periods)).resolves.toEqual([period]);
  });
});

describe('withdrawing consent', () => {
  it('deletes the saved periods', async () => {
    await putConsent(yes);
    await save(november);
    await putConsent(no);
    await putConsent(yes);
    await expect(getPeriods()).resolves.toEqual([]);
  });

  it('refuses a save asked for just after the withdrawal', async () => {
    await putConsent(yes);
    // The no is asked for first, so it gets the first turn. The save checks consent in its own turn.
    const [, saved] = await Promise.all([putConsent(no), postPeriod(november)]);
    expect(saved).toEqual(consentRequired);
    await putConsent(yes);
    await expect(getPeriods()).resolves.toEqual([]);
  });
});
