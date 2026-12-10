import type * as SecureStoreStandIn from '../__mocks__/expo-secure-store';
import type { ConsentInput, IsoDate, PeriodInput } from '@/domain/types';
import { putConsent } from '@/services/consent';
import { getEstimates } from '@/services/estimates';
import { postPeriod } from '@/services/periods';

// The estimates service runs as it is, on the in-memory SecureStore that jest.setup.ts gives every
// test, with consent and periods saved through the real services. estimates.test.ts tests the
// calculation itself (#12).
const secureStore = jest.requireMock<typeof SecureStoreStandIn>('expo-secure-store');

const yes: ConsentInput = { type: 'health_data', granted: true, policyVersion: '1.0' };
const no: ConsentInput = { type: 'health_data', granted: false, policyVersion: '1.0' };

// From onboarding: 1 to 5 October 2026, more than 28 days before Thursday 10 December.
const october: PeriodInput = { startDate: '2026-10-01', endDate: '2026-10-05', source: 'onboarding' };
const thursday10December = '2026-12-10';

// A period from logging. No MVP screen makes these yet, but the contract allows them, with or without
// an end date.
function logged(startDate: IsoDate, endDate: IsoDate | null): PeriodInput {
  return { startDate, endDate, source: 'log' };
}

const consentRequired = { error: { code: 'CONSENT_REQUIRED', message: expect.any(String) } };
const noPeriodData = { error: { code: 'NO_PERIOD_DATA', message: expect.any(String) } };

beforeEach(() => {
  // postPeriod refuses a period that starts after today, so today is fixed: Thursday 10 December 2026.
  jest.useFakeTimers({ now: new Date('2026-12-10T10:30:00+01:00') });
});

afterEach(() => {
  jest.useRealTimers();
});

describe('the three outcomes', () => {
  it('returns CONSENT_REQUIRED before the first choice', async () => {
    await expect(getEstimates(thursday10December)).resolves.toEqual(consentRequired);
  });

  it('returns CONSENT_REQUIRED after a no, also for a day that does not exist', async () => {
    await putConsent(yes);
    await postPeriod(october);
    await putConsent(no);
    await expect(getEstimates(thursday10December)).resolves.toEqual(consentRequired);
    await expect(getEstimates('2026-02-30')).resolves.toEqual(consentRequired);
  });

  it('returns NO_PERIOD_DATA with consent but no period', async () => {
    await putConsent(yes);
    await expect(getEstimates(thursday10December)).resolves.toEqual(noPeriodData);
  });

  it('returns NO_PERIOD_DATA after a withdrawal deleted the period and consent was given again', async () => {
    await putConsent(yes);
    await postPeriod(october);
    await putConsent(no);
    await putConsent(yes);
    await expect(getEstimates(thursday10December)).resolves.toEqual(noPeriodData);
  });

  it('returns the estimate for the day', async () => {
    await putConsent(yes);
    await postPeriod(october);
    // Two cycles have passed, so the current one began on 26 November (calculated), and Thursday
    // 10 December is its 15th day: ovulation. The next period starts on Thursday 24 December.
    await expect(getEstimates(thursday10December)).resolves.toEqual({
      asOf: '2026-12-10',
      cycleDay: 15,
      phase: 'ovulation',
      cycleLength: 28,
      periodLength: 5,
      cycleStartIsCalculated: true,
      currentPeriodEnd: null,
      nextPeriodStart: '2026-12-24',
      nextPeriodEnd: '2026-12-28',
      nextOvulation: '2026-12-10',
      fertileWindowStart: '2026-12-05',
      fertileWindowEnd: '2026-12-10',
    });
  });

  it('gives the expected last day of a period still going on (Decision 8)', async () => {
    await putConsent(yes);
    // It began on Tuesday 8 December and should end on Saturday 12 December.
    await postPeriod({ startDate: '2026-12-08', endDate: '2026-12-12', source: 'onboarding' });
    await expect(getEstimates(thursday10December)).resolves.toMatchObject({
      cycleDay: 3,
      phase: 'menstruation',
      currentPeriodEnd: '2026-12-12',
    });
  });
});

describe('the newest period', () => {
  beforeEach(async () => {
    await putConsent(yes);
    await postPeriod(october);
  });

  it('uses a newer period from logging', async () => {
    await postPeriod(logged('2026-12-01', '2026-12-04'));
    // Day 10 of the logged period, which lasted 4 days.
    await expect(getEstimates(thursday10December)).resolves.toMatchObject({
      cycleDay: 10,
      phase: 'fertile',
      periodLength: 4,
      cycleStartIsCalculated: false,
    });
  });

  it('uses the period before it, when the newest has no end date yet', async () => {
    await postPeriod(logged('2026-12-01', null));
    // Still the October period: day 15 of its third cycle.
    await expect(getEstimates(thursday10December)).resolves.toMatchObject({
      cycleDay: 15,
      periodLength: 5,
      cycleStartIsCalculated: true,
    });
  });
});

it('returns NO_PERIOD_DATA when no period has an end date', async () => {
  await putConsent(yes);
  await postPeriod(logged('2026-12-01', null));
  await expect(getEstimates(thursday10December)).resolves.toEqual(noPeriodData);
});

describe('the day', () => {
  beforeEach(async () => {
    await putConsent(yes);
  });

  it.each(['2026-02-30', '2026-13-01', '10-12-2026', ''])(
    'returns VALIDATION_FAILED for %j, also without a period',
    async (date) => {
      await expect(getEstimates(date)).resolves.toEqual({
        error: { code: 'VALIDATION_FAILED', message: 'date breaks the rule notADate' },
      });
    },
  );

  it('accepts a day before the period, and counts back (Decision 23)', async () => {
    await postPeriod(october);
    await expect(getEstimates('2026-09-30')).resolves.toMatchObject({
      asOf: '2026-09-30',
      cycleDay: 28,
      cycleStartIsCalculated: true,
      nextPeriodStart: '2026-10-01',
    });
  });

  it('accepts a day far ahead', async () => {
    await postPeriod(october);
    // 1 October 2027 is 365 days after the period began: 13 cycles of 28 days and 1 day.
    await expect(getEstimates('2027-10-01')).resolves.toMatchObject({
      asOf: '2027-10-01',
      cycleDay: 2,
      phase: 'menstruation',
    });
  });
});

it('saves nothing', async () => {
  await putConsent(yes);
  await postPeriod(october);
  secureStore.setItemAsync.mockClear();
  secureStore.deleteItemAsync.mockClear();
  await getEstimates(thursday10December);
  expect(secureStore.setItemAsync).not.toHaveBeenCalled();
  expect(secureStore.deleteItemAsync).not.toHaveBeenCalled();
});
