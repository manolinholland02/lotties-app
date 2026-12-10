import type { OnboardingAnswersInput, PeriodInput } from '@/domain/types';
import {
  maxDaysFromStartToEnd,
  validateConsent,
  validateEstimateDate,
  validateOnboardingAnswers,
  validatePeriod,
} from '@/domain/validation';

describe('validateConsent', () => {
  it('accepts a privacy statement version', () => {
    expect(validateConsent({ type: 'health_data', granted: true, policyVersion: '1.0' })).toEqual({
      valid: true,
    });
  });

  it.each(['', '   '])('rejects an empty version (%j)', (policyVersion) => {
    expect(validateConsent({ type: 'health_data', granted: false, policyVersion })).toEqual({
      valid: false,
      field: 'policyVersion',
      rule: 'policyVersionEmpty',
    });
  });
});

describe('validateOnboardingAnswers', () => {
  const answered: OnboardingAnswersInput = {
    cycleRegularity: 'regular',
    hormonalContraception: 'no',
    usualFlow: 'medium',
    usualComplaints: ['cramps', 'fatigue'],
    conditions: ['pcos', 'thyroid'],
  };
  const skipped: OnboardingAnswersInput = {
    cycleRegularity: null,
    hormonalContraception: null,
    usualFlow: null,
    usualComplaints: null,
    conditions: null,
  };
  // TypeScript rightly rejects an option that doesn't exist, so these tests cast the input to imitate
  // wrong data from storage or, later, from the backend.
  const withAnswer = (field: keyof OnboardingAnswersInput, answer: unknown) =>
    ({ ...answered, [field]: answer }) as unknown as OnboardingAnswersInput;

  it('accepts answers, and skipped questions', () => {
    expect(validateOnboardingAnswers(answered)).toEqual({ valid: true });
    expect(validateOnboardingAnswers(skipped)).toEqual({ valid: true });
  });

  it.each(['cycleRegularity', 'hormonalContraception', 'usualFlow'] as const)(
    'rejects a %s that is not one of its options',
    (field) => {
      expect(validateOnboardingAnswers(withAnswer(field, 'sometimes'))).toEqual({
        valid: false,
        field,
        rule: 'notAnOption',
      });
    },
  );

  describe.each([
    ['usualComplaints', 'cramps', 'acne'],
    ['conditions', 'pcos', 'thyroid'],
  ] as const)('%s', (field, first, second) => {
    const check = (answers: string[]) => validateOnboardingAnswers(withAnswer(field, answers));
    const failure = (rule: string) => ({ valid: false, field, rule });

    it('accepts several answers, and "none" on its own', () => {
      expect(check([first, second])).toEqual({ valid: true });
      expect(check(['none'])).toEqual({ valid: true });
    });

    it('rejects an empty list', () => {
      expect(check([])).toEqual(failure('emptyList'));
    });

    it('rejects an option that does not exist', () => {
      expect(check([first, 'sneezing'])).toEqual(failure('notAnOption'));
    });

    it('rejects the same option twice', () => {
      expect(check([first, first])).toEqual(failure('duplicateOption'));
    });

    it('rejects "none" together with another option, in either order', () => {
      expect(check(['none', first])).toEqual(failure('noneCombined'));
      expect(check([first, 'none'])).toEqual(failure('noneCombined'));
    });
  });
});

describe('validatePeriod', () => {
  // Thursday 3 December 2026.
  const today = '2026-12-03';
  const period = (startDate: string, endDate: string | null, source: PeriodInput['source'] = 'onboarding') =>
    validatePeriod({ startDate, endDate, source }, today);
  const failure = (field: string, rule: string) => ({ valid: false, field, rule });

  it('allows the last day to be at most 14 days after the first', () => {
    expect(maxDaysFromStartToEnd).toBe(14);
  });

  it('accepts a one-day period today, but not one that starts tomorrow', () => {
    expect(period('2026-12-03', '2026-12-03')).toEqual({ valid: true });
    expect(period('2026-12-04', '2026-12-05')).toEqual(failure('startDate', 'startInFuture'));
  });

  it('accepts a last period that started more than 28 days ago', () => {
    expect(period('2026-10-20', '2026-10-24')).toEqual({ valid: true });
  });

  it('accepts a period that is still going on, ending exactly 7 days from today', () => {
    expect(period('2026-12-01', '2026-12-10')).toEqual({ valid: true });
  });

  it('accepts a last day 14 days after the first, but not 15', () => {
    expect(period('2026-11-25', '2026-12-09')).toEqual({ valid: true });
    expect(period('2026-11-25', '2026-12-10')).toEqual(failure('endDate', 'tooLong'));
  });

  it('rejects a last day before the first', () => {
    expect(period('2026-12-01', '2026-11-30')).toEqual(failure('endDate', 'endBeforeStart'));
  });

  it('rejects a day that does not exist', () => {
    expect(period('2026-02-30', '2026-03-02')).toEqual(failure('startDate', 'notADate'));
    expect(period('2026-11-28', '2026-11-31')).toEqual(failure('endDate', 'notADate'));
  });

  it('requires a last day for a period from onboarding, but not for a logged one', () => {
    expect(period('2026-12-01', null, 'onboarding')).toEqual(failure('endDate', 'endMissing'));
    expect(period('2026-12-01', null, 'log')).toEqual({ valid: true });
  });
});

describe('validateEstimateDate', () => {
  it.each(['2026-12-10', '2028-02-29'])('accepts a day that exists (%j)', (date) => {
    expect(validateEstimateDate(date)).toEqual({ valid: true });
  });

  it.each(['2026-02-30', '2026-13-01', '10-12-2026', ''])('refuses %j', (date) => {
    expect(validateEstimateDate(date)).toEqual({ valid: false, field: 'date', rule: 'notADate' });
  });
});
