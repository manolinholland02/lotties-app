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

function utcMidnight(date: IsoDate): number {
  const [year, month, day] = date.split('-').map(Number);
  return Date.UTC(year, month - 1, day);
}
