import { randomUUID } from 'expo-crypto';

import { daysBetween, localIsoDate } from '@/domain/isoDate';
import type { Period, PeriodInput } from '@/domain/types';
import { validatePeriod } from '@/domain/validation';

import { requireConsent } from './consent';
import { validationFailed, type ApiError } from './errors';
import { oneAtATime, readJson, storageKeys, writeJson } from './storage';

// GET and POST /api/periods (docs/api-contract.md). Periods are health data, so they need consent
// (Decision 15), with the details of Decisions 24 and 25.

// GET /api/periods: every period, the latest first day first, or an empty list.
export async function getPeriods(): Promise<Period[] | ApiError> {
  const consentError = await requireConsent();
  if (consentError) {
    return consentError;
  }
  return (await readJson<Period[]>(storageKeys.periods)) ?? [];
}

// POST /api/periods: saves a period and returns it. The onboarding asks for one last period, so a
// period from onboarding replaces the one saved before it, for example after the user corrected the
// dates. A period from logging is added.
export async function postPeriod(input: PeriodInput): Promise<Period | ApiError> {
  return oneAtATime(async () => {
    // Consent first, in this save's turn, so a withdrawal can't come between the check and the save.
    const consentError = await requireConsent();
    if (consentError) {
      return consentError;
    }
    // Today is the phone's local day: just after midnight in the Netherlands, UTC still has yesterday.
    const validation = validatePeriod(input, localIsoDate(new Date()));
    if (!validation.valid) {
      return validationFailed(validation.field, validation.rule);
    }
    // Only the fields the contract names, as in onboarding.ts.
    const period: Period = {
      id: randomUUID(),
      startDate: input.startDate,
      endDate: input.endDate,
      source: input.source,
    };
    const saved = (await readJson<Period[]>(storageKeys.periods)) ?? [];
    const kept =
      period.source === 'onboarding'
        ? saved.filter((earlier) => earlier.source !== 'onboarding')
        : saved;
    await writeJson(storageKeys.periods, newestFirst([period, ...kept]));
    return period;
  });
}

// The latest first day first. Periods with the same first day keep their order, and the new period
// comes first in the list it gets, so of those, the one saved last comes first.
function newestFirst(periods: Period[]): Period[] {
  return [...periods].sort((a, b) => daysBetween(a.startDate, b.startDate));
}
