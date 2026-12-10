import { dateParts, daysBetween, isIsoDate, localIsoDate, weekdayIndex } from '@/domain/isoDate';

describe('isIsoDate', () => {
  it.each(['2026-11-24', '2026-12-31', '2028-02-29'])('accepts %s', (value) => {
    expect(isIsoDate(value)).toBe(true);
  });

  it.each([
    ['2026-02-29', '29 February outside a leap year'],
    ['2026-02-30', 'a day that does not exist'],
    ['2026-13-01', 'a month that does not exist'],
    ['2026-11-24T13:05:00Z', 'a timestamp'],
    ['24-11-2026', 'the day first'],
    ['2026-1-5', 'no leading zeros'],
    ['', 'an empty text'],
  ])('rejects %s (%s)', (value) => {
    expect(isIsoDate(value)).toBe(false);
  });
});

describe('daysBetween', () => {
  it('counts whole days, and negative days back', () => {
    expect(daysBetween('2026-11-24', '2026-11-24')).toBe(0);
    expect(daysBetween('2026-11-24', '2026-11-25')).toBe(1);
    expect(daysBetween('2026-11-25', '2026-11-24')).toBe(-1);
  });

  it('counts across a month end, a year end and a leap day', () => {
    expect(daysBetween('2026-11-28', '2026-12-05')).toBe(7);
    expect(daysBetween('2026-12-25', '2027-01-08')).toBe(14);
    expect(daysBetween('2028-02-28', '2028-03-01')).toBe(2);
  });

  // Every test runs in Dutch time (jest.globalSetup.js, Decision 21), where the clocks change twice a
  // year, so a mistake with local time makes this test fail, in CI too.
  it('is not moved by the clocks going forward in March or back in October', () => {
    // In 2026 the clocks go forward on Sunday 29 March and back on Sunday 25 October.
    expect(daysBetween('2026-03-28', '2026-03-30')).toBe(2);
    expect(daysBetween('2026-10-24', '2026-10-26')).toBe(2);
  });
});

describe('dateParts', () => {
  it('gives the year, month (1 to 12) and day as numbers', () => {
    expect(dateParts('2026-03-05')).toEqual({ year: 2026, month: 3, day: 5 });
  });
});

describe('weekdayIndex', () => {
  it('counts from Monday (0) to Sunday (6)', () => {
    expect(weekdayIndex('2026-11-16')).toBe(0); // Monday
    expect(weekdayIndex('2026-11-20')).toBe(4); // Friday
    // Sundays, where JavaScript's own getDay() would give 0. The second is the night the clocks go back.
    expect(weekdayIndex('2026-11-22')).toBe(6);
    expect(weekdayIndex('2026-10-25')).toBe(6);
  });
});

describe('localIsoDate', () => {
  // The tests run in Dutch time (Decision 21), so these are the Dutch calendar days.
  it('gives the local day, also just after midnight on the nights the clocks change', () => {
    // Clocks forward on Sunday 29 March 2026.
    expect(localIsoDate(new Date('2026-03-28T23:30:00Z'))).toBe('2026-03-29'); // 00:30 winter time
    expect(localIsoDate(new Date('2026-03-29T21:30:00Z'))).toBe('2026-03-29'); // 23:30 summer time
    expect(localIsoDate(new Date('2026-03-29T22:30:00Z'))).toBe('2026-03-30'); // 00:30 summer time
    // Clocks back on Sunday 25 October 2026.
    expect(localIsoDate(new Date('2026-10-24T22:30:00Z'))).toBe('2026-10-25'); // 00:30 summer time
    expect(localIsoDate(new Date('2026-10-25T22:30:00Z'))).toBe('2026-10-25'); // 23:30 winter time
    expect(localIsoDate(new Date('2026-10-25T23:30:00Z'))).toBe('2026-10-26'); // 00:30 winter time
  });
});
