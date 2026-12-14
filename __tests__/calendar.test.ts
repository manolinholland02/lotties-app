import {
  canOpenNextMonth,
  canPickDay,
  isPicked,
  monthWeeks,
  pickDay,
  type PeriodSelection,
} from '@/domain/calendar';

// Every test runs in Dutch time (Decision 21), with real dates. Today is Tuesday 15 December 2026.
const today = '2026-12-15';
const nothing: PeriodSelection = { start: null, end: null };

describe('monthWeeks', () => {
  it('fills October 2025 to whole weeks, Monday first: 5 weeks', () => {
    const weeks = monthWeeks('2025-10-21');
    expect(weeks).toHaveLength(5);
    expect(weeks[0]).toEqual([
      '2025-09-29',
      '2025-09-30',
      '2025-10-01',
      '2025-10-02',
      '2025-10-03',
      '2025-10-04',
      '2025-10-05',
    ]);
    expect(weeks[4]).toEqual([
      '2025-10-27',
      '2025-10-28',
      '2025-10-29',
      '2025-10-30',
      '2025-10-31',
      '2025-11-01',
      '2025-11-02',
    ]);
  });

  it.each([
    // 1 March 2026 is a Sunday, so the month starts on the last day of a week.
    ['March 2026', '2026-03-01', 6, '2026-02-23', '2026-04-05'],
    // 1 February 2027 is a Monday and the month has 28 days: exactly four weeks.
    ['February 2027', '2027-02-10', 4, '2027-02-01', '2027-02-28'],
    // The last week of December 2026 runs on into January 2027.
    ['December 2026', '2026-12-15', 5, '2026-11-30', '2027-01-03'],
  ])('gives %s as many weeks as it needs', (_, month, weekCount, firstDay, lastDay) => {
    const weeks = monthWeeks(month);
    expect(weeks).toHaveLength(weekCount);
    expect(weeks[0][0]).toBe(firstDay);
    expect(weeks[weekCount - 1][6]).toBe(lastDay);
  });

  it('gives the same weeks for any day in the month', () => {
    expect(monthWeeks('2025-10-31')).toEqual(monthWeeks('2025-10-01'));
  });

  it('refuses a day that is not real', () => {
    expect(() => monthWeeks('2025-02-30')).toThrow('Expected a day like YYYY-MM-DD, got 2025-02-30');
  });
});

describe('pickDay', () => {
  it.each<[string, PeriodSelection, string, PeriodSelection]>([
    ['the first tap picks the first day', nothing, '2025-10-21', { start: '2025-10-21', end: null }],
    [
      'the first day tapped again gives a one-day period',
      { start: '2025-10-21', end: null },
      '2025-10-21',
      { start: '2025-10-21', end: '2025-10-21' },
    ],
    [
      'a later day is the last day',
      { start: '2025-10-21', end: null },
      '2025-10-27',
      { start: '2025-10-21', end: '2025-10-27' },
    ],
    [
      'a day before the first day starts again from there',
      { start: '2025-10-21', end: null },
      '2025-10-14',
      { start: '2025-10-14', end: null },
    ],
    [
      'once both days are picked, a tap starts a new period',
      { start: '2025-10-21', end: '2025-10-27' },
      '2025-10-24',
      { start: '2025-10-24', end: null },
    ],
  ])('%s', (_, selection, day, picked) => {
    expect(pickDay(selection, day)).toEqual(picked);
  });

  it('refuses a day that is not real', () => {
    expect(() => pickDay(nothing, '2025-02-30')).toThrow('got 2025-02-30');
  });
});

describe('canPickDay', () => {
  describe('for a first day', () => {
    it.each([
      ['today', '2026-12-15', true],
      ['tomorrow', '2026-12-16', false],
      ['exactly 7 days ahead', '2026-12-22', false],
      ['a day more than 28 days ago', '2026-10-01', true],
    ])('%s: %s can be picked: %s', (_, day, allowed) => {
      expect(canPickDay(nothing, day, today)).toBe(allowed);
    });

    it('is the same once both days are picked, since the next tap starts a new period', () => {
      const both: PeriodSelection = { start: '2026-12-01', end: '2026-12-05' };
      expect(canPickDay(both, '2026-12-15', today)).toBe(true);
      expect(canPickDay(both, '2026-12-16', today)).toBe(false);
    });
  });

  describe('for a last day', () => {
    // A period still going on: it began two days ago.
    const stillGoingOn: PeriodSelection = { start: '2026-12-13', end: null };

    it.each([
      ['the first day itself, for a one-day period', '2026-12-13', true],
      ['tomorrow, as the expected end (Decision 8)', '2026-12-16', true],
      ['exactly 14 days after the first day', '2026-12-27', true],
      ['15 days after the first day: the period would be too long', '2026-12-28', false],
      ['a day before the first day, as a new first day', '2026-12-01', true],
    ])('%s: %s can be picked: %s', (_, day, allowed) => {
      expect(canPickDay(stillGoingOn, day, today)).toBe(allowed);
    });
  });

  it('refuses a day or a today that is not real', () => {
    expect(() => canPickDay(nothing, '2026-02-30', today)).toThrow('got 2026-02-30');
    expect(() => canPickDay(nothing, '2026-12-01', '15-12-2026')).toThrow('got 15-12-2026');
  });
});

describe('canOpenNextMonth', () => {
  it('keeps the next month closed in today’s month while a first day is picked', () => {
    expect(canOpenNextMonth(nothing, '2026-12-01', today)).toBe(false);
  });

  it('opens a month that has days up to today', () => {
    expect(canOpenNextMonth(nothing, '2026-11-01', today)).toBe(true);
  });

  it('opens the next month when a first day near the end of the month allows a last day in it', () => {
    // From 28 December, the last day can be up to 11 January, so January has days to pick.
    const lateDecember: PeriodSelection = { start: '2026-12-28', end: null };
    expect(canOpenNextMonth(lateDecember, '2026-12-01', '2026-12-30')).toBe(true);
    // From 10 December, the last day can be up to 24 December: January has none.
    const earlyDecember: PeriodSelection = { start: '2026-12-10', end: null };
    expect(canOpenNextMonth(earlyDecember, '2026-12-01', today)).toBe(false);
  });
});

describe('isPicked', () => {
  it('picks nothing before the first tap', () => {
    expect(isPicked(nothing, '2025-10-21')).toBe(false);
  });

  it('picks only the first day while the last day is not picked yet', () => {
    const firstOnly: PeriodSelection = { start: '2025-10-21', end: null };
    expect(isPicked(firstOnly, '2025-10-21')).toBe(true);
    expect(isPicked(firstOnly, '2025-10-22')).toBe(false);
  });

  it.each([
    ['2025-10-29', false],
    ['2025-10-30', true],
    ['2025-11-01', true],
    ['2025-11-02', true],
    ['2025-11-03', false],
  ])('picks the days of a period across two months: %s is picked: %s', (day, picked) => {
    expect(isPicked({ start: '2025-10-30', end: '2025-11-02' }, day)).toBe(picked);
  });

  it('refuses a day that is not real', () => {
    expect(() => isPicked(nothing, '2025-02-30')).toThrow('got 2025-02-30');
  });
});
