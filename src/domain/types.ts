// The MVP types from the API contract (docs/api-contract.md, "MVP > Types"). Each answer's options are
// a list, and its type is derived from that list, so the question screens and the validation share one
// list of options.

export type IsoDate = string; // "2026-11-24": the user's local day, without a time
export type IsoTimestamp = string; // "2026-11-24T13:05:00Z": ISO 8601 in UTC

// Consent (F-004)
export type ConsentRecord = {
  id: string;
  type: 'health_data';
  granted: boolean;
  policyVersion: string; // the version of the privacy statement the user saw, such as "1.0"
  decidedAt: IsoTimestamp;
};
export type ConsentInput = Pick<ConsentRecord, 'type' | 'granted' | 'policyVersion'>;

// Onboarding answers to questions 1 to 5. null means skipped (Decision 6), and questions 4 and 5 allow
// several answers (Decision 7).
export const cycleRegularityOptions = ['regular', 'irregular', 'unsure'] as const;
export const hormonalContraceptionOptions = ['yes', 'no', 'unsure'] as const;
export const usualFlowOptions = ['light', 'medium', 'heavy', 'varies'] as const;
export const usualComplaintOptions = [
  'cramps',
  'bloating',
  'headache',
  'acne',
  'backache',
  'tenderBreasts',
  'moodSwings',
  'fatigue',
  'appetiteChange',
  'none',
] as const;
export const conditionOptions = [
  'pcos',
  'endometriosis',
  'fibroids',
  'thyroid',
  'pmdd',
  'other',
  'none',
] as const;

export type CycleRegularity = (typeof cycleRegularityOptions)[number];
export type HormonalContraception = (typeof hormonalContraceptionOptions)[number];
export type UsualFlow = (typeof usualFlowOptions)[number];
export type UsualComplaint = (typeof usualComplaintOptions)[number];
export type Condition = (typeof conditionOptions)[number];

export type OnboardingAnswers = {
  cycleRegularity: CycleRegularity | null;
  hormonalContraception: HormonalContraception | null;
  usualFlow: UsualFlow | null;
  usualComplaints: UsualComplaint[] | null;
  conditions: Condition[] | null;
  completedAt: IsoTimestamp;
};
export type OnboardingAnswersInput = Omit<OnboardingAnswers, 'completedAt'>;

// Periods
export type Period = {
  id: string;
  startDate: IsoDate;
  // A date in the future is the expected end of a period that is still going on (Decision 8). null
  // means the end is unknown, which is only possible once logging exists.
  endDate: IsoDate | null;
  source: 'onboarding' | 'log';
};
export type PeriodInput = Omit<Period, 'id'>;

// Estimates: calculated as Decision 3 describes, never stored
export type CyclePhase = 'menstruation' | 'follicular' | 'fertile' | 'ovulation' | 'luteal';
export type Estimate = {
  asOf: IsoDate; // the day the estimate is for
  cycleDay: number; // 1 = the first day of the current cycle
  phase: CyclePhase;
  cycleLength: number; // 28 in the MVP
  periodLength: number; // from the newest period
  // false: the current cycle began with the period the user entered. true: the app calculated when it
  // began, after or before that period (Decision 23).
  cycleStartIsCalculated: boolean;
  currentPeriodEnd: IsoDate | null; // set only during a period
  nextPeriodStart: IsoDate;
  nextPeriodEnd: IsoDate;
  nextOvulation: IsoDate; // the first ovulation on or after asOf
  fertileWindowStart: IsoDate; // the fertile window around nextOvulation
  fertileWindowEnd: IsoDate; // equals nextOvulation
};
