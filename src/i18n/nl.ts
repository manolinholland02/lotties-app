// Every text users see, in Dutch (Decision 9). Keys are '<screen>.<text>', grouped by screen with a
// comment above each screen's texts. Words that several screens share use a shared group instead, such
// as 'date.<text>'. Placeholders are written {name}, for example 'Je menstruatie begint {day}' (Your
// period starts {day}), where {day} is 'op vrijdag' (on Friday) or 'morgen' (tomorrow). Each screen
// issue adds its own texts.
export const nl = {
  // Dates (Decisions 5 and 22): the day words, the weekday and month names with their short forms, and
  // the patterns that put them together. Only src/domain/dateWording.ts uses these.
  'date.today': 'vandaag',
  'date.tomorrow': 'morgen',

  'date.monday': 'maandag',
  'date.tuesday': 'dinsdag',
  'date.wednesday': 'woensdag',
  'date.thursday': 'donderdag',
  'date.friday': 'vrijdag',
  'date.saturday': 'zaterdag',
  'date.sunday': 'zondag',
  'date.mondayShort': 'ma',
  'date.tuesdayShort': 'di',
  'date.wednesdayShort': 'wo',
  'date.thursdayShort': 'do',
  'date.fridayShort': 'vr',
  'date.saturdayShort': 'za',
  'date.sundayShort': 'zo',

  'date.january': 'januari',
  'date.february': 'februari',
  'date.march': 'maart',
  'date.april': 'april',
  'date.may': 'mei',
  'date.june': 'juni',
  'date.july': 'juli',
  'date.august': 'augustus',
  'date.september': 'september',
  'date.october': 'oktober',
  'date.november': 'november',
  'date.december': 'december',
  'date.januaryShort': 'jan',
  'date.februaryShort': 'feb',
  'date.marchShort': 'mrt',
  'date.aprilShort': 'apr',
  'date.mayShort': 'mei',
  'date.juneShort': 'jun',
  'date.julyShort': 'jul',
  'date.augustShort': 'aug',
  'date.septemberShort': 'sep',
  'date.octoberShort': 'okt',
  'date.novemberShort': 'nov',
  'date.decemberShort': 'dec',

  // '23 november' (23 November), and '23 november 2025' for a day in an earlier year
  'date.dayMonth': '{day} {month}',
  'date.dayMonthYear': '{day} {month} {year}',
  // 'maandag 23 november' (Monday 23 November), or 'ma 23 nov' in short
  'date.weekdayDate': '{weekday} {date}',
  // 'op vrijdag' (on Friday): only a weekday or a date gets "op", never 'vandaag' or 'morgen'
  'date.on': 'op {day}',
  // 'morgen, vrijdag 11 december' (tomorrow, Friday 11 December): what screen readers hear
  'date.relativeSpoken': '{relative}, {date}',
  // '21 t/m 27 okt' (21 to 27 Oct), spoken '21 tot en met 27 oktober' (21 up to and including 27 October)
  'date.range': '{start} t/m {end}',
  'date.rangeSpoken': '{start} tot en met {end}',
  // 'oktober 2025' (October 2025), the title of a month in the calendar
  'date.monthTitle': '{month} {year}',

  // The screen header (Decision 27), on the screens reached from Profile
  'screenHeader.back': 'Terug',

  // The onboarding controls (Decision 29), on the five questions. In 'Vraag 2 van 5' (Question 2 of
  // 5), {step} is the question the user is on and {total} the number of questions.
  'onboarding.previous': 'Vorige',
  'onboarding.next': 'Volgende',
  'onboarding.skip': 'Overslaan',
  'onboarding.progress': 'Vraag {step} van {total}',
} satisfies Record<string, string>;
