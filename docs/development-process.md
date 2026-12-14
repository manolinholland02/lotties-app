# Development process

## Overview

This document explains how the Lotties app is developed: how we work, which choices we made and why,
and the feedback we received. Read it when you want to know why the app works the way it does, why it
differs from the Figma design or the requirements, or how a change reaches the app. Decisions are
grouped by the five criteria of the project rubric. They are never rewritten: a changed decision gets a
new entry, and the old one is marked as replaced. Dutch texts from the app are followed by an English
translation in parentheses.

Related documents: [requirements.md](requirements.md) (what the client asked for),
[api-contract.md](api-contract.md) (the data design), [AGENTS.md](../AGENTS.md) (the rules for the
coding agent) and the
[Figma design](https://www.figma.com/design/S4MGs55TP5ueydPZy7Aa4D/-LOCAL--Underwear-Innovations-B.V.).

| Decision | In one sentence | Status |
|---|---|---|
| [1. MVP scope](#decision-1-mvp-scope) | The MVP covers consent-first onboarding, Home and withdrawing consent. | In effect |
| [2. Accounts](#decision-2-accounts) | The MVP has no login; accounts come later through the backend's Keycloak. | In effect |
| [3. Estimates](#decision-3-estimates) | The backend's prediction service will calculate the estimates from the onboarding answers; until then a simple calendar method stands in. | In effect |
| [4. Requirements over design](#decision-4-requirements-over-design) | Where the design and the requirements disagree, the requirement wins. | In effect |
| [5. Dates](#decision-5-dates) | Upcoming events are shown as a day, never as a countdown. | In effect |
| [6. Skipping](#decision-6-skipping) | Every onboarding step can be skipped, and "Overslaan" (Skip) on a question ends the questions. | In effect |
| [7. Multi-choice questions](#decision-7-multi-choice-questions) | Questions 4 and 5 accept several answers. | In effect |
| [8. Ongoing period](#decision-8-ongoing-period) | Someone still on their period picks the day they expect it to end. | In effect |
| [9. Language](#decision-9-language) | All text comes from one translation file, with only Dutch for now. | In effect |
| [10. Accessibility](#decision-10-accessibility) | Accessibility is built into every screen from the start, following WCAG 2.2. | In effect |
| [11. Stack](#decision-11-stack) | Expo, React Native and TypeScript from the course starter, with Expo Router, Jest and React Native Testing Library. | In effect |
| [12. App layers](#decision-12-app-layers) | Routes, screens, components, services, logic, texts and theme each have their own folder under `src/`. | In effect |
| [13. Design system](#decision-13-design-system) | Colours, fonts, components and icons in the code follow the Figma library. | In effect |
| [14. Data storage](#decision-14-data-storage) | Health data stays on the phone, encrypted with SecureStore. | In effect |
| [15. Consent](#decision-15-consent) | Consent is saved as a history and can be withdrawn at any time, which deletes the cycle data. | In effect |
| [16. Backend](#decision-16-backend) | The app builds against its own API contract until the existing backend's specs are available. | In effect |
| [17. Testing](#decision-17-testing) | Unit and component tests run on every pull request; end-to-end tests follow. | In effect |
| [18. Repository rules](#decision-18-repository-rules) | `main` only changes through checked pull requests, adapted to a one-person team. | In effect |
| [19. AI agent](#decision-19-ai-agent) | Claude Code follows written rules and asks before installing, pushing or merging. | In effect |
| [20. Feedback](#decision-20-feedback) | The teacher reviews new work every other week with a simple verdict: approved or needs refinement. | In effect |
| [21. Tests in Dutch time](#decision-21-tests-in-dutch-time) | Every Jest test runs in Dutch time, set once before Jest starts any test file. | In effect |
| [22. Date wording](#decision-22-date-wording) | One place writes every date: a full date for any day, the full date for screen readers, and a year only for earlier years. | In effect |
| [23. Calendar method details](#decision-23-calendar-method-details) | The calendar method counts 28-day cycles both ways from the newest period, lets menstruation win, and says when a cycle's start was calculated. | In effect |
| [24. Storage and consent details](#decision-24-storage-and-consent-details) | Each consent choice is its own entry, kept on this phone only; saves run one at a time, and a no is saved before the cycle data is deleted. | In effect |
| [25. Onboarding answers and periods](#decision-25-onboarding-answers-and-periods) | A new period from onboarding replaces the earlier one, the newest period is the one that started last, and every test gets an empty SecureStore and a console check. | In effect |
| [26. Estimates service](#decision-26-estimates-service) | Estimates check consent, then the day, and come from the newest period that has an end date. | In effect |
| [27. Screen template and header](#decision-27-screen-template-and-header) | Every screen is built in Figma's screen template, with Figma's header on both platforms and dark status bar icons. | In effect |
| [28. Button and Text link](#decision-28-button-and-text-link) | Buttons and text links follow Figma's states, each text link is a link or a button by what it does, and touch areas are measured to reach 44 × 44. | In effect |
| [29. Onboarding controls](#decision-29-onboarding-controls) | The questions get Figma's back and next buttons, and a progress bar that screen readers hear as "Vraag 2 van 5", with "Overslaan" under it. | In effect |
| [30. Answer option and Toggle chip](#decision-30-answer-option-and-toggle-chip) | Answers use Figma's rows and chips, announced as radios or checkboxes, and the question screens decide which answers go together. | In effect |
| [31. Privacy statement screen](#decision-31-privacy-statement-screen) | The statement is shown as designed (version 1.0), its version comes from the one constant that consent saves, and #64 brings a version that matches the MVP. | In effect |
| [32. Month calendar](#decision-32-month-calendar) | Picked days get the pink period circle, tapping again fixes a mistake, and the grid's numbers grow up to 200%. | In effect |
| [33. Month calendar layout](#decision-33-month-calendar-layout) | The calendar's days are 44 points wide where they fit and get narrower rather than cut off, and the app opens on the calendar until the last period screen exists. | In effect |

## How we work

### Planning

- The backlog lives on a GitHub Project board linked to the repository, with four columns: To do,
In progress, Review and Done.
- Every screen and feature is an issue with acceptance criteria. Issues for the MVP sit in the MVP
milestone.

### From issue to `main`

1. Work starts from an issue, on a branch named `feature/<issue>-<short-name>` or

   `bugfix/<issue>-<short-name>`, made from an up-to-date `main`.
2. When Claude Code builds it, it first posts its plan as a comment on the issue and waits for a go.
3. The work ends in a pull request with a title in the Conventional Commits format (for example

   `feat: add consent screen`), `Closes #<issue>`, and the pull request template's checklist filled in.
4. CI runs lint, the type check and all tests on the pull request.
5. After a self-review against the checklist, the pull request is squash-merged and its branch deleted.

   Merging closes the issue and moves it to Done.

### Enforced automatically

| Rule | Enforced by |
|---|---|
| `main` only changes through pull requests | Branch protection |
| Lint, type check and tests pass before merging | CI (GitHub Actions), as a required check |
| The branch includes the latest `main` before merging | Branch protection |
| Review comments are resolved before merging | Branch protection |
| Nobody can bypass these rules, admins included | Branch protection |
| One commit per pull request; branches are deleted after merging | Repository settings |
| No secrets in pushes | Secret scanning with push protection |
| Vulnerable or malicious packages are flagged | Dependabot alerts and malware alerts |
| Code is scanned for security problems | CodeQL, on every pull request and weekly |

### Definition of done

A change is done when lint, the type check and the tests pass, it works on a real phone (in Expo Go),
its acceptance criteria are met, the pull request checklist is ticked, and any new choice is recorded
under [Decisions](#decisions).

### Working with Claude Code

The code is written with Claude Code as a coding agent. Manol writes each issue's specification,
approves the agent's plan, reviews every line and merges only what he can explain. Review is never
handed to an AI. Every correction becomes a rule in `AGENTS.md`, in the same pull request
([Decision 19](#decision-19-ai-agent)).

### Feedback rhythm

New work is shown to the teacher at least every other week ([Decision 20](#decision-20-feedback)). The
verdicts are recorded under [Feedback](#feedback).

## Decisions

### Completeness: what we build

#### Decision 1: MVP scope

- **Decision:** the MVP is the consent-first onboarding with Home, plus withdrawing consent.
  - Welcome leads to consent, which links to the privacy statement.
  - Yes: intro → last period → questions 1–5 → onboarding complete → Home with estimates.
  - No: Home without estimates. Its "Toestemming geven" (Give consent) button leads back to consent.
  - A bottom navigation with Home and Profiel (Profile), a simple Profile with links to Privacy and
  "Over Lotties" (About Lotties), and the Privacy screen with "Toestemming intrekken"
  (Withdraw consent).
  - Home shows a greeting by time of day (no name yet), the week strip (tapping a day updates the line
  under it), the circle with the next event, and the Cyclusdag (Cycle day) and Ovulatie (Ovulation)
  cards.
  - Reopening the app goes straight to Home, with everything entered kept.
  - Not in the MVP: accounts, logging, the calendar and history, the settings rows on Profile,
  notifications, the blog, PDF export, product recommendations (with the tips switch on Privacy), and
  the Logs and Toevoegen (Add) cards on Home.
- **Why:** an MVP is the one flow the app is about, working end to end with real data.
Consent-first onboarding is the entry to everything else and produces the estimates. Withdrawing is
included because the consent screen promises it ("Intrekken kan via Profiel › Privacy" — You can
withdraw via Profile › Privacy), and the GDPR requires withdrawing to be as easy as giving consent.
- **Instead of:** starting with daily logging, the other core flow, which needs the onboarding first;
and leaving withdrawal for later, which would break the consent screen's promise.
- **Based on:** [F-004 Data consent and skipping](requirements.md#f-004),
[F-006 Home screen data](requirements.md#f-006), [NF-003 Onboarding](requirements.md#nf-003);
GDPR article 7(3); the Figma sections "2 Onboarding" and "3 Home" and the Profile and Privacy
screens.
- **Affects:** the MVP milestone on the board and the screens listed above.
- **Status:** In effect

#### Decision 2: Accounts

- **Decision:** the MVP has no login. "Begin nu" (Start now) on Welcome leads straight to consent
instead of to sign-up. Accounts come later through the existing backend, which uses Keycloak for
login, registration and password reset ([API contract](api-contract.md#authentication)).
- **Why:** a real login needs a running backend. A login screen without one would only look right,
and the MVP should only contain screens that really work.
- **Instead of:** a login screen without a backend.
- **Based on:** [F-001 Mandatory account](requirements.md#f-001), [F-002 Login](requirements.md#f-002),
[F-003 Registration](requirements.md#f-003); the API contract.
- **Affects:** Welcome; Profile and the Home greeting show no name.
- **Status:** In effect
- **Revisit when:** the backend and Keycloak are reachable again.

#### Decision 3: Estimates

- **Decision:** the estimates will come from the backend's prediction service, which, according to last
year's backend group, uses medical algorithms based on the onboarding answers. Until it is available,
the app calculates on the phone with the calendar method, behind the same function:
  - cycle length: 28 days, because onboarding does not ask for it; if the last period started more than
  28 days ago, cycles are projected forward from it;
  - period length: from the days picked on the last-period screen;
  - next period: the last period's start plus the cycle length;
  - ovulation: 14 days before the next period;
  - fertile window: the 5 days before ovulation plus the ovulation day.

  The onboarding answers are saved now, so they can be sent to the backend. Once they feed the
  calculation, the app tells the user when skipped answers make the estimates less accurate.
- **Why:** calculating with the answers needs medical sources, and the backend group already built
that. The calendar method is simple, explainable and easy to test, and the screens do not change when
the real calculation takes over. Everything is shown as an estimate: "geen medisch advies en geen
anticonceptie" (no medical advice and no contraception), as the privacy statement says.
- **Instead of:** saving the answers without using them, or only adding a note on Home when an estimate
is less certain. Both leave the answers out of the calculation.
- **Based on:** [F-004 Data consent and skipping](requirements.md#f-004),
[F-006 Home screen data](requirements.md#f-006); the privacy statement; the
[API contract](api-contract.md) (`Estimate` and the `prediction` service).
- **Affects:** `src/domain` (the calculation), `GET /api/estimates`, Home.
- **Status:** In effect
- **Revisit when:** the prediction service's specs are available: which answers it uses, and in what
format.

#### Decision 23: Calendar method details

- **Decision:** the calendar method of [Decision 3](#decision-3-estimates) handles these cases as follows:
  - a period of 10 days or more covers fertile days, and at 15 days the ovulation day too. Those days
  get the phase menstruation, and the fertile window and the ovulation date keep their own fields;
  - a day before the entered period, which only happens when the phone's date is set back, is counted
  back in 28-day cycles with the same formula. The day before the period is day 28 of a calculated
  cycle, and the next period is the entered one;
  - the calculation takes one period, the newest, with both of its days. A period without an end date,
  only possible once logging exists, is refused by its type, so the estimates service checks it first.
  No period length is assumed;
  - the estimate says whether the current cycle began with the period the user entered or was
  calculated (`cycleStartIsCalculated`), so Home can show a calculated period as expected. This is
  version 1.2 of the [API contract](api-contract.md#types);
  - cycles are counted forward from the entered period, however long ago it was. Whether old estimates
  get a limit or a flag is decided in [#53](https://github.com/manolinholland02/lotties-app/issues/53).
- **Why:** the period is what the user notices, and Home still gets the fertile and ovulation dates.
Counting back keeps the estimate working, without an error or a special state, for a day that only a
changed phone date produces. In the MVP every period has an end date (the `endMissing` rule), and
assuming a length is the guess [Decision 8](#decision-8-ongoing-period) turned down. The period from
onboarding is the only one the user enters in the MVP, so from the second cycle on, every period Home
shows is calculated. The design shows expected period days with a dashed outline ("Expected" in the
Calendar day component); without the field, a calculated period would look as certain as an entered
one. Counting forward without a limit is what Decision 3 and #12 ask for, and a limit or a flag is a
product choice of its own.
- **Instead of:** the fertile or ovulation phase winning; an error or no estimate for a day before the
period; a default period length; Home working out whether a cycle was calculated by comparing dates; a
list of periods as input; a limit or a flag right away.
- **Based on:** [F-006 Home screen data](requirements.md#f-006); [Decision 3](#decision-3-estimates) and
[Decision 8](#decision-8-ongoing-period); the Figma "Home - In period" frame and the Calendar day
component; the answers settled with Manol in
[#12](https://github.com/manolinholland02/lotties-app/issues/12).
- **Affects:** `src/domain/estimates.ts`, `addDays` in `src/domain/isoDate.ts`, `Estimate` in
`src/domain/types.ts` and the API contract, the estimates service, the week strip, the circle and the
Home texts.
- **Status:** In effect
- **Revisit when:** the backend's prediction service takes over ([Decision 3](#decision-3-estimates)),
or [#53](https://github.com/manolinholland02/lotties-app/issues/53) decides about old estimates.

#### Decision 26: Estimates service

- **Decision:** `getEstimates(date)`, the app's `GET /api/estimates`, works as follows:
  - it checks consent first, then the day, then looks for a period. It returns `CONSENT_REQUIRED`,
  `VALIDATION_FAILED` for a day that doesn't exist, `NO_PERIOD_DATA`, or the estimate;
  - the estimate comes from the newest period with an end date, and without one it returns
  `NO_PERIOD_DATA`. In the MVP every period has an end date, so that's always the newest period;
  - any day that exists is accepted, also one before the period or far ahead;
  - the rule for the day is `validateEstimateDate` in `src/domain/validation.ts`, next to the other rules
  of the contract;
  - the endpoint line of the [API contract](api-contract.md#endpoints) lists the
  `400 VALIDATION_FAILED` that its validation rules already gave the estimates (version 1.4).
- **Why:** every health-data function checks consent first, and a day that doesn't exist is a mistake
in the call, whatever is stored. The calculation needs both days of a period
([Decision 23](#decision-23-calendar-method-details)), and only a period from logging can lack an end
date. Using the period before it keeps Home's estimates, instead of breaking Home or asking for a period
that was already entered. Decision 23 counts cycles both ways, and
[#53](https://github.com/manolinholland02/lotties-app/issues/53) decides about old periods. One file for
all the rules keeps them in step with the contract, and the endpoint line and the validation rules
disagreed, while #15 asks for the check.
- **Instead of:** `NO_PERIOD_DATA` or an error when the newest period has no end date; looking for a
period before checking the day; a limit on the days.
- **Based on:** [Decision 3](#decision-3-estimates) and
[Decision 23](#decision-23-calendar-method-details); the [API contract](api-contract.md#endpoints);
the answers settled with Manol in [#15](https://github.com/manolinholland02/lotties-app/issues/15).
- **Affects:** `src/services/estimates.ts`, `validateEstimateDate` in `src/domain/validation.ts`, the
API contract, and Home.
- **Status:** In effect
- **Revisit when:** logging is built, because an ongoing logged period is skipped until its end is
entered, or the backend's prediction service takes over ([Decision 3](#decision-3-estimates)).

### User experience: how it looks and reads

#### Decision 4: Requirements over design

- **Decision:** where the Figma design and the requirements disagree, the requirement wins.
  - Dates are shown as a day, never as a countdown ([Decision 5](#decision-5-dates)), so the design's
  "Menstruatie over 4 dagen" (Period in 4 days) and "Over 17 dagen" (In 17 days) change.
  - Logging uses exactly the client's symptom and mood lists, instead of the five example options in
  the design's logging screens. Question 4 in onboarding keeps its own wording, because it asks about
  usual complaints, not about logging.
- **Why:** the requirements list is the client-confirmed scope, and the design shows how to present it.
The rubric asks that the app "adheres to or improves upon" the design.
- **Instead of:** following the design literally, which would break client-confirmed requirements.
- **Based on:** [F-020 Upcoming event dates](requirements.md#f-020),
[F-021 Symptom options](requirements.md#f-021), [F-022 Mood options](requirements.md#f-022); the
rubric's user experience criterion.
- **Affects:** Home (the circle, the line under the week strip and the Ovulatie card) and, later, the
logging screens.
- **Status:** In effect

#### Decision 5: Dates

- **Decision:** upcoming events are shown as the day they happen, worded like this (examples on Monday
16 November):

| The event is… | Dutch | English |
|---|---|---|
| today | Je menstruatie begint vandaag | Your period starts today |
| tomorrow | Je menstruatie begint morgen | Your period starts tomorrow |
| 2–6 days away | Je menstruatie begint op vrijdag | Your period starts on Friday |
| 7 or more days away | Je menstruatie begint op maandag 23 november | Your period starts on Monday 23 November |

  On Home this means:

- the circle reads "Je volgende menstruatie" (Your next period) or "Einde van je menstruatie" (End of
your period), with the day below it, on two lines when a date is included ("maandag" / "23 november");
- the line under the week strip reads, for example, "Vandaag · volgende: menstruatie op vrijdag"
(Today · next: period on Friday);
- the Ovulatie card uses full words when they fit, and the short form "ma 23 nov" (Mon 23 Nov) only
when the full words would need more than two lines, for example with large text. Screen readers
always hear the full words, and dates are never shrunk or cut off.
- **Why:** F-020 rules out countdowns. Adding the month avoids confusion when the date falls in the next
month. The short form keeps every piece of information at the user's chosen text size, which
shrinking or cutting off the text would not.
- **Instead of:** shrinking the date to fit, or cutting it off with "…".
- **Based on:** [F-020 Upcoming event dates](requirements.md#f-020) and
[F-016 Period widget](requirements.md#f-016), both updated to say this; WCAG 2.2 success criterion
1.4.4 (Resize text); the Home designs.
- **Affects:** `src/domain` (the date wording), Home and, later, the period widget.
- **Status:** In effect

#### Decision 6: Skipping

- **Decision:** every onboarding step can be skipped, and the app keeps working with what the user gave.
  - "Overslaan" (Skip) on the intro skips all questions and goes to "Onboarding complete".
  - "Ik weet het niet zeker" (I'm not sure) on the last-period screen skips the period and continues to
  the questions.
  - "Overslaan" (Skip) on a question ends the questions and goes to "Onboarding complete", as in the
  prototype. Questions left unanswered are saved as skipped.
  - Without a last period, Home shows "Onbekend" (Unknown) with a button to enter it.
  - The intro text changes from "Je kunt elke vraag overslaan" (You can skip any question) to "Je kunt
  de vragen op elk moment overslaan" (You can skip the questions at any moment).
- **Why:** F-004 lets the user skip steps without the app blocking them. Ending the questions in one tap
is the fastest way to start, as the prototype shows. The intro text changes so that it promises
exactly what the app does.
- **Instead of:** skipping only the current question, which keeps more answers but takes up to five taps
to finish.
- **Based on:** [F-004 Data consent and skipping](requirements.md#f-004),
[NF-003 Onboarding](requirements.md#nf-003); the navigation in the Figma prototype.
- **Affects:** the onboarding screens (the intro text in Figma too), Home's "Onbekend" state, and
`OnboardingAnswers` in the API contract.
- **Status:** In effect

#### Decision 7: Multi-choice questions

- **Decision:** question 4 (usual complaints) and question 5 (conditions) accept several answers, as the
design shows with chips and checkboxes. "Geen van deze" and "Nee, geen van deze" (None of these, No,
none of these) cannot be combined with other answers: picking one clears the others, and picking
another answer clears it. "Volgende" (Next) stays disabled until an answer is picked, as on questions
1 to 3, although the design shows it enabled: an empty answer isn't valid, and "Overslaan" (Skip) is
the way to go on without answering.
- **Why:** someone can have more than one complaint or condition, for example PCOS and a thyroid
problem.
- **Instead of:** a single answer for question 5, which would force a possibly wrong choice.
- **Based on:** the Figma screens "Q4 Period symptoms" and "Q5 Conditions"; the validation rules in the
[API contract](api-contract.md#validation-rules-400-validation_failed).
- **Affects:** the question screens; `usualComplaints` and `conditions` in the API contract.
- **Status:** In effect

#### Decision 8: Ongoing period

- **Decision:** someone whose period has not ended yet picks the first day and the day they expect it to
end. The first day cannot be after today; the last day can, but never more than 14 days after the
first. The screen stays as designed: "Verder" (Continue) works once both days are picked.
- **Why:** the design only continues once a first and a last day are picked ("Tik nu op de laatste dag"
— Now tap the last day). Without this, someone on their period could only pick today as the last day,
and Home would wrongly say it ends today.
- **Instead of:** continuing with only a first day and assuming a period length, which changes the
design and adds a guess.
- **Based on:** the Figma "Last period" screens; the validation rules in the
[API contract](api-contract.md#validation-rules-400-validation_failed).
- **Affects:** the last-period screen, `Period.endDate`, and Home's "in period" state.
- **Status:** In effect

#### Decision 9: Language

- **Decision:** every text users see comes from one translation file in `src/i18n`. Only Dutch is filled
in.
- **Why:** Dutch is required and English is a "could". Keeping text out of the screens makes English a
later addition instead of a rewrite, and keeps the client's exact wording in one place.
- **Instead of:** Dutch text written directly into the screens.
- **Based on:** [NF-001 Language #1](requirements.md#nf-001), [NF-005 Language #3](requirements.md#nf-005),
[F-021 Symptom options](requirements.md#f-021), [F-022 Mood options](requirements.md#f-022).
- **Affects:** every screen; `src/i18n`.
- **Status:** In effect
- **Revisit when:** English is added.

#### Decision 10: Accessibility

- **Decision:** accessibility is built into every screen from the start.
  - All text has a contrast of at least 4.5:1. Checked in Figma: all 753 texts in the 27 MVP screens
  pass, and the lowest is 4.62.
  - Text follows the phone's text size, and layouts make room for it, as the design's large-text version
  of the intro shows. Text size is never fixed.
  - Every control has a role, an accessible name and a `testID`.
  - Touch targets are at least 44 × 44 points. Small text links get a larger touch area without
  changing how they look.
  - Meaning is never carried by colour alone: the calendar legend gives every meaning its own shape.
  - The MVP has no animations. Later ones follow the phone's reduce-motion setting.
  - Screen readers always hear full words, for example full dates ([Decision 5](#decision-5-dates)).
- **Why:** the app is graded against WCAG 2.2 and an accessibility checklist in Frontend Development 2,
and fixing accessibility afterwards costs far more than building it in. The design already plans for
it on Profile: "Tekstgrootte: Volgt de tekstgrootte van je telefoon" (Text size: follows your phone's
text size), "Minder beweging" (Reduced motion) and "Kleuren én symbolen" (Colours and symbols).
- **Instead of:** adding accessibility after the screens are built.
- **Based on:** WCAG 2.2 success criteria 1.4.1 (Use of colour), 1.4.3 (Contrast), 1.4.4 (Resize text),
2.5.8 (Target size) and 4.1.2 (Name, role, value); the Frontend Development 2 rubric;
[NF-002 Language #2](requirements.md#nf-002).
- **Affects:** every screen and component, and the component tests ([Decision 17](#decision-17-testing)).
- **Status:** In effect

#### Decision 22: Date wording

- **Decision:** one place in the code, `src/domain/dateWording.ts`, writes every date. It uses
[Decision 5](#decision-5-dates)'s wording for upcoming days and adds these rules:
  - every day, past or future, has a full date, such as "maandag 7 december" (Monday 7 December). A day
  before today never becomes "gisteren" (yesterday) and never causes an error;
  - "today" is always the user's real local day. It is passed into the wording, which never reads the
  clock, and one helper turns the phone's clock into today's date. Days are counted in UTC, so a clock
  change can't move a day;
  - screen readers always hear the full date, also for "vandaag" (today), "morgen" (tomorrow) and a
  weekday: "morgen, vrijdag 11 december" (tomorrow, Friday 11 December). Short forms such as
  "ma 23 nov" (Mon 23 Nov) and "t/m" (to) are spoken in full;
  - only a dated day has a short form, such as "ma 23 nov", written without dots;
  - a date shows its year only when it lies in an earlier year than today, such as "14 t/m 19 okt 2025"
  (14 to 19 Oct 2025). Upcoming days never show a year;
  - the words are lowercase, and a helper capitalises them wherever a date stands on its own, as Figma
  does ("Ma" (Mon), "Oktober 2025" (October 2025), "Vandaag · …" (Today · …)). Decision 5's examples
  give the wording, not the capitals;
  - all date words, and the patterns that put them together, including "op" (on) and "t/m", are a shared
  `date.*` group in `nl.ts`.
- **Why:** F-020 and Decision 5 only cover upcoming events, but the calendar, the week strip and a picked
period also need dates, including past ones. Screen-reader users get the exact day as well as the word
sighted users see. A period without a year can be mistaken for this year's. Keeping every date word in
`nl.ts` keeps the wording in one place, and lets English ([NF-005](requirements.md#nf-005)) be added
without code changes.
- **Instead of:** rejecting past days or calling them "gisteren"; screen readers hearing only the visible
word; never or always showing the year; writing "op" and "t/m" in the code.
- **Based on:** [F-020 Upcoming event dates](requirements.md#f-020),
[F-016 Period widget](requirements.md#f-016); [Decision 5](#decision-5-dates),
[Decision 9](#decision-9-language), [Decision 10](#decision-10-accessibility) and
[Decision 21](#decision-21-tests-in-dutch-time); the Figma date texts; the answers settled with Manol in
[#11](https://github.com/manolinholland02/lotties-app/issues/11).
- **Affects:** `src/domain/dateWording.ts`, `src/domain/isoDate.ts`, the `date.*` texts in
`src/i18n/nl.ts`, and every screen that shows a date: the calendar, the week strip, the circle, the
Cycle day and Ovulation cards, and the Home texts.
- **Status:** In effect

#### Decision 27: Screen template and header

- **Decision:** every screen is built in `ScreenTemplate`, and the screens reached from Profile get
`ScreenHeader`:
  - the template fills the screen with `Layout/container`, the light blue that every screen in Figma
  uses, and pads it with the phone's safe areas from `useSafeAreaInsets()`. The bottom inset goes under
  the scrolling content;
  - the content scrolls only when it's taller than the screen, without bouncing on iOS when it fits;
  - the header stays above the scrolling content, unless it's taller than a quarter of the screen, as
  with very large text. Then it scrolls along;
  - the header is Figma's Stacked layout on both platforms, instead of each platform's native header.
  The first navigator hides its own header (`headerShown: false`);
  - `BackButton` is Figma's "Back button", with its text as a prop: "Terug" (Back) in the header and
  "Vorige" (Previous) on the onboarding questions. Figma gives it no pressed state, so while pressed its
  text takes `Text/abstract pressed`;
  - the status bar is the phone's own, with dark icons on every screen
  ([NF-006](requirements.md#nf-006)). What only a real app build can keep light is
  [#59](https://github.com/manolinholland02/lotties-app/issues/59);
  - until the Welcome screen, the start route shows the empty template.
- **Why:** with one template, every screen handles the notch, the home bar, scrolling and the background
the same way. Figma's Screen template is white, but every screen sets it to the container colour. The
safe-area insets work the same on iOS and Android, also under our own header, while
`contentInsetAdjustmentBehavior`, which the expo-native-ui skill advises, only exists on iOS and is
meant for native headers. Figma keeps the header fixed above a frame that scrolls on its own, but with
the largest text the header could take half the screen, so then it scrolls along
([Decision 10](#decision-10-accessibility)). [Decision 13](#decision-13-design-system) has the code
follow Figma on both platforms. Native headers would show the previous screen's name or only an arrow
instead of "Terug", differ between iOS and Android, animate their large titles, and be harder to test;
`@expo/ui`'s native buttons would also be a new package. Building the Back button once follows the rule
for Figma components in `AGENTS.md`. With `style="auto"`, a phone in dark mode would draw white status
bar icons on the light screens. The empty template on the start route lets the status bar be checked
on a phone.
- **Instead of:** native Stack headers and `@expo/ui` buttons, as the expo-native-ui, expo-router and
expo-ui skills advise; `contentInsetAdjustmentBehavior="automatic"`; a header that always stays fixed,
or always scrolls along; a back button inside the header, built again for the onboarding;
`expo-system-ui` now; `style="auto"` for the status bar.
- **Based on:** [NF-006 Dark mode](requirements.md#nf-006);
[Decision 4](#decision-4-requirements-over-design), [Decision 10](#decision-10-accessibility) and
[Decision 13](#decision-13-design-system); the Figma components "Screen template", "Screen header" and
"Back button", and the frames Privacy and Over Lotties; the answers settled with Manol in
[#16](https://github.com/manolinholland02/lotties-app/issues/16).
- **Affects:** `src/components`, `src/app/_layout.tsx`, `src/app/index.tsx`, every screen, the
onboarding controls, and the first navigator.
- **Status:** In effect
- **Revisit when:** the first screen with a header can be checked on a phone at the largest text size,
or the first real app build arrives ([#59](https://github.com/manolinholland02/lotties-app/issues/59)).

#### Decision 28: Button and Text link

- **Decision:** `Button` and `TextLink` follow Figma's components:
  - `Button` has Figma's Primary and Secondary types in the Large size: full width, at least 50 points
  high, and taller when its label wraps. While pressed, it gets Figma's veil (`state.pressed` or
  `state.pressedOnDark`) and inner shadow (`shadows.pressed`). Disabled, it's grey, screen readers hear
  that it's disabled, and it doesn't respond. There's no loading state: a screen that saves disables its
  button meanwhile;
  - `TextLink` has Figma's five types, each with its own text style and colour. While pressed, pink and
  grey links turn a shade deeper, and black and teal links fade to 60% and 75%;
  - a text link's role is a required prop: "link" when it opens another page or website, and "button"
  when it does something on the screen;
  - `useTouchArea` measures a control and gives its `hitSlop` what's missing to reach 44 × 44 points.
  `TextLink` and `BackButton` use it;
  - the props are named `variant`, with Figma's values in lowercase, and both `variant` and `testID` are
  required. There's no `size` prop until a screen needs the Small button, and no `style` prop for
  callers.
- **Why:** [Decision 13](#decision-13-design-system) has the code follow Figma. The faded pressed and
disabled looks of the expo-design-system skill don't match the design, a faded coral button is harder to
read, and a loading state would be a new design element. Every pressed state keeps a contrast above
4.5: Figma checks this, and the lowest, a pressed Primary button, is 4.81. Screen readers say "link" or
"button" after the name, so users know whether a page opens or something happens on the screen, and a
required prop makes every screen choose. A measured `hitSlop` stays right at every text size, smaller
ones included, and for every label, where fixed numbers would fall short
([Decision 10](#decision-10-accessibility)). A required `testID` turns the rule that every control has one
into a check when the code compiles.
- **Instead of:** fading for pressed and disabled, and a loading state, as the expo-design-system skill
advises; always "link", or a role that follows the type; a fixed `hitSlop` per type; a default variant;
a `style` prop for callers.
- **Based on:** [Decision 10](#decision-10-accessibility), [Decision 13](#decision-13-design-system) and
[Decision 27](#decision-27-screen-template-and-header); the Figma components "Button" and "Text link",
with their descriptions; WCAG 2.2 success criteria 1.4.3 (Contrast), 2.5.8 (Target size) and 4.1.2
(Name, role, value); the answers settled with Manol in
[#17](https://github.com/manolinholland02/lotties-app/issues/17).
- **Affects:** `src/components`, `src/theme/shadows.ts`, `src/theme/contrast.ts`, and every screen with
a button or a text link.
- **Status:** In effect
- **Revisit when:** a screen needs the Small button, or a loading state.

#### Decision 29: Onboarding controls

- **Decision:** the controls around the onboarding questions follow Figma:
  - "Vorige" (Previous) is the `BackButton` from the screen header. `NextButton` says "Volgende" (Next)
  with an arrow: black, or grey and announced as disabled until an answer is chosen;
  - Figma gives the Next button no pressed state, so it fades to 60% while pressed, like Figma's black
  text links;
  - `OnboardingProgressBar` fills from 20% at question 1 to 100% at question 5. Screen readers hear the
  question, such as "Vraag 2 van 5" (Question 2 of 5), through `aria-valuetext`, with the position from
  0 to 5 and no extra label;
  - "Overslaan" (Skip) is part of the progress bar, as in Figma: a Subtle text link with the role
  "button";
  - the components hold their own fixed texts, and there's no component for the bottom row: the question
  screen lays out "Vorige" and "Volgende".
- **Why:** [Decision 13](#decision-13-design-system) has the code follow Figma, and Figma's progress bar
contains the "Overslaan" link. Without pressed feedback, a tap seems to do nothing until the next screen
opens. Fading follows Figma's own rule for black text, and keeps a contrast of 5.54. The words "Vraag 2
van 5" tell more than a percentage, and already say what the bar is. Figma places "Vorige" and
"Volgende" as two separate components.
- **Instead of:** no pressed look for "Volgende"; a percentage for screen readers, or a label such as
"Voortgang" (Progress); "Overslaan" placed by each screen; a component for the bottom row; a text prop
on `NextButton`.
- **Based on:** [Decision 6](#decision-6-skipping), [Decision 10](#decision-10-accessibility),
[Decision 13](#decision-13-design-system) and [Decision 28](#decision-28-button-and-text-link); the
Figma components "Back button", "Next button" and "Onboarding progress bar", with their descriptions,
and the question frames; the answers settled with Manol in
[#18](https://github.com/manolinholland02/lotties-app/issues/18).
- **Affects:** `src/components`, the question screens, and connecting the questions.
- **Status:** In effect

#### Decision 30: Answer option and Toggle chip

- **Decision:** the onboarding questions are answered with Figma's two controls:
  - `AnswerOption` has Figma's Radio and Checkbox types: a full-width row, at least 55 points high, with
  the label on the left and Figma's marker on the right. The markers are drawn with react-native-svg
  from Figma's shapes, and hidden from screen readers. A selected row keeps its border in the
  background's colour, so nothing shifts;
  - `ToggleChip` is a pill as wide as its text, at least 40 points high, with its touch area grown to 44
  through `useTouchArea`;
  - both show Figma's pressed look: the veil and the inner shadow;
  - radio rows have the role "radio", and checkbox rows and chips the role "checkbox", with
  `aria-checked`, so screen readers hear whether they're selected;
  - they're controlled: the screen passes `selected`, and a tap reports `onChange`. A radio row always
  reports `true`, so a second tap doesn't clear it; a checkbox row or a chip reports the opposite of what
  it is now;
  - a selected chip shows its state as in Figma: dark instead of light, a contrast of 4.8 between the
  two, and SemiBold text;
  - grouping the radio rows (`role="radiogroup"`) and laying out the chips are for the question screens.
  Figma's Option chip stays out.
- **Why:** [Decision 13](#decision-13-design-system) has the code follow Figma. Showing an SVG file
needs a package the project doesn't have, while drawing Figma's shapes with react-native-svg keeps them
exact, as the icons and the logo do. The role and the state let screen readers say what a tap does and
what's chosen. A controlled control leaves [Decision 7](#decision-7-multi-choice-questions)'s rules to the
screen that knows all the answers. Radio buttons don't clear on a second tap anywhere, and "Overslaan"
(Skip) is the way to go on without answering. A lightness difference above 3:1 can be seen without
seeing colour (WCAG's "use of colour" rule is about hue), and the bolder text adds a second cue, so the
chip meets [Decision 10](#decision-10-accessibility) without a tick that Figma doesn't have.
- **Instead of:** SVG files with an extra package; a radio row that clears on a second tap; a tick on
selected chips; a minimum height of 44 for chips, which would change their look; controls that apply
Decision 7 themselves.
- **Based on:** [Decision 7](#decision-7-multi-choice-questions), [Decision 10](#decision-10-accessibility),
[Decision 13](#decision-13-design-system) and [Decision 28](#decision-28-button-and-text-link); the
Figma components "Answer option", "Radio button", "Checkbox" and "Toggle chip", with their descriptions,
and the question frames; WCAG 2.2 success criteria 1.4.1 (Use of colour) and 4.1.2 (Name, role, value);
the answers settled with Manol in [#19](https://github.com/manolinholland02/lotties-app/issues/19).
- **Affects:** `src/components`, and the question screens.
- **Status:** In effect

#### Decision 31: Privacy statement screen

- **Decision:** the privacy statement screen shows Figma's statement:
  - version 1.0, word for word as in Figma. Its section titles are headings for screen readers, and its
  paragraphs are selectable, so text such as the e-mail address can be copied;
  - its version and date come from `src/domain/privacyStatement.ts`, the constant the consent screen
  saves with every choice. The version line, hidden in Figma, shows them under the statement: "Versie 1.0
  · 1 november 2025" (Version 1.0 · 1 November 2025). The date comes from the date wording, without its
  weekday (`describeDateWithoutWeekday`);
  - version 1.0 describes the full product, not the MVP.
  [#64](https://github.com/manolinholland02/lotties-app/issues/64) writes a version 1.1 that matches the
  MVP, with the client's text, before real users install the app;
  - until the Welcome screen exists, the app opens on the newest finished screen, so that it can be
  checked on a phone: for now the statement. "Terug" (Back) only goes back when there is a screen to go
  back to.
- **Why:** before someone gives consent, the GDPR requires telling them what the app does with their
data (articles 12 and 13), and the saved version proves which text they saw
([Decision 15](#decision-15-consent)). Headings let screen reader users find a section in a long text.
The client is responsible for the statement, so the code doesn't rewrite it, and #28 keeps a new text
out of scope. A date without its weekday matches Figma, and keeps every date in one place
([Decision 22](#decision-22-date-wording)). Until Welcome exists, opening on the newest finished screen
is how each new screen can be checked on a phone.
- **Instead of:** writing the MVP's text in #28, or keeping the mismatch without a follow-up; the full
date with its weekday, or the date written into `nl.ts`; no phone check until another screen links to
the statement.
- **Based on:** [F-004 Data consent and skipping](requirements.md#f-004);
[Decision 15](#decision-15-consent), [Decision 22](#decision-22-date-wording) and
[Decision 27](#decision-27-screen-template-and-header); the Figma frame "Onboarding - Privacy statement";
GDPR articles 12 and 13; the answers settled with Manol in
[#28](https://github.com/manolinholland02/lotties-app/issues/28).
- **Affects:** `src/screens`, `src/app`, `src/domain/privacyStatement.ts`, the date wording, the consent
screen, and the Privacy screen.
- **Status:** In effect
- **Revisit when:** [#64](https://github.com/manolinholland02/lotties-app/issues/64) brings version 1.1,
or a newer screen takes over the start route.

#### Decision 32: Month calendar

- **Decision:** the month calendar for picking a period works as follows:
  - each picked day gets Figma's pink period circle, as the last period screens show. #20 asked for the
  band of the Calendar day component, but that is Figma's purple fertile band;
  - the first tap picks the first day and the second tap the last day. Tapping again fixes a mistake: the
  first day tapped twice gives a one-day period, a second tap before the first day starts again from
  that day, and once both days are picked, a tap starts a new period;
  - a first day can't be after today. A last day can be after today, but at most 14 days after the first
  day ([Decision 8](#decision-8-ongoing-period)). Days that can't be picked show in `Text/disabled`, and
  screen readers hear them as dimmed. That's an exception to the 4.5:1 of
  [Decision 10](#decision-10-accessibility), which WCAG allows for controls that can't be used
  (criterion 1.4.3);
  - the day numbers and the weekday letters grow with the phone's text size up to 200% (WCAG criterion
  1.4.4), then stop, so seven days always fit across the phone. Everything else keeps growing, and
  screen readers hear each day's full date. That's an exception to "never fix a text size";
  - a month shows as many weeks as it needs, 4 to 6, Monday first, with the neighbouring months' days,
  which follow the same rules. Earlier months always open, and the next month opens only when it has a
  day that can be picked. The calendar opens on the month of the picked first day, or else today's
  month;
  - the rules are pure functions in `src/domain/calendar.ts`. The screen holds the picked period, and the
  calendar holds the month on show;
  - after a month arrow, screen readers hear the new month.
- **Why:** in the app, pink means a period and purple a fertile day, so the fertile band would make a
period look fertile. Tapping again is the quickest way to fix a wrong tap, without another button. The
limits are the validation's ([Decision 8](#decision-8-ongoing-period)), so the calendar can't make a
period that saving refuses. A lighter grey tells a day that can't be picked apart from a neighbouring
month's day, which can be picked. At 200%, a two-digit number still fits its 44-point cell; beyond it,
the grid would cut numbers off. Pure rules can be tested day by day, like the estimates.
- **Instead of:** the purple band, or a new pink band; ignoring taps until "Selectie wissen" (Clear
selection); `Text/abstract` for days that can't be picked; no limit on the grid's text size, or another
layout for very large text; a limit on earlier months.
- **Based on:** [Decision 8](#decision-8-ongoing-period), [Decision 10](#decision-10-accessibility),
[Decision 13](#decision-13-design-system) and [Decision 22](#decision-22-date-wording); the Figma
components "Month calendar", "Calendar day" and "Month arrow", and the last period frames; WCAG 2.2
success criteria 1.4.3 (Contrast) and 1.4.4 (Resize text); the answers settled with Manol in
[#20](https://github.com/manolinholland02/lotties-app/issues/20).
- **Affects:** `src/domain/calendar.ts`, the month calendar's components, and the last period screen.
- **Status:** In effect

#### Decision 33: Month calendar layout

- **Decision:** the month calendar fits every phone, and the app opens on it until the last period screen
exists:
  - the days are 44 points wide, as in Figma, and centred in the card. In Figma's frame, the card's sides
  are what's left of its 353 points (22 and 23); here they are what's left too, and at least 4 points.
  So seven 44-point days fit a card of 316 points: a phone from 356 points wide, with the last period
  screen's 20-point margins;
  - on a narrower phone, the seven days share the card's width and get narrower, rather than the week
  being cut off. Display Zoom on an iPhone can make the screen 320 points wide: a day is then about
  39 points wide and still 50 high. That's an exception to the 44 × 44 points of
  [Decision 10](#decision-10-accessibility), only on phones narrower than 356 points;
  - Figma's 6 points between the header, the weekdays and the weeks become 8, and the month arrow's
  corners 10 instead of 6: the nearest steps of the theme's scales. The arrow's chevron is the `Icon`'s
  small size, 16 points instead of 14;
  - until the last period screen ([#36](https://github.com/manolinholland02/lotties-app/issues/36)), the
  app opens on the month calendar on its own, so picking a period can be tried on a phone. That
  follows [Decision 31](#decision-31-privacy-statement-screen): until Welcome exists, the start route
  shows the newest finished part, which was the privacy statement. The picked period isn't saved.
- **Why:** WCAG 2.2 requires content to fit a width of 320 points without scrolling sideways
(criterion 1.4.10). A day that's cut off can't be picked at all, while a narrower day can, and stays
above the 24 points WCAG requires (criterion 2.5.8). Display Zoom and Android's larger display sizes are
accessibility settings, so the people who use them need the calendar to work most. The theme's scale
would round the card's sides to 24, which makes the card wider than Figma's own frame.
- **Instead of:** days of a fixed 44 points, which a narrow phone cuts off; sides of 24 points; margins
that shrink on narrow phones, so the card touches the screen's edges; waiting for #36 to try the
calendar on a phone.
- **Based on:** [Decision 10](#decision-10-accessibility), [Decision 13](#decision-13-design-system),
[Decision 31](#decision-31-privacy-statement-screen) and [Decision 32](#decision-32-month-calendar); WCAG
2.2 success criteria 1.4.10 (Reflow) and 2.5.8 (Target size (Minimum)); the Figma component "Month
calendar" and the last period frames.
- **Affects:** `src/components/MonthCalendar.tsx`, `src/components/CalendarDay.tsx`, the start route,
and the last period screen.
- **Status:** In effect
- **Revisit when:** #36 puts the calendar on the last period screen, or Welcome takes over the start
route ([#39](https://github.com/manolinholland02/lotties-app/issues/39)).

### Code quality: how it's built

#### Decision 11: Stack

- **Decision:** the app uses the course's starter: Expo SDK 58 with React Native 0.88, React 19 and
TypeScript in strict mode. Navigation uses Expo Router, as the course's `AGENTS.md` prescribes. Code is
checked with ESLint (Expo's React Native configuration) and TypeScript, and tested with Jest and React
Native Testing Library. Packages are only added with `npx expo install`, which picks versions that
match the Expo SDK.
- **Why:** the rubric grades the React Native ESLint checks. The starter comes with lint, type check and
tests that CI already runs. Expo runs the app on a real phone through Expo Go and builds test versions
with EAS, and strict TypeScript catches mistakes before the code runs.
- **Instead of:** bare React Native, which needs native project setup and has no Expo Go, or a framework
outside the course.
- **Based on:** the rubric's code quality criterion; the study guide ("substantiated use of
frameworks"); the starter repository `ahrnuld/cicd-starter`.
- **Affects:** `package.json`, `app.json`, `eslint.config.js`, `tsconfig.json`.
- **Status:** In effect

#### Decision 12: App layers

- **Decision:** the app stays at the root of the repository, as in the starter, with each kind of code
in its own folder under `src/`:

| Folder | Holds |
|---|---|
| `src/app/` | Expo Router routes only |
| `src/screens/` | one component per screen; data and actions come in through props |
| `src/components/` | reusable parts, one per Figma component |
| `src/services/` | the API contract: one function per endpoint, using SecureStore now and the backend later |
| `src/domain/` | logic without screens: estimates, date wording, validation |
| `src/i18n/` | all texts |
| `src/theme/` | colours, fonts and spacing from Figma |

- **Why:** the starter's CI workflow, setup script and README all expect the app at the root. A
separate `app/` folder only makes sense next to a `backend/` folder in the same repository, and this
project's backend is a separate system ([Decision 16](#decision-16-backend)). Separate layers
let screens be tested without navigation and logic without screens, and let the backend be swapped in
without touching either.
- **Instead of:** a separate `app/` folder, or screens that read and write storage directly.
- **Based on:** the starter repository; the rubric's code quality criterion ("maintainable, readable
and scalable").
- **Affects:** the whole codebase and `AGENTS.md`.
- **Status:** In effect

#### Decision 13: Design system

- **Decision:** the code follows the Figma library.
  - Colours, fonts and text styles come from the Figma variables and styles, and are stored once in
  `src/theme`. Headings use Roboto, other text Open Sans.
  - Each Figma component used on the screens becomes one reusable component with the same name, for
  example `Button`, `AnswerOption` and `PeriodCountdown`.
  - Icons are the Tabler Icons the design uses (MIT licence, credited in the repository) and the custom
  Lotties icons from the Figma file.
- **Why:** one source for every colour and component keeps the screens consistent with the design and
makes changes cheap. Matching names make it easy to trace code back to the design. Crediting the icon
licence keeps the app within its terms.
- **Instead of:** colours written into the screens and one-off components per screen.
- **Based on:** the Figma Components page, variables and text styles; the Tabler Icons licence (MIT);
the rubric's user experience and code quality criteria.
- **Affects:** `src/theme`, `src/components`, and the licence credits in the repository.
- **Status:** In effect

#### Decision 14: Data storage

- **Decision:** consent, answers and periods are stored on the phone with SecureStore
(`expo-secure-store`), behind `src/services`. Health data never goes into AsyncStorage or into logs.
- **Why:** cycle and health data is special-category data under the GDPR. SecureStore encrypts it with
the phone's Keychain (iOS) or Keystore (Android); AsyncStorage would keep it unencrypted.
- **Instead of:** AsyncStorage.
- **Based on:** GDPR article 9; OWASP MASVS (MASVS-STORAGE).
- **Affects:** `src/services` and the security compliance report.
- **Status:** In effect
- **Revisit when:** logging is built. SecureStore is meant for small values, and a growing log needs
another form of encrypted storage.

#### Decision 15: Consent

- **Decision:**
  - consent is asked before any health data is used, and every yes or no is saved as a new record with
  the privacy statement's version (1.0);
  - without a current yes, health data cannot be read or saved, and Home shows no estimates;
  - "Toestemming intrekken" (Withdraw consent) on the Privacy screen saves a no, deletes the answers and
  periods straight away (the privacy statement promises within 30 days), and switches Home to its
  no-estimates state;
  - consent for tips and product recommendations is a separate choice, added together with product
  recommendations.
- **Why:** the GDPR requires explicit consent for health data, and proof of when and for what it was
given; a history of records provides that proof. Withdrawing must be as easy as giving consent.
- **Instead of:** a single yes/no setting, which cannot show when consent was given or for which version
of the privacy statement.
- **Based on:** [F-004 Data consent and skipping](requirements.md#f-004); GDPR articles 7 and 9(2)(a);
the privacy statement; the Figma screens "Onboarding - Consent" and "Privacy"; the
[API contract](api-contract.md#consent-rules).
- **Affects:** the consent, Home and Privacy screens, and `src/services`.
- **Status:** In effect
- **Revisit when:** product recommendations are built ([F-012](requirements.md#f-012)).

#### Decision 24: Storage and consent details

- **Decision:** the storage of [Decision 14](#decision-14-data-storage) and the consent of
[Decision 15](#decision-15-consent) work as follows:
  - the services use `expo-secure-store`, and `expo-crypto` for the record ids. Both are included in
  Expo Go. `app.json` lists the `expo-secure-store` config plugin, which keeps SecureStore data out of
  Android's Auto Backup in real builds, with its Face ID text turned off (`faceIDPermission: false`);
  - every consent record is its own entry (`consent.0`, `consent.1` and so on), with a counter
  (`consent.count`), so a new choice only adds an entry. The answers and the periods have one entry
  each, and all keys are listed in one place, in `src/services/storage.ts`. The storage helper refuses a
  value over 2048 bytes;
  - every entry is saved for this phone only (`WHEN_UNLOCKED_THIS_DEVICE_ONLY`), so an iPhone backup
  can't move it to another phone;
  - a current yes is a newest record with `granted: true`, for any version of the privacy statement;
  - every no deletes the answers and periods, a first no included. The no is saved before they are
  deleted, and a yes after a no deletes them first, in case that deletion failed;
  - saves run one at a time, in the order they were asked for, and a save that needs consent checks it
  inside its turn;
  - the services return the contract's errors for the failures the contract lists, and throw when the
  phone's storage fails. Error messages are in English, for developers, and name a field or a rule,
  never a value;
  - the app's code in `src/` doesn't use the console (ESLint's `no-console`), and the tests replace
  SecureStore and `expo-crypto` with stand-ins in `__mocks__/`;
  - iOS keeps Keychain entries after the app is deleted, so a reinstall would bring the data back.
  [#55](https://github.com/manolinholland02/lotties-app/issues/55) deletes them on the first start after
  an install.
- **Why:** some iOS versions refuse values above about 2048 bytes (the SecureStore docs for SDK 58). A
record is about 150 bytes, so one entry for the whole history would pass that after about 13 choices,
and every choice would rewrite the earlier proof. Refusing large values in the helper makes them fail
in the tests rather than on someone's iPhone. Decision 14 keeps health data on the phone, and a backup
would take it off; the app doesn't use Face ID, so it doesn't need the permission text. Only version 1.0
of the privacy statement exists. Saving the no first means a failure can't leave a yes in place after
someone withdrew, and deleting again before a later yes means a failed deletion can't bring old data
back. One save at a time means a double tap can't lose a consent record, and nothing can be saved
between a withdrawal and its deletion. Returning the contract's errors lets the backend take over
without changing the screens ([Decision 16](#decision-16-backend)), and a storage failure is as
unexpected as a network error. Without the console, health data can't end up in a log. The stand-ins
that jest-expo has for these packages keep no values, so the tests need their own.
- **Instead of:** the whole consent history in one entry; only the newest record, which can't prove
earlier choices; what the expo-native-ui skill advises, `localStorage` from `expo-sqlite` for key-value
data and SecureStore only for tokens and passwords, which leaves health data unencrypted (an encrypted
SQLite database needs a development build, so it wouldn't run in Expo Go); the default accessibility,
which lets a backup move the entries; deleting the answers and periods before saving the no; ids made
without `expo-crypto`; handling a reinstall in #13 itself.
- **Based on:** [F-004 Data consent and skipping](requirements.md#f-004);
[Decision 14](#decision-14-data-storage), [Decision 15](#decision-15-consent) and
[Decision 16](#decision-16-backend); the [API contract](api-contract.md#consent-rules); the SecureStore
docs for SDK 58; the privacy statement's "Hoe lang bewaren we je gegevens?" (How long do we keep your
data?); the answers settled with Manol in
[#13](https://github.com/manolinholland02/lotties-app/issues/13).
- **Affects:** `src/services`, `__mocks__/`, `eslint.config.js`, `app.json`, the answers, periods and
estimates services, and the consent and Privacy screens.
- **Status:** In effect
- **Revisit when:** logging is built ([Decision 14](#decision-14-data-storage)), the privacy statement
gets a new version, consent for tips is added and needs the newest record of each type
([Decision 15](#decision-15-consent)), or the backend takes over the storage
([Decision 16](#decision-16-backend)).

#### Decision 25: Onboarding answers and periods

- **Decision:** the services for the onboarding answers and the periods work as follows:
  - a period from onboarding replaces the earlier one from onboarding, and a period from logging is
  added. This is version 1.3 of the [API contract](api-contract.md#endpoints);
  - `GET /api/periods` lists the latest first day first, and of two periods with the same first day,
  the one saved last;
  - every function checks consent first, a save in its own turn
  ([Decision 24](#decision-24-storage-and-consent-details)), and only then validates the input;
  - "today" for the period rules is the phone's local day, which the service works out itself, so
  `postPeriod` keeps the contract's shape;
  - `putOnboarding` replaces the answers saved before, with `completedAt` the time of saving in UTC;
  - only the fields the contract names are saved;
  - expected outcomes are returned, as Decision 24 says, rather than thrown as the expo-data-fetching
  skill advises;
  - Jest runs `jest.setup.ts` before every test file. It swaps in the in-memory SecureStore, empties it
  before each test, and fails any test that writes to the console.
- **Why:** #36 saves the period as soon as the user taps "Verder" (Continue). Going back from question 1
to correct the dates, or a double tap, would otherwise save a second period. Always adding would keep
the mistaken period, and a correction to an earlier date would leave it the newest, so the estimates
would be wrong; the GDPR also asks for health data to be accurate (article 5(1)(d)). The newest period
is the one that started last, which stays true once logging lets someone add an older period. With
consent checked first, invalid input without consent still gets `CONSENT_REQUIRED`, as #14 asks. The
phone's local day is the user's today, and the contract's POST has no date. TypeScript's types are gone
when the app runs, so copying the named fields keeps anything else out of storage. "No consent" and "no
answers yet" are normal states of the app, and a returned error lets TypeScript make every screen
handle them. One setup file gives every test file, screens included, the same storage and the same
console check, without repeating them.
- **Instead of:** always adding a period, with the newest being the latest first day or the one saved
last; a `today` parameter on `postPeriod`; validating before checking consent; saving the input as it
comes; throwing typed errors, as the expo-data-fetching skill advises; the storage setup and the console
check in each test file.
- **Based on:** [F-004 Data consent and skipping](requirements.md#f-004);
[Decision 6](#decision-6-skipping), [Decision 8](#decision-8-ongoing-period),
[Decision 23](#decision-23-calendar-method-details) and
[Decision 24](#decision-24-storage-and-consent-details); the [API contract](api-contract.md#endpoints);
the acceptance criteria of #36; GDPR article 5(1)(d); the answers settled with Manol in
[#14](https://github.com/manolinholland02/lotties-app/issues/14).
- **Affects:** `src/services`, `jest.setup.ts` and every test file, the API contract, the estimates
service, and the question and last period screens.
- **Status:** In effect
- **Revisit when:** logging is built, with periods from logging, editing and deleting a period, and a
list that outgrows one entry ([Decision 14](#decision-14-data-storage)).

#### Decision 16: Backend

- **Decision:** the app builds against its own [API contract](api-contract.md) until the existing
backend's specs are available. All data goes through `src/services`, which stores it on the phone for
now.
- **Why:** a backend for Lotties exists: last year's backend group built six services, with Keycloak for
login. Its documentation is offline, so the app cannot be built against it yet. The course asks for a
system that "ties in with existing systems", so the aim is to connect to it, and the service layer
makes that possible later without changing the screens.
- **Instead of:** waiting for the backend, which would block the MVP, or building a new backend, which
would duplicate the existing one.
- **Based on:** the competence described in the study guide; the [API contract](api-contract.md#status).
- **Affects:** `src/services` and the API contract.
- **Status:** In effect
- **Revisit when:** the backend lecturer shares the services' specs. Needed: the OpenAPI files or the
backend repository; whether the services and Keycloak can run again; which onboarding answers the
prediction service uses, and in what format; and the app's redirect address added to Keycloak.

### Testing: how we test

#### Decision 17: Testing

- **Decision:**
  - unit tests (Jest) cover all logic in `src/domain`, including the edge cases: today, tomorrow,
  exactly seven days ahead, a last period more than 28 days ago, a period that is still going on, and
  skipped answers;
  - component tests (React Native Testing Library) cover each screen's main behaviour, finding elements
  by role and label, the way a user does;
  - CI runs all tests on every pull request and every push to `main`, and a pull request cannot merge
  while they fail;
  - end-to-end tests follow, covering at least the consent-first onboarding, with Playwright on the web
  build in CI or Maestro on Android.
- **Why:** the rubric asks for tests that run automatically after commits to a specified branch, and
prefers both unit and end-to-end tests. Many fast unit tests, fewer component tests and a few
end-to-end tests follow the testing pyramid. Finding elements by role also checks
accessibility: if a test cannot find a button, a screen reader cannot either.
- **Instead of:** only end-to-end tests or manual checks, which are slower, less reliable and not run on
every change.
- **Based on:** the rubric's testing criterion; the study guide (regression, integration and system
tests).
- **Affects:** `__tests__/` and `.github/workflows/ci.yml`.
- **Status:** In effect
- **Revisit when:** the first end-to-end test is added, which settles Playwright or Maestro.

#### Decision 21: Tests in Dutch time

- **Decision:** every Jest test (the unit and component tests) runs in Dutch time (`Europe/Amsterdam`).
Jest's `globalSetup` file, `jest.globalSetup.js`, runs in Jest's main process and sets the time zone once,
before Jest starts any test file, unless the `TZ` environment variable is already set (for example
`TZ=UTC npm test`). Test files never set the time zone themselves.
- **Why:** the app counts in the user's local calendar days, and its users are in the Netherlands, where
the clocks change on the last Sunday of March and of October. Date code can go wrong around those
nights, and a test only catches such a mistake in a time zone with clock changes. CI runs in UTC, which
has none. Setting the zone inside a test file has no effect, because Jest gives each test file its own
copy of `process.env`. So the clock-change test added in
[#49](https://github.com/manolinholland02/lotties-app/pull/49) could never fail in CI: with the day
counting broken on purpose, it still passed under `TZ=UTC`
([#50](https://github.com/manolinholland02/lotties-app/issues/50)).
- **Instead of:** setting the zone inside test files or in Jest's `setupFiles`, which run inside each test
file's sandbox and have no effect; or `TZ=Europe/Amsterdam` in the `test` script, which a plain
`npx jest` or an editor's test runner skips, and which Windows' `cmd.exe` can't run.
- **Based on:** the finding in [#50](https://github.com/manolinholland02/lotties-app/issues/50);
[Decision 5](#decision-5-dates) and [Decision 17](#decision-17-testing).
- **Affects:** the Jest configuration in `package.json`, `jest.globalSetup.js`, and every test of dates
or times.
- **Status:** In effect
- **Revisit when:** the first end-to-end test is added. Playwright and Maestro don't run through Jest and
need their own time zone setting.

### Development process: how we work

#### Decision 18: Repository rules

- **Decision:** the repository is set up as described under
[Enforced automatically](#enforced-automatically), with two choices for a one-person team:
  - no required approvals: every pull request is self-reviewed against the checklist in the pull request
  template;
  - Dependabot alerts are on, but its automatic update pull requests are off; vulnerable packages are
  fixed with `npx expo install --fix`.

  Pull request titles follow Conventional Commits (`feat:`, `fix:`, `test:`, `docs:`, `ci:`,
  `refactor:`, `chore:`) and become the commit message on `main`.
- **Why:** GitHub does not let you approve your own pull request, so a required approval would block
every merge. Dependabot does not know which versions Expo SDK 58 supports and can move a package past
them. Squash merges with clear titles keep the history of `main` readable.
- **Instead of:** required approvals, and Dependabot's automatic update pull requests.
- **Based on:** the rubric's development process criterion; the package versions the Expo SDK
supports.
- **Affects:** the GitHub repository settings and the pull request template.
- **Status:** In effect

#### Decision 19: AI agent

- **Decision:**
  - Claude Code follows the project rules in `AGENTS.md`: commands, workflow, design, data, security and
  test rules, and a "never" list.
  - `.claude/settings.json` lets it run lint, the type check and tests on its own. Installing packages,
  pushing and merging always ask first, and `.env` files cannot be read.
  - It posts a plan on the issue before building. When a task involves a choice that is not recorded in
  this document, it proposes a new decision in that plan.
  - Every correction becomes a rule in `AGENTS.md`, added in the same pull request.
  - Review stays with the developer: Manol reviews every pull request himself, never an AI.
- **Why:** AI writes the code; the developer is accountable for it. The agent works with the developer's
own permissions, so written rules, tests and these limits decide the quality and safety of what it
builds. At the assessment, every line must be explainable.
- **Instead of:** letting the agent run everything without asking, or letting an AI do the review.
- **Based on:** the `AGENTS.md` that comes with the course starter.
- **Affects:** `AGENTS.md` and `.claude/settings.json`.
- **Status:** In effect

#### Decision 20: Feedback

- **Decision:** feedback comes from the teacher; the client is not involved in this retake. New work is
shown at the course's review moments, at least every other week. The teacher gives each item one
verdict: approved, or needs refinement with a short note. Items that need refinement become issues on
the board and are shown again once done. Until the teacher responds, an item is awaiting feedback.
Every review is recorded under [Feedback](#feedback).
- **Why:** the rubric asks that teachers and clients get the chance to give feedback on new work at
least every other week. A single verdict per item keeps the review short enough for a teacher to do,
and every outcome leads to a visible next step.
- **Instead of:** a detailed review of every requirement and decision, which is more than a teacher can
follow, or promising client feedback that cannot happen.
- **Based on:** the rubric's development process criterion; the review weeks in the study guide.
- **Affects:** the board and the Feedback section.
- **Status:** In effect

## Feedback

Feedback from the teacher on new work ([Decision 20](#decision-20-feedback)). Each item gets one
verdict: **Approved**, **Needs refinement** or **Awaiting feedback**.

| Date | Shown | Verdict | Note | Follow-up |
|---|---|---|---|---|
| — | — | Awaiting feedback | No feedback received yet. | — |
