import type * as SecureStoreStandIn from '../__mocks__/expo-secure-store';
import type { ConsentInput, OnboardingAnswersInput } from '@/domain/types';
import { putConsent } from '@/services/consent';
import { getOnboarding, putOnboarding } from '@/services/onboarding';
import { readJson, storageKeys } from '@/services/storage';

// The onboarding service runs as it is, on the in-memory SecureStore that jest.setup.ts gives every
// test, with consent given and withdrawn through the real consent service.
const secureStore = jest.requireMock<typeof SecureStoreStandIn>('expo-secure-store');

const yes: ConsentInput = { type: 'health_data', granted: true, policyVersion: '1.0' };
const no: ConsentInput = { type: 'health_data', granted: false, policyVersion: '1.0' };

// All five questions answered. Questions 4 and 5 allow several answers (Decision 7).
const answered: OnboardingAnswersInput = {
  cycleRegularity: 'regular',
  hormonalContraception: 'no',
  usualFlow: 'medium',
  usualComplaints: ['cramps', 'fatigue'],
  conditions: ['none'],
};
// "Overslaan" (Skip) on question 3 ends the questions, so questions 3 to 5 are skipped (Decision 6).
const skippedFromQuestion3: OnboardingAnswersInput = {
  cycleRegularity: 'irregular',
  hormonalContraception: 'unsure',
  usualFlow: null,
  usualComplaints: null,
  conditions: null,
};
// "Overslaan" (Skip) on the intro skips every question.
const allSkipped: OnboardingAnswersInput = {
  cycleRegularity: null,
  hormonalContraception: null,
  usualFlow: null,
  usualComplaints: null,
  conditions: null,
};

const consentRequired = { error: { code: 'CONSENT_REQUIRED', message: expect.any(String) } };
const notFound = { error: { code: 'NOT_FOUND', message: expect.any(String) } };

beforeEach(() => {
  // 10:30 on Thursday 10 December 2026 in the Netherlands, 9:30 in UTC.
  jest.useFakeTimers({ now: new Date('2026-12-10T10:30:00+01:00') });
});

afterEach(() => {
  jest.useRealTimers();
});

describe('without consent', () => {
  it('returns CONSENT_REQUIRED before the first choice, and saves nothing', async () => {
    await expect(getOnboarding()).resolves.toEqual(consentRequired);
    await expect(putOnboarding(answered)).resolves.toEqual(consentRequired);
    expect(secureStore.setItemAsync).not.toHaveBeenCalled();
  });

  it('returns CONSENT_REQUIRED after a no, and saves nothing', async () => {
    await putConsent(yes);
    await putConsent(no);
    await expect(putOnboarding(answered)).resolves.toEqual(consentRequired);
    await expect(getOnboarding()).resolves.toEqual(consentRequired);
    await expect(readJson(storageKeys.onboardingAnswers)).resolves.toBeNull();
  });

  it('checks consent before the answers', async () => {
    await expect(putOnboarding({ ...answered, usualComplaints: [] })).resolves.toEqual(
      consentRequired,
    );
  });
});

describe('with consent', () => {
  beforeEach(async () => {
    await putConsent(yes);
  });

  it('returns NOT_FOUND before any answers are saved', async () => {
    await expect(getOnboarding()).resolves.toEqual(notFound);
  });

  it.each([
    ['all five answered', answered],
    ['skipped from question 3 on', skippedFromQuestion3],
    ['all five skipped', allSkipped],
  ])('saves the answers, %s, with the time in UTC', async (_, input) => {
    const saved = await putOnboarding(input);
    expect(saved).toEqual({ ...input, completedAt: '2026-12-10T09:30:00.000Z' });
    await expect(getOnboarding()).resolves.toEqual(saved);
  });

  it('replaces the answers saved before', async () => {
    await putOnboarding(allSkipped);
    jest.setSystemTime(new Date('2026-12-10T11:00:00+01:00'));
    await putOnboarding(answered);
    await expect(getOnboarding()).resolves.toEqual({
      ...answered,
      completedAt: '2026-12-10T10:00:00.000Z',
    });
  });

  it.each([
    ['cycleRegularity', 'notAnOption', { cycleRegularity: 'sometimes' }],
    ['usualComplaints', 'emptyList', { usualComplaints: [] }],
    ['usualComplaints', 'duplicateOption', { usualComplaints: ['cramps', 'cramps'] }],
    ['conditions', 'noneCombined', { conditions: ['none', 'pcos'] }],
  ])('refuses %s that breaks the rule %s, and saves nothing', async (field, rule, change) => {
    const input = { ...answered, ...change } as OnboardingAnswersInput;
    await expect(putOnboarding(input)).resolves.toEqual({
      error: { code: 'VALIDATION_FAILED', message: `${field} breaks the rule ${rule}` },
    });
    await expect(getOnboarding()).resolves.toEqual(notFound);
  });

  it('saves only the fields the contract names', async () => {
    const withExtraField = { ...answered, note: 'not part of the contract' };
    const expected = { ...answered, completedAt: '2026-12-10T09:30:00.000Z' };
    await expect(putOnboarding(withExtraField)).resolves.toEqual(expected);
    await expect(readJson(storageKeys.onboardingAnswers)).resolves.toEqual(expected);
  });
});

describe('withdrawing consent', () => {
  it('deletes the saved answers', async () => {
    await putConsent(yes);
    await putOnboarding(answered);
    await putConsent(no);
    await putConsent(yes);
    await expect(getOnboarding()).resolves.toEqual(notFound);
  });

  it('refuses a save asked for just after the withdrawal', async () => {
    await putConsent(yes);
    // The no is asked for first, so it gets the first turn. The save checks consent in its own turn.
    const [, saved] = await Promise.all([putConsent(no), putOnboarding(answered)]);
    expect(saved).toEqual(consentRequired);
    await putConsent(yes);
    await expect(getOnboarding()).resolves.toEqual(notFound);
  });
});
