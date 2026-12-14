import type { IsoDate } from './types';

const millisecondsPerDay = 24 * 60 * 60 * 1000;

// Whether value is an IsoDate: 'YYYY-MM-DD' for a day that exists, so '2026-02-30' is not one.
export function isIsoDate(value: string): boolean {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) {
    return false;
  }
  const [year, month, day] = match.slice(1).map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  // A day that doesn't exist rolls over, for example 30 February to 2 March, so compare it back.
  return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
}

// The number of whole days from one day to another: 1 to the next day, negative to an earlier day.
// Both days count from midnight UTC, so a clock change can't add or remove an hour.
export function daysBetween(from: IsoDate, to: IsoDate): number {
  return (utcMidnight(to) - utcMidnight(from)) / millisecondsPerDay;
}

// The day a number of days after date, or before it for a negative number. Like daysBetween, it counts
// in UTC, so a clock change can't move the day.
export function addDays(date: IsoDate, days: number): IsoDate {
  const { year, month, day } = dateParts(date);
  // Date.UTC rolls a day past the end of a month over into the next month or year, and a day before
  // the first back into the month before.
  const moved = new Date(Date.UTC(year, month - 1, day + days));
  return formatIsoDate(moved.getUTCFullYear(), moved.getUTCMonth() + 1, moved.getUTCDate());
}

// The parts of an IsoDate as numbers, with the month from 1 (January) to 12 (December).
export function dateParts(date: IsoDate): { year: number; month: number; day: number } {
  const [year, month, day] = date.split('-').map(Number);
  return { year, month, day };
}

// The weekday of a day, from 0 (Monday) to 6 (Sunday). JavaScript's own getDay() counts from Sunday
// and uses the phone's time zone, so the weekday is worked out in UTC instead.
export function weekdayIndex(date: IsoDate): number {
  return (new Date(utcMidnight(date)).getUTCDay() + 6) % 7;
}

// Dates come from the app's own code, so a day that isn't real is a programming mistake: fail loudly.
// Returns the day, so it can check a value where it's used.
export function requireIsoDate(day: IsoDate): IsoDate {
  if (!isIsoDate(day)) {
    throw new Error(`Expected a day like YYYY-MM-DD, got ${day}`);
  }
  return day;
}

// The first day of the month a day is in: '2025-10-21' gives '2025-10-01'.
export function firstOfMonth(day: IsoDate): IsoDate {
  const { year, month } = dateParts(day);
  return formatIsoDate(year, month, 1);
}

// The first day of the month a number of months later, or earlier for a negative number. Like addDays, it
// counts in UTC: Date.UTC rolls a month past December into the next year, and one before January back.
export function addMonths(month: IsoDate, months: number): IsoDate {
  const { year, month: monthNumber } = dateParts(month);
  const moved = new Date(Date.UTC(year, monthNumber - 1 + months, 1));
  return formatIsoDate(moved.getUTCFullYear(), moved.getUTCMonth() + 1, 1);
}

// Today's date on the phone: the local year, month and day of now. This is the only place that turns
// the clock into a day (Decision 22). toISOString() would be wrong here: it works in UTC, so just after
// midnight in the Netherlands it still gives yesterday's date.
export function localIsoDate(now: Date): IsoDate {
  return formatIsoDate(now.getFullYear(), now.getMonth() + 1, now.getDate());
}

function utcMidnight(date: IsoDate): number {
  const { year, month, day } = dateParts(date);
  return Date.UTC(year, month - 1, day);
}

// Writes a day as 'YYYY-MM-DD', with the month from 1 (January) to 12 (December).
function formatIsoDate(year: number, month: number, day: number): IsoDate {
  const twoDigits = (value: number) => String(value).padStart(2, '0');
  return `${year}-${twoDigits(month)}-${twoDigits(day)}`;
}
