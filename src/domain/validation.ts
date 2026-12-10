import { daysBetween, isIsoDate } from './isoDate';
import {
  conditionOptions,
  cycleRegularityOptions,
  hormonalContraceptionOptions,
  usualComplaintOptions,
  usualFlowOptions,
  type ConsentInput,
  type IsoDate,
  type OnboardingAnswersInput,
  type PeriodInput,
} from './types';

// The validation rules of the API contract (docs/api-contract.md). Each function returns
// { valid: true }, or the first rule that fails, with the field it fails on.
export type ValidationResult<Field extends string, Rule extends string> =
  | { valid: true }
  | { valid: false; field: Field; rule: Rule };

export type OnboardingRule = 'notAnOption' | 'emptyList' | 'duplicateOption' | 'noneCombined';
export type PeriodRule = 'notADate' | 'startInFuture' | 'endBeforeStart' | 'tooLong' | 'endMissing';

// The last day of a period is at most 14 days after the first, so a period is 15 days at most
// (Decision 8). The calendar for picking a period uses the same limit.
export const maxDaysFromStartToEnd = 14;

const valid = { valid: true } as const;

export function validateConsent(
  input: ConsentInput,
): ValidationResult<'policyVersion', 'policyVersionEmpty'> {
  if (input.policyVersion.trim() === '') {
    return { valid: false, field: 'policyVersion', rule: 'policyVersionEmpty' };
  }
  return valid;
}

export function validateOnboardingAnswers(
  input: OnboardingAnswersInput,
): ValidationResult<keyof OnboardingAnswersInput, OnboardingRule> {
  if (!isSkippedOrOption(input.cycleRegularity, cycleRegularityOptions)) {
    return { valid: false, field: 'cycleRegularity', rule: 'notAnOption' };
  }
  if (!isSkippedOrOption(input.hormonalContraception, hormonalContraceptionOptions)) {
    return { valid: false, field: 'hormonalContraception', rule: 'notAnOption' };
  }
  if (!isSkippedOrOption(input.usualFlow, usualFlowOptions)) {
    return { valid: false, field: 'usualFlow', rule: 'notAnOption' };
  }
  const complaintsRule = failedListRule(input.usualComplaints, usualComplaintOptions);
  if (complaintsRule) {
    return { valid: false, field: 'usualComplaints', rule: complaintsRule };
  }
  const conditionsRule = failedListRule(input.conditions, conditionOptions);
  if (conditionsRule) {
    return { valid: false, field: 'conditions', rule: conditionsRule };
  }
  return valid;
}

function isSkippedOrOption(answer: string | null, options: readonly string[]): boolean {
  return answer === null || options.includes(answer);
}

// Questions 4 and 5 allow several answers (Decision 7), but not an empty list, an option twice, or
// "none" together with another option. null means the question was skipped.
function failedListRule(
  answers: readonly string[] | null,
  options: readonly string[],
): OnboardingRule | null {
  if (answers === null) {
    return null;
  }
  if (answers.length === 0) {
    return 'emptyList';
  }
  if (answers.some((answer) => !options.includes(answer))) {
    return 'notAnOption';
  }
  if (new Set(answers).size !== answers.length) {
    return 'duplicateOption';
  }
  if (answers.includes('none') && answers.length > 1) {
    return 'noneCombined';
  }
  return null;
}

// today is the user's local day, passed in so the rules never depend on the clock.
export function validatePeriod(
  input: PeriodInput,
  today: IsoDate,
): ValidationResult<'startDate' | 'endDate', PeriodRule> {
  if (!isIsoDate(input.startDate)) {
    return { valid: false, field: 'startDate', rule: 'notADate' };
  }
  if (input.endDate !== null && !isIsoDate(input.endDate)) {
    return { valid: false, field: 'endDate', rule: 'notADate' };
  }
  if (daysBetween(today, input.startDate) > 0) {
    return { valid: false, field: 'startDate', rule: 'startInFuture' };
  }
  if (input.endDate === null) {
    // Only a logged period can have an unknown end: a period from onboarding always has one.
    return input.source === 'onboarding'
      ? { valid: false, field: 'endDate', rule: 'endMissing' }
      : valid;
  }
  // A future end date is the expected end of a period that is still going on (Decision 8).
  const days = daysBetween(input.startDate, input.endDate);
  if (days < 0) {
    return { valid: false, field: 'endDate', rule: 'endBeforeStart' };
  }
  if (days > maxDaysFromStartToEnd) {
    return { valid: false, field: 'endDate', rule: 'tooLong' };
  }
  return valid;
}

// The day an estimate is for must exist. Any day is fine: before the period or far ahead (Decision 26).
export function validateEstimateDate(date: IsoDate): ValidationResult<'date', 'notADate'> {
  return isIsoDate(date) ? valid : { valid: false, field: 'date', rule: 'notADate' };
}
