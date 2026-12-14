import { addDays, addMonths, daysBetween, firstOfMonth, requireIsoDate, weekdayIndex } from './isoDate';
import type { IsoDate } from './types';
import { maxDaysFromStartToEnd } from './validation';

// The rules of the month calendar for picking a period (Decision 32). Like the rest of src/domain, they
// never read the clock: today is passed in.

// The period picked so far: nothing, only a first day, or a first and a last day.
export type PeriodSelection = { start: IsoDate | null; end: IsoDate | null };

// The weeks a month touches, Monday first, with the neighbouring months' days filling its first and last
// week. That's 4 to 6 weeks, as many as the month needs. month can be any day in the month.
export function monthWeeks(month: IsoDate): IsoDate[][] {
  const first = firstOfMonth(requireIsoDate(month));
  const last = addDays(addMonths(first, 1), -1);
  const firstMonday = addDays(first, -weekdayIndex(first));
  const lastSunday = addDays(last, 6 - weekdayIndex(last));
  const weekCount = (daysBetween(firstMonday, lastSunday) + 1) / 7;
  return Array.from({ length: weekCount }, (_, week) =>
    Array.from({ length: 7 }, (_, weekday) => addDays(firstMonday, week * 7 + weekday)),
  );
}

// What a tap on a day does. The first tap picks the first day and the second the last day. Tapping again
// fixes a mistake: the first day tapped twice gives a one-day period, a day before the first day starts
// again from there, and once both days are picked a tap starts a new period. Only days that canPickDay
// allows reach this.
export function pickDay(selection: PeriodSelection, day: IsoDate): PeriodSelection {
  const { start, end } = selection;
  requireIsoDate(day);
  if (start === null || end !== null || daysBetween(start, day) < 0) {
    return { start: day, end: null };
  }
  return { start, end: day };
}

// Whether a tap may pick the day. A first day can't be after today. A last day can be after today, as the
// expected end of a period still going on, but at most 14 days after the first day (Decision 8). While a
// last day is being picked, a day before the first day can be picked too, as a new first day: it can't be
// after today, because the first day isn't.
export function canPickDay(selection: PeriodSelection, day: IsoDate, today: IsoDate): boolean {
  const { start, end } = selection;
  requireIsoDate(day);
  requireIsoDate(today);
  if (start === null || end !== null) {
    return daysBetween(day, today) >= 0;
  }
  return daysBetween(start, day) <= maxDaysFromStartToEnd;
}

// Whether the month after month may open: only when its first day can be picked, since no later day in it
// can be picked then either. Earlier months always open.
export function canOpenNextMonth(
  selection: PeriodSelection,
  month: IsoDate,
  today: IsoDate,
): boolean {
  return canPickDay(selection, addMonths(firstOfMonth(requireIsoDate(month)), 1), today);
}

// Whether the day is part of the picked period: from the first day to the last, or only the first day while
// the last day isn't picked yet.
export function isPicked(selection: PeriodSelection, day: IsoDate): boolean {
  const { start, end } = selection;
  requireIsoDate(day);
  if (start === null) {
    return false;
  }
  return daysBetween(start, day) >= 0 && daysBetween(day, end ?? start) >= 0;
}
