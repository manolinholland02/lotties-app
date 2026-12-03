import { daysBetween, isIsoDate } from '@/domain/isoDate';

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

  describe('in a time zone with clock changes', () => {
    const originalTimeZone = process.env.TZ;
    // CI runs in UTC, which has no clock changes, so run these in Dutch time to show that a clock
    // change can't move a day.
    beforeAll(() => {
      process.env.TZ = 'Europe/Amsterdam';
    });
    afterAll(() => {
      // Assigning undefined would store the text "undefined", so remove the setting instead.
      if (originalTimeZone === undefined) {
        delete process.env.TZ;
      } else {
        process.env.TZ = originalTimeZone;
      }
    });

    it('is not moved by the clocks going forward in March or back in October', () => {
      // In 2026 the clocks go forward on Sunday 29 March and back on Sunday 25 October.
      expect(daysBetween('2026-03-28', '2026-03-30')).toBe(2);
      expect(daysBetween('2026-10-24', '2026-10-26')).toBe(2);
    });
  });
});
