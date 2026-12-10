import { t } from '@/i18n';

import { dateParts, daysBetween, isIsoDate, weekdayIndex } from './isoDate';
import type { IsoDate } from './types';

// The one place that writes dates (Decisions 5 and 22). Every function gets the day it describes as an
// IsoDate and, where the words depend on it, today as well: none of them reads the clock. The words come
// from the 'date.*' texts in nl.ts. They are lowercase, and capitalize() gives a date standing on its own
// a capital, such as 'Ma' or 'Vandaag'.

// Monday first, as the calendar and the week strip show the days.
const weekdays = [
  { name: 'date.monday', short: 'date.mondayShort' },
  { name: 'date.tuesday', short: 'date.tuesdayShort' },
  { name: 'date.wednesday', short: 'date.wednesdayShort' },
  { name: 'date.thursday', short: 'date.thursdayShort' },
  { name: 'date.friday', short: 'date.fridayShort' },
  { name: 'date.saturday', short: 'date.saturdayShort' },
  { name: 'date.sunday', short: 'date.sundayShort' },
] as const;

const months = [
  { name: 'date.january', short: 'date.januaryShort' },
  { name: 'date.february', short: 'date.februaryShort' },
  { name: 'date.march', short: 'date.marchShort' },
  { name: 'date.april', short: 'date.aprilShort' },
  { name: 'date.may', short: 'date.mayShort' },
  { name: 'date.june', short: 'date.juneShort' },
  { name: 'date.july', short: 'date.julyShort' },
  { name: 'date.august', short: 'date.augustShort' },
  { name: 'date.september', short: 'date.septemberShort' },
  { name: 'date.october', short: 'date.octoberShort' },
  { name: 'date.november', short: 'date.novemberShort' },
  { name: 'date.december', short: 'date.decemberShort' },
] as const;

type Length = 'name' | 'short';

type DayWordingFields = {
  words: string; // on its own: 'morgen', 'vrijdag', 'maandag 23 november'
  inSentence: string; // in a sentence: 'morgen', 'op vrijdag', 'op maandag 23 november'
  short: string; // only a dated day is shortened: 'ma 23 nov'
  spoken: string; // for screen readers, always the full date: 'morgen, vrijdag 11 december'
  spokenInSentence: string; // the same in a sentence: 'op vrijdag 11 december'
};

// A discriminated union: kind tells which case it is, and only a dated day has two lines.
export type DayWording =
  | ({ kind: 'today' | 'tomorrow' | 'weekday' } & DayWordingFields)
  | ({ kind: 'date'; lines: [weekday: string, date: string] } & DayWordingFields);

// An upcoming day as Decision 5 words it: 'vandaag', 'morgen', a weekday for 2 to 6 days ahead, and the
// weekday and date for 7 or more days ahead. A day before today gets its full date (Decision 22).
export function describeDay(day: IsoDate, today: IsoDate): DayWording {
  const daysAhead = daysBetween(checked(today), checked(day));
  const date = fullDate(day, today);
  const spokenInSentence = t('date.on', { day: date.words });

  if (daysAhead === 0 || daysAhead === 1) {
    const relative = t(daysAhead === 0 ? 'date.today' : 'date.tomorrow');
    const spoken = t('date.relativeSpoken', { relative, date: date.words });
    return {
      kind: daysAhead === 0 ? 'today' : 'tomorrow',
      words: relative,
      inSentence: relative,
      short: relative,
      spoken,
      spokenInSentence: spoken,
    };
  }
  if (daysAhead >= 2 && daysAhead <= 6) {
    return {
      kind: 'weekday',
      words: date.weekday,
      inSentence: t('date.on', { day: date.weekday }),
      short: date.weekday,
      spoken: date.words,
      spokenInSentence,
    };
  }
  return {
    kind: 'date',
    words: date.words,
    inSentence: spokenInSentence,
    short: date.short,
    lines: [date.weekday, date.dayMonth],
    spoken: date.words,
    spokenInSentence,
  };
}

// The full date of any day, past or future, such as 'maandag 7 december', for a calendar day's or a week
// strip day's accessible name. It shows the year only for a day in an earlier year than today.
export function describeDate(
  day: IsoDate,
  today: IsoDate,
): { words: string; short: string; spoken: string } {
  checked(today);
  const { words, short } = fullDate(checked(day), today);
  return { words, short, spoken: words };
}

// A date without its weekday, such as '1 november 2025' under the privacy statement (Decision 31). Like
// every date, it shows the year only for a day in an earlier year than today.
export function describeDateWithoutWeekday(
  day: IsoDate,
  today: IsoDate,
): { words: string; spoken: string } {
  const withYear = dateParts(checked(day)).year < dateParts(checked(today)).year;
  const words = dayMonth(day, 'name', withYear);
  return { words, spoken: words };
}

// A picked period: '21 t/m 27 okt', '28 okt t/m 3 nov' across two months, or '21 okt' for one day.
// It shows a year only when the period ended in an earlier year than today: '14 t/m 19 okt 2025'.
export function describePeriod(
  start: IsoDate,
  end: IsoDate,
  today: IsoDate,
): { words: string; spoken: string } {
  if (daysBetween(checked(start), checked(end)) < 0) {
    throw new Error(`A period can't end before it starts: ${start} to ${end}`);
  }
  const first = dateParts(start);
  const last = dateParts(end);
  const withYear = last.year < dateParts(checked(today)).year;
  const endWords = dayMonth(end, 'short', withYear);
  const endSpoken = dayMonth(end, 'name', withYear);
  if (start === end) {
    return { words: endWords, spoken: endSpoken };
  }

  // The start shows only what differs from the end: no month within one month, and no year within one year.
  const sameYear = first.year === last.year;
  const sameMonth = sameYear && first.month === last.month;
  const startWords = sameMonth ? String(first.day) : dayMonth(start, 'short', withYear && !sameYear);
  const startSpoken = sameMonth ? String(first.day) : dayMonth(start, 'name', withYear && !sameYear);
  return {
    words: t('date.range', { start: startWords, end: endWords }),
    spoken: t('date.rangeSpoken', { start: startSpoken, end: endSpoken }),
  };
}

// The weekday labels above the calendar and the week strip, Monday first: 'ma' spoken as 'maandag'.
export function weekdayLabels(): { label: string; spoken: string }[] {
  return weekdays.map((weekday) => ({ label: t(weekday.short), spoken: t(weekday.name) }));
}

// The title of a month in the calendar, always with its year: 'oktober 2025'.
export function monthTitle(day: IsoDate): string {
  const { year, month } = dateParts(checked(day));
  return t('date.monthTitle', { month: t(months[month - 1].name), year });
}

// The number of a day in the calendar and the week strip: '5', not '05'.
export function dayNumber(day: IsoDate): string {
  return String(dateParts(checked(day)).day);
}

// Gives a date that stands on its own a capital: 'vandaag' becomes 'Vandaag', 'ma' becomes 'Ma'.
// The first letter is enough: no date word starts with 'ij', the one Dutch pair written as 'IJ'.
export function capitalize(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

// The parts of a day's full date, in words.
function fullDate(day: IsoDate, today: IsoDate) {
  const withYear = dateParts(day).year < dateParts(today).year;
  const weekdayKeys = weekdays[weekdayIndex(day)];
  const weekday = t(weekdayKeys.name);
  const dayMonthWords = dayMonth(day, 'name', withYear);
  return {
    weekday,
    dayMonth: dayMonthWords,
    words: t('date.weekdayDate', { weekday, date: dayMonthWords }),
    short: t('date.weekdayDate', {
      weekday: t(weekdayKeys.short),
      date: dayMonth(day, 'short', withYear),
    }),
  };
}

// '23 november', '23 nov', or with the year: '23 november 2025'.
function dayMonth(day: IsoDate, length: Length, withYear: boolean): string {
  const { year, month, day: dayOfMonth } = dateParts(day);
  const monthWord = t(months[month - 1][length]);
  return withYear
    ? t('date.dayMonthYear', { day: dayOfMonth, month: monthWord, year })
    : t('date.dayMonth', { day: dayOfMonth, month: monthWord });
}

// Dates come from the app's own code, so an invalid one is a programming mistake: fail loudly.
function checked(day: IsoDate): IsoDate {
  if (!isIsoDate(day)) {
    throw new Error(`Expected a day like YYYY-MM-DD, got ${day}`);
  }
  return day;
}
