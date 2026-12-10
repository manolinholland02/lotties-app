import { addDays, daysBetween, isIsoDate } from './isoDate';
import type { CyclePhase, Estimate, IsoDate } from './types';
import { maxDaysFromStartToEnd } from './validation';

// The calendar method (Decision 3): until the backend's prediction service takes over, the app
// calculates the estimates itself, from the newest period alone. How it handles long periods, days
// before the period and calculated cycles is Decision 23.

// Decision 3's numbers. Onboarding doesn't ask for the cycle length, so every cycle lasts 28 days.
const cycleLength = 28;
const ovulationDaysBeforeNextPeriod = 14;
const fertileDaysBeforeOvulation = 5;

// The next period starts on day 29, so ovulation is on cycle day 15 and the fertile days before it are
// days 10 to 14.
const ovulationCycleDay = cycleLength + 1 - ovulationDaysBeforeNextPeriod;
const firstFertileCycleDay = ovulationCycleDay - fertileDaysBeforeOvulation;

// The longest period the validation allows: 15 days (Decision 8).
const longestPeriod = maxDaysFromStartToEnd + 1;

// A period with both of its days. Once logging exists, a saved period can have no end date yet: the
// caller checks that first, so the calculation never has to guess a period length (Decision 23).
export type PeriodDates = { startDate: IsoDate; endDate: IsoDate };

// The estimate for the day asOf, from the newest period. The day is passed in, so the calculation
// never reads the clock.
export function calculateEstimate(period: PeriodDates, asOf: IsoDate): Estimate {
  const { startDate, endDate } = period;
  // Saved periods and the day come from the app's own code, so invalid ones are a programming mistake.
  for (const day of [startDate, endDate, asOf]) {
    if (!isIsoDate(day)) {
      throw new Error(`Expected a day like YYYY-MM-DD, got ${day}`);
    }
  }
  const periodLength = daysBetween(startDate, endDate) + 1;
  if (periodLength < 1) {
    throw new Error(`A period can't end before it starts: ${startDate} to ${endDate}`);
  }
  if (periodLength > longestPeriod) {
    throw new Error(`A period lasts at most ${longestPeriod} days: ${startDate} to ${endDate}`);
  }

  // The whole cycles from the period's first day to asOf. Math.floor rounds down below zero too, so a
  // day before the period falls in a calculated cycle that ends the day before it (Decision 23).
  const cyclesPassed = Math.floor(daysBetween(startDate, asOf) / cycleLength);
  const cycleStart = addDays(startDate, cyclesPassed * cycleLength);
  const cycleDay = daysBetween(cycleStart, asOf) + 1;
  const nextPeriodStart = addDays(cycleStart, cycleLength);
  // The first ovulation on or after asOf: this cycle's, or the next cycle's once this one has passed.
  const ovulation = addDays(cycleStart, ovulationCycleDay - 1);
  const nextOvulation = cycleDay <= ovulationCycleDay ? ovulation : addDays(ovulation, cycleLength);

  return {
    asOf,
    cycleDay,
    phase: phaseOn(cycleDay, periodLength),
    cycleLength,
    periodLength,
    // Only the cycle that began with the entered period wasn't calculated.
    cycleStartIsCalculated: cyclesPassed !== 0,
    currentPeriodEnd: cycleDay <= periodLength ? addDays(cycleStart, periodLength - 1) : null,
    nextPeriodStart,
    nextPeriodEnd: addDays(nextPeriodStart, periodLength - 1),
    nextOvulation,
    fertileWindowStart: addDays(nextOvulation, -fertileDaysBeforeOvulation),
    fertileWindowEnd: nextOvulation,
  };
}

function phaseOn(cycleDay: number, periodLength: number): CyclePhase {
  // The period comes first. A long one covers fertile days, at 15 days the ovulation day too, and those
  // days are still menstruation (Decision 23).
  if (cycleDay <= periodLength) {
    return 'menstruation';
  }
  if (cycleDay < firstFertileCycleDay) {
    return 'follicular';
  }
  if (cycleDay < ovulationCycleDay) {
    return 'fertile';
  }
  if (cycleDay === ovulationCycleDay) {
    return 'ovulation';
  }
  return 'luteal';
}
