import { calculateEstimate } from '@/domain/estimates';
import type { Estimate, IsoDate } from '@/domain/types';
import { validateEstimateDate } from '@/domain/validation';

import { apiError, validationFailed, type ApiError } from './errors';
import { getPeriods } from './periods';

// GET /api/estimates?date= (docs/api-contract.md): the estimate for a day, or the error that tells Home
// which state to show. For now the phone calculates it with the calendar method (Decision 3), with the
// details of Decision 26. It's calculated on every call and never stored.
export async function getEstimates(date: IsoDate): Promise<Estimate | ApiError> {
  // getPeriods checks consent first, and lists the newest period first.
  const periods = await getPeriods();
  if ('error' in periods) {
    return periods;
  }
  const validation = validateEstimateDate(date);
  if (!validation.valid) {
    return validationFailed(validation.field, validation.rule);
  }
  // The calculation needs both days of a period (Decision 23). Every period in the MVP has them, but a
  // period from logging may not have an end yet, so the newest period that has one is used.
  for (const { startDate, endDate } of periods) {
    if (endDate !== null) {
      return calculateEstimate({ startDate, endDate }, date);
    }
  }
  return apiError('NO_PERIOD_DATA', 'No period with a first and a last day has been saved yet');
}
