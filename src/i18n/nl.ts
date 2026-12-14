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

  // The privacy statement (Decision 31): version 1.0, exactly as in Figma. A new text needs a new
  // version in src/domain/privacyStatement.ts (Decision 15). {date} is a date such as '1 november 2025'.
  'privacyStatement.title': 'Privacyverklaring',
  'privacyStatement.intro':
    'Hier lees je welke gegevens Lotties gebruikt, waarvoor, en wat je rechten zijn.',
  'privacyStatement.whoTitle': 'Wie zijn wij?',
  'privacyStatement.whoBody':
    'Lotties is een app van Underwear Innovations B.V. Wij zijn verantwoordelijk voor je gegevens. Vragen over je privacy? Mail naar privacy@lottiesperiod.com.',
  'privacyStatement.dataTitle': 'Welke gegevens gebruiken we?',
  'privacyStatement.dataBody':
    'Voor je account: je naam en e-mailadres. Alleen als je toestemming geeft, ook je cyclus- en gezondheidsgegevens: je menstruatie, je antwoorden op de vragen (bijvoorbeeld over anticonceptie, klachten en aandoeningen) en wat je logt.',
  'privacyStatement.purposeTitle': 'Waarvoor?',
  'privacyStatement.purposeBody':
    'Om je account te laten werken, je cyclus bij te houden en je schattingen en inzichten te tonen. Voor iets anders vragen we je eerst apart toestemming.',
  'privacyStatement.groundsTitle': 'Op welke grond?',
  'privacyStatement.groundsBody':
    'Je cyclus- en gezondheidsgegevens gebruiken we alleen met je uitdrukkelijke toestemming (AVG artikel 9 lid 2 sub a). Je naam en e-mailadres hebben we nodig voor je account (AVG artikel 6 lid 1 sub b).',
  'privacyStatement.estimatesTitle': 'Hoe maken we schattingen?',
  'privacyStatement.estimatesBody':
    'De app berekent ze automatisch op basis van je cyclus. Het zijn schattingen: geen medisch advies en geen anticonceptie.',
  'privacyStatement.retentionTitle': 'Hoe lang bewaren we je gegevens?',
  'privacyStatement.retentionBody':
    'Zolang je de app gebruikt. Trek je je toestemming in, dan verwijderen we je cyclusgegevens binnen 30 dagen. Verwijder je je account, dan verwijderen we al je gegevens.',
  'privacyStatement.sharingTitle': 'Met wie delen we je gegevens?',
  'privacyStatement.sharingBody':
    'We verkopen je gegevens niet en delen ze niet met adverteerders. Alleen onze hostingpartij bewaart ze voor ons, versleuteld en in de EU.',
  'privacyStatement.rightsTitle': 'Wat zijn je rechten?',
  'privacyStatement.rightsBody':
    'Je mag je gegevens inzien, laten verbeteren, downloaden en laten verwijderen. Je kunt je toestemming altijd intrekken in Profiel › Privacy. Ben je het niet eens met hoe we met je gegevens omgaan? Dan kun je een klacht indienen bij de Autoriteit Persoonsgegevens.',
  'privacyStatement.under16Title': 'Ben je jonger dan 16?',
  'privacyStatement.under16Body':
    'Dan moet je ouder of verzorger toestemming geven voor het gebruik van je cyclusgegevens.',
  'privacyStatement.version': 'Versie {version} · {date}',

  // The month calendar (Decision 32): the names of its arrows. Its title and weekdays come from 'date.*'.
  'calendar.previousMonth': 'Vorige maand',
  'calendar.nextMonth': 'Volgende maand',
} satisfies Record<string, string>;
