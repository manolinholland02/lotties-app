import {
  capitalize,
  dayNumber,
  describeDate,
  describeDateWithoutWeekday,
  describeDay,
  describePeriod,
  monthTitle,
  weekdayLabels,
} from '@/domain/dateWording';

// Decision 5's own example: Monday 16 November 2026. Every test runs in Dutch time (Decision 21).
const monday16November = '2026-11-16';

describe('describeDay', () => {
  it('says "vandaag" (today), and screen readers also hear the date', () => {
    expect(describeDay('2026-11-16', monday16November)).toEqual({
      kind: 'today',
      words: 'vandaag',
      inSentence: 'vandaag',
      short: 'vandaag',
      spoken: 'vandaag, maandag 16 november',
      spokenInSentence: 'vandaag, maandag 16 november',
    });
  });

  it('says "morgen" (tomorrow), without "op" in a sentence', () => {
    expect(describeDay('2026-11-17', monday16November)).toEqual({
      kind: 'tomorrow',
      words: 'morgen',
      inSentence: 'morgen',
      short: 'morgen',
      spoken: 'morgen, dinsdag 17 november',
      spokenInSentence: 'morgen, dinsdag 17 november',
    });
  });

  it('says only the weekday 2 to 6 days ahead', () => {
    expect(describeDay('2026-11-18', monday16November)).toEqual({
      kind: 'weekday',
      words: 'woensdag',
      inSentence: 'op woensdag',
      short: 'woensdag',
      spoken: 'woensdag 18 november',
      spokenInSentence: 'op woensdag 18 november',
    });
    expect(describeDay('2026-11-22', monday16November)).toMatchObject({
      kind: 'weekday',
      inSentence: 'op zondag',
    });
  });

  it('gives the weekday and the date exactly 7 days ahead, on two lines and in short', () => {
    expect(describeDay('2026-11-23', monday16November)).toEqual({
      kind: 'date',
      words: 'maandag 23 november',
      inSentence: 'op maandag 23 november',
      short: 'ma 23 nov',
      lines: ['maandag', '23 november'],
      spoken: 'maandag 23 november',
      spokenInSentence: 'op maandag 23 november',
    });
  });

  it('gives a date in the next month', () => {
    expect(describeDay('2026-12-02', monday16November)).toMatchObject({
      inSentence: 'op woensdag 2 december',
      short: 'wo 2 dec',
    });
  });

  it('gives no year to a date in the next year', () => {
    // Thursday 24 December 2026 to Monday 4 January 2027.
    expect(describeDay('2027-01-04', '2026-12-24')).toMatchObject({
      words: 'maandag 4 januari',
      short: 'ma 4 jan',
    });
  });

  it('is not moved by the nights the clocks change', () => {
    // In 2026 the clocks go forward on Sunday 29 March and back on Sunday 25 October.
    expect(describeDay('2026-04-04', '2026-03-28').inSentence).toBe('op zaterdag 4 april');
    expect(describeDay('2026-03-30', '2026-03-29').kind).toBe('tomorrow');
    expect(describeDay('2026-10-30', '2026-10-24').inSentence).toBe('op vrijdag');
    expect(describeDay('2026-10-26', '2026-10-25').kind).toBe('tomorrow');
  });

  it('gives a day before today its full date, never "gisteren" (yesterday)', () => {
    // Thursday 10 December 2026: Wednesday 9 and Monday 7 December are in the past.
    expect(describeDay('2026-12-09', '2026-12-10')).toMatchObject({
      kind: 'date',
      inSentence: 'op woensdag 9 december',
    });
    expect(describeDay('2026-12-07', '2026-12-10').words).toBe('maandag 7 december');
  });

  it('adds the year to a day in an earlier year than today', () => {
    expect(describeDay('2026-12-28', '2027-01-05')).toMatchObject({
      words: 'maandag 28 december 2026',
      short: 'ma 28 dec 2026',
      lines: ['maandag', '28 december 2026'],
    });
  });

  it('refuses something that is not a real day, as the day or as today', () => {
    expect(() => describeDay('2026-02-30', monday16November)).toThrow('Expected a day like YYYY-MM-DD');
    expect(() => describeDay('2026-11-17', '16-11-2026')).toThrow('Expected a day like YYYY-MM-DD');
  });
});

describe('describeDate', () => {
  it('gives the full date of any day, past or future, and its year only for an earlier year', () => {
    expect(describeDate('2026-12-07', '2026-12-10')).toEqual({
      words: 'maandag 7 december',
      short: 'ma 7 dec',
      spoken: 'maandag 7 december',
    });
    expect(describeDate('2027-01-04', '2026-12-10').words).toBe('maandag 4 januari');
    expect(describeDate('2025-10-14', '2026-12-10').words).toBe('dinsdag 14 oktober 2025');
  });

  it.each([
    ['2026-01-15', 'jan'],
    ['2026-02-15', 'feb'],
    ['2026-03-15', 'mrt'],
    ['2026-04-15', 'apr'],
    ['2026-05-15', 'mei'],
    ['2026-06-15', 'jun'],
    ['2026-07-15', 'jul'],
    ['2026-08-15', 'aug'],
    ['2026-09-15', 'sep'],
    ['2026-10-15', 'okt'],
    ['2026-11-15', 'nov'],
    ['2026-12-15', 'dec'],
  ])('shortens %s to "15 %s", without a dot', (day, month) => {
    expect(describeDate(day, '2026-01-01').short).toMatch(new RegExp(`^[a-z]{2} 15 ${month}$`));
  });
});

describe('describeDateWithoutWeekday', () => {
  it('gives the date without its weekday, with its year only for an earlier year', () => {
    // The privacy statement's date, on a day in a later year and on a day in its own year.
    expect(describeDateWithoutWeekday('2025-11-01', '2026-12-10')).toEqual({
      words: '1 november 2025',
      spoken: '1 november 2025',
    });
    expect(describeDateWithoutWeekday('2025-11-01', '2025-12-01')).toEqual({
      words: '1 november',
      spoken: '1 november',
    });
  });

  it('refuses something that is not a real day, as the day or as today', () => {
    expect(() => describeDateWithoutWeekday('2025-02-30', '2026-12-10')).toThrow(
      'Expected a day like YYYY-MM-DD, got 2025-02-30',
    );
    expect(() => describeDateWithoutWeekday('2025-11-01', '10-12-2026')).toThrow(
      'Expected a day like YYYY-MM-DD, got 10-12-2026',
    );
  });
});

describe('describePeriod', () => {
  // Thursday 10 December 2026.
  const today = '2026-12-10';

  it('gives a period within one month', () => {
    expect(describePeriod('2026-10-21', '2026-10-27', today)).toEqual({
      words: '21 t/m 27 okt',
      spoken: '21 tot en met 27 oktober',
    });
  });

  it('gives a period across two months', () => {
    expect(describePeriod('2026-10-28', '2026-11-03', today)).toEqual({
      words: '28 okt t/m 3 nov',
      spoken: '28 oktober tot en met 3 november',
    });
  });

  it('gives a period of one day as that day', () => {
    expect(describePeriod('2026-10-21', '2026-10-21', today)).toEqual({
      words: '21 okt',
      spoken: '21 oktober',
    });
  });

  it('gives no year to a period that is still going on across New Year', () => {
    expect(describePeriod('2026-12-28', '2027-01-03', '2026-12-31').words).toBe('28 dec t/m 3 jan');
  });

  it('gives a last period that ended more than 28 days ago', () => {
    expect(describePeriod('2026-10-01', '2026-10-05', today).words).toBe('1 t/m 5 okt');
  });

  it('adds the year to a period that ended in an earlier year', () => {
    expect(describePeriod('2025-10-14', '2025-10-19', today)).toEqual({
      words: '14 t/m 19 okt 2025',
      spoken: '14 tot en met 19 oktober 2025',
    });
    expect(describePeriod('2024-12-28', '2025-01-03', today).words).toBe('28 dec 2024 t/m 3 jan 2025');
  });

  it('refuses a period that ends before it starts', () => {
    expect(() => describePeriod('2026-10-27', '2026-10-21', today)).toThrow(
      "A period can't end before it starts",
    );
  });
});

describe('labels', () => {
  it('gives the weekday labels Monday first, each with its spoken name', () => {
    expect(weekdayLabels()).toEqual([
      { label: 'ma', spoken: 'maandag' },
      { label: 'di', spoken: 'dinsdag' },
      { label: 'wo', spoken: 'woensdag' },
      { label: 'do', spoken: 'donderdag' },
      { label: 'vr', spoken: 'vrijdag' },
      { label: 'za', spoken: 'zaterdag' },
      { label: 'zo', spoken: 'zondag' },
    ]);
  });

  it('gives the month title with its year, and the day number without a zero', () => {
    expect(monthTitle('2025-10-14')).toBe('oktober 2025');
    expect(dayNumber('2026-12-05')).toBe('5');
  });

  it('capitalises a date that stands on its own', () => {
    expect(capitalize('vandaag')).toBe('Vandaag');
    expect(capitalize('ma')).toBe('Ma');
    expect(capitalize(monthTitle('2025-10-14'))).toBe('Oktober 2025');
    expect(capitalize('')).toBe('');
  });
});
