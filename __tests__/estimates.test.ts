import { calculateEstimate } from '@/domain/estimates';
import type { CyclePhase, IsoDate } from '@/domain/types';

// Every test runs in Dutch time (Decision 21), with real dates. The calendar method doesn't use the
// onboarding answers (Decision 3), so skipped answers can't change an estimate.

// A five-day period from Monday 2 to Friday 6 November 2026.
const november = { startDate: '2026-11-02', endDate: '2026-11-06' };
// Entered at onboarding, more than 28 days before the days tested with it.
const october = { startDate: '2026-10-01', endDate: '2026-10-05' };

describe('calculateEstimate', () => {
  it('starts the cycle on the first day of the period', () => {
    expect(calculateEstimate(november, '2026-11-02')).toEqual({
      asOf: '2026-11-02',
      cycleDay: 1,
      phase: 'menstruation',
      cycleLength: 28,
      periodLength: 5,
      cycleStartIsCalculated: false,
      currentPeriodEnd: '2026-11-06',
      nextPeriodStart: '2026-11-30',
      nextPeriodEnd: '2026-12-04',
      nextOvulation: '2026-11-16',
      fertileWindowStart: '2026-11-11',
      fertileWindowEnd: '2026-11-16',
    });
  });

  it('counts a period still going on up to its expected last day (Decision 8)', () => {
    // Entered on Thursday 10 December: it began on Tuesday 8 December and should end on Saturday 12.
    const stillGoingOn = { startDate: '2026-12-08', endDate: '2026-12-12' };
    expect(calculateEstimate(stillGoingOn, '2026-12-10')).toEqual({
      asOf: '2026-12-10',
      cycleDay: 3,
      phase: 'menstruation',
      cycleLength: 28,
      periodLength: 5,
      cycleStartIsCalculated: false,
      currentPeriodEnd: '2026-12-12',
      nextPeriodStart: '2027-01-05',
      nextPeriodEnd: '2027-01-09',
      nextOvulation: '2026-12-22',
      fertileWindowStart: '2026-12-17',
      fertileWindowEnd: '2026-12-22',
    });
  });

  it.each<[IsoDate, number, CyclePhase]>([
    ['2026-11-06', 5, 'menstruation'], // the period's last day
    ['2026-11-07', 6, 'follicular'],
    ['2026-11-10', 9, 'follicular'], // the day before the fertile window
    ['2026-11-11', 10, 'fertile'], // the fertile window's first day
    ['2026-11-15', 14, 'fertile'], // the day before ovulation
    ['2026-11-16', 15, 'ovulation'],
    ['2026-11-17', 16, 'luteal'], // the day after ovulation
    ['2026-11-29', 28, 'luteal'], // the day before the next period
  ])('makes %s cycle day %i: %s', (asOf, cycleDay, phase) => {
    expect(calculateEstimate(november, asOf)).toMatchObject({ cycleDay, phase });
  });

  it("gives this cycle's fertile window and ovulation up to ovulation day, then the next cycle's", () => {
    expect(calculateEstimate(november, '2026-11-16')).toMatchObject({
      nextOvulation: '2026-11-16',
      fertileWindowStart: '2026-11-11',
      fertileWindowEnd: '2026-11-16',
    });
    expect(calculateEstimate(november, '2026-11-17')).toMatchObject({
      nextOvulation: '2026-12-14',
      fertileWindowStart: '2026-12-09',
      fertileWindowEnd: '2026-12-14',
    });
  });

  it('sets currentPeriodEnd only during the period', () => {
    expect(calculateEstimate(november, '2026-11-06').currentPeriodEnd).toBe('2026-11-06');
    expect(calculateEstimate(november, '2026-11-07').currentPeriodEnd).toBeNull();
  });

  it('puts the next period on the day after cycle day 28, so 7 days after cycle day 22', () => {
    expect(calculateEstimate(november, '2026-11-29')).toMatchObject({
      cycleDay: 28,
      nextPeriodStart: '2026-11-30',
      nextPeriodEnd: '2026-12-04',
    });
    expect(calculateEstimate(november, '2026-11-23')).toMatchObject({
      cycleDay: 22,
      nextPeriodStart: '2026-11-30',
    });
  });

  it('starts a calculated cycle exactly 28 days after the period started', () => {
    expect(calculateEstimate(november, '2026-11-30')).toEqual({
      asOf: '2026-11-30',
      cycleDay: 1,
      phase: 'menstruation',
      cycleLength: 28,
      periodLength: 5,
      cycleStartIsCalculated: true,
      currentPeriodEnd: '2026-12-04',
      nextPeriodStart: '2026-12-28',
      nextPeriodEnd: '2027-01-01',
      nextOvulation: '2026-12-14',
      fertileWindowStart: '2026-12-09',
      fertileWindowEnd: '2026-12-14',
    });
  });

  it('keeps counting cycles forward from a last period more than 28 days ago', () => {
    // On Thursday 10 December two cycles have passed since 1 October, and the third began on 26 November.
    expect(calculateEstimate(october, '2026-12-10')).toEqual({
      asOf: '2026-12-10',
      cycleDay: 15,
      phase: 'ovulation',
      cycleLength: 28,
      periodLength: 5,
      cycleStartIsCalculated: true,
      currentPeriodEnd: null,
      nextPeriodStart: '2026-12-24',
      nextPeriodEnd: '2026-12-28',
      nextOvulation: '2026-12-10',
      fertileWindowStart: '2026-12-05',
      fertileWindowEnd: '2026-12-10',
    });
  });

  it('gives a calculated period the phase menstruation as well', () => {
    // Friday 27 November is day 2 of the period calculated for 26 to 30 November.
    expect(calculateEstimate(october, '2026-11-27')).toMatchObject({
      cycleDay: 2,
      phase: 'menstruation',
      cycleStartIsCalculated: true,
      currentPeriodEnd: '2026-11-30',
    });
  });

  describe('a long or short period (Decision 23)', () => {
    it('stays menstruation on the fertile days it covers', () => {
      const tenDays = { startDate: '2026-11-02', endDate: '2026-11-11' };
      expect(calculateEstimate(tenDays, '2026-11-11')).toMatchObject({
        cycleDay: 10,
        phase: 'menstruation',
      });
      expect(calculateEstimate(tenDays, '2026-11-12')).toMatchObject({ cycleDay: 11, phase: 'fertile' });
    });

    it('stays menstruation on the ovulation day it covers, while the dates are kept', () => {
      // 15 days, the longest a period can be (Decision 8).
      const fifteenDays = { startDate: '2026-11-02', endDate: '2026-11-16' };
      expect(calculateEstimate(fifteenDays, '2026-11-16')).toMatchObject({
        cycleDay: 15,
        phase: 'menstruation',
        periodLength: 15,
        currentPeriodEnd: '2026-11-16',
        nextOvulation: '2026-11-16',
        fertileWindowStart: '2026-11-11',
        fertileWindowEnd: '2026-11-16',
      });
      expect(calculateEstimate(fifteenDays, '2026-11-17')).toMatchObject({
        cycleDay: 16,
        phase: 'luteal',
      });
    });

    it('lasts a single day when the period starts and ends on the same day', () => {
      const oneDay = { startDate: '2026-11-02', endDate: '2026-11-02' };
      expect(calculateEstimate(oneDay, '2026-11-02')).toMatchObject({
        periodLength: 1,
        phase: 'menstruation',
        currentPeriodEnd: '2026-11-02',
        nextPeriodEnd: '2026-11-30',
      });
      expect(calculateEstimate(oneDay, '2026-11-03')).toMatchObject({ phase: 'follicular' });
    });
  });

  it('counts back for a day before the period, as when the phone date is set back (Decision 23)', () => {
    expect(calculateEstimate(november, '2026-11-01')).toEqual({
      asOf: '2026-11-01',
      cycleDay: 28,
      phase: 'luteal',
      cycleLength: 28,
      periodLength: 5,
      cycleStartIsCalculated: true,
      currentPeriodEnd: null,
      nextPeriodStart: '2026-11-02',
      nextPeriodEnd: '2026-11-06',
      nextOvulation: '2026-11-16',
      fertileWindowStart: '2026-11-11',
      fertileWindowEnd: '2026-11-16',
    });
    // 28 days before the period is day 1 of the calculated cycle before it.
    expect(calculateEstimate(november, '2026-10-05')).toMatchObject({
      cycleDay: 1,
      phase: 'menstruation',
      currentPeriodEnd: '2026-10-09',
      nextPeriodStart: '2026-11-02',
    });
  });

  it.each<[IsoDate, boolean]>([
    ['2026-11-01', true], // the day before the entered period
    ['2026-11-02', false], // its first day
    ['2026-11-29', false], // the last day of its cycle
    ['2026-11-30', true], // the first day of the next cycle
  ])('on %s says whether the cycle start was calculated: %s', (asOf, calculated) => {
    expect(calculateEstimate(november, asOf).cycleStartIsCalculated).toBe(calculated);
  });

  it('is not moved by the clocks going forward in March or back in October', () => {
    // In 2026 the clocks go forward on Sunday 29 March and back on Sunday 25 October. Both periods
    // include that night.
    const march = { startDate: '2026-03-27', endDate: '2026-03-31' };
    expect(calculateEstimate(march, '2026-04-02')).toMatchObject({
      cycleDay: 7,
      phase: 'follicular',
      periodLength: 5,
      nextOvulation: '2026-04-10',
      nextPeriodStart: '2026-04-24',
    });
    const october25 = { startDate: '2026-10-23', endDate: '2026-10-27' };
    expect(calculateEstimate(october25, '2026-11-03')).toMatchObject({
      cycleDay: 12,
      phase: 'fertile',
      periodLength: 5,
      nextOvulation: '2026-11-06',
      nextPeriodStart: '2026-11-20',
    });
  });

  it('counts across a year end and 29 February', () => {
    const december = { startDate: '2026-12-20', endDate: '2026-12-24' };
    expect(calculateEstimate(december, '2027-01-05')).toMatchObject({
      cycleDay: 17,
      phase: 'luteal',
      nextPeriodStart: '2027-01-17',
      nextOvulation: '2027-01-31',
    });
    // 2028 is a leap year, so the cycle after 1 February 2028 starts on 29 February.
    const february = { startDate: '2028-02-01', endDate: '2028-02-05' };
    expect(calculateEstimate(february, '2028-03-01')).toMatchObject({
      cycleDay: 2,
      phase: 'menstruation',
      currentPeriodEnd: '2028-03-04',
      nextPeriodStart: '2028-03-28',
    });
  });

  it('throws for input that saved data cannot hold, because the validation refuses it', () => {
    const startNotADay = { startDate: '2026-02-30', endDate: '2026-03-03' };
    const endNotADay = { startDate: '2026-11-02', endDate: '2026-11-31' };
    const endBeforeStart = { startDate: '2026-11-06', endDate: '2026-11-02' };
    // 16 days, one more than the validation allows (Decision 8).
    const sixteenDays = { startDate: '2026-11-02', endDate: '2026-11-17' };
    expect(() => calculateEstimate(startNotADay, '2026-03-10')).toThrow('Expected a day like YYYY-MM-DD');
    expect(() => calculateEstimate(endNotADay, '2026-11-10')).toThrow('Expected a day like YYYY-MM-DD');
    expect(() => calculateEstimate(november, '10-12-2026')).toThrow('Expected a day like YYYY-MM-DD');
    expect(() => calculateEstimate(endBeforeStart, '2026-11-10')).toThrow(
      "A period can't end before it starts",
    );
    expect(() => calculateEstimate(sixteenDays, '2026-11-20')).toThrow('A period lasts at most 15 days');
  });
});
