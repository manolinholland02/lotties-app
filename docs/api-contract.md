# API contract

Version 1.4 · 2026-12-10 (1.4: `GET /api/estimates` lists its `400 VALIDATION_FAILED`, and the
estimates use the newest period with an `endDate`, following
[Decision 26](development-process.md#decision-26-estimates-service); 1.3: a period from onboarding
replaces the earlier one from onboarding, and
`GET /api/periods` sorts by `startDate`, following
[Decision 25](development-process.md#decision-25-onboarding-answers-and-periods); 1.2: `Estimate` says
whether the current cycle's start was calculated, following
[Decision 23](development-process.md#decision-23-calendar-method-details); 1.1: the longest period now
follows [Decision 8](development-process.md#decision-8-ongoing-period): `endDate` at most 14 days after
`startDate`)

How the Lotties app exchanges data with its backend. The app builds against this file now, with its data
stored on the phone. Once the existing backend's specs are available, this file is aligned with them
(see [Status](#status)).

- **MVP endpoints** are implemented on the phone for now
([Decision 16](development-process.md#decision-16-backend)): same functions, types and error codes, with the
data stored in SecureStore ([Decision 14](development-process.md#decision-14-data-storage)).
- **Later endpoints** describe what the app will need from the backend. The app does not call them yet.

## Status

**Not yet aligned with the backend.** This contract was written for the app from the requirements list
and the Figma design. A Lotties backend already exists: in the 2025–2026 edition of this project, a
backend group built it as six services, with Keycloak for login (see [Existing backend](#existing-backend)).
For this retake, that group shared the addresses of the services' documentation and the login settings.
The aim is to connect the app to this backend.

On 23 November 2026 the documentation pages returned "Application is not available", so this contract
has not been checked against the backend yet. Until it can be:

- Paths, field names and error formats in this file are provisional.
- The app reaches data only through `src/services`. Aligning with the backend later changes that layer
and this file, not the screens.

Next step: get the specs from the backend lecturer, who hosted the services on the university's
OpenShift platform. This is tracked on the project board.

## Existing backend

### Services

Six services under `https://api-lottiesperiod.apps.inholland-minor.openshift.eu/v1/<service>`, each with
its documentation at `/v1/<service>/docs`. Which data each one holds is assumed from its name:

| Service | Data in this contract |
|---|---|
| `user` | Account (`/api/me`) and consent (`/api/consent`) |
| `cycle` | Periods (`/api/periods`) |
| `diary` | Daily logs (`/api/logs`) |
| `prediction` | Estimates (`/api/estimates`) |
| `calendar` | The calendar view, built from periods, logs and estimates |
| `content` | Articles from the Lotties website (`/api/articles`) |

Whether the onboarding answers (`/api/onboarding`) belong to `user` or `cycle` is unclear.

### Authentication

| Setting | Value |
|---|---|
| Keycloak server | `https://keycloak-lottiesperiod.apps.inholland-minor.openshift.eu` |
| Realm | `lottiesperiod` |
| Client ID | `lottiesperiod_frontend` |

These are public settings, not secrets. A client for keycloak-js, like one for a phone app, is a public
client: it has no client secret.

- Login, registration, password reset and logout happen on Keycloak's own pages, using OpenID Connect
with PKCE. The app never handles passwords. Apple and Google sign-in, if offered, are set up in Keycloak.
- The app sends Keycloak's access token with every request, and the backend checks it with Keycloak.
- The settings were shared for a web app (Vite and keycloak-js). The phone app uses an OpenID Connect
library for React Native instead, and its redirect URI (where Keycloak returns after login) must be
added to the Keycloak client.

## Conventions

- Base path `/api` for now; the backend uses `/v1/<service>` (see [Status](#status)). Requests and
responses are JSON with camelCase field names.
- `IsoDate` is a calendar day, `"2026-11-24"`: the user's local day, without a time.
`IsoTimestamp` is ISO 8601 in UTC, `"2026-11-24T13:05:00Z"`. IDs are UUID strings.
- Options are sent as stable English keys such as `"cramps"`. The Dutch texts live in the app's
translation file ([Decision 9](development-process.md#decision-9-language)), so the exact
[F-021](requirements.md#f-021) and [F-022](requirements.md#f-022) wording is defined in one place.
- **Later, with accounts:** every endpoint needs the Keycloak access token in
`Authorization: Bearer <token>`. The app keeps its tokens in SecureStore. The MVP has one local user
and no token ([Decision 2](development-process.md#decision-2-accounts)).
- Errors always look like `{ "error": { "code": "CONSENT_REQUIRED", "message": "…" } }`:

| HTTP | Code | When |
|---|---|---|
| 400 | `VALIDATION_FAILED` | The input breaks one of the validation rules below |
| 401 | `UNAUTHENTICATED` | Missing or expired token (later) |
| 403 | `CONSENT_REQUIRED` | Health data is requested without granted consent |
| 404 | `NOT_FOUND` | The resource does not exist |
| 404 | `NO_PERIOD_DATA` | Estimates are requested before any period was entered |

## Data model

```mermaid
erDiagram
    USER ||--o{ CONSENT_RECORD : decides
    USER ||--o| ONBOARDING_ANSWERS : answers
    USER ||--o{ PERIOD : records
    USER ||--o{ DAILY_LOG : logs

    USER {
        uuid id PK "Keycloak user id"
        string name
        string email UK
        string locale "nl or en"
        timestamp createdAt
    }
    CONSENT_RECORD {
        uuid id PK
        uuid userId FK
        string type "health_data"
        boolean granted
        string policyVersion "privacy statement version shown"
        timestamp decidedAt
    }
    ONBOARDING_ANSWERS {
        uuid userId PK, FK
        string cycleRegularity "Q1, null when skipped"
        string hormonalContraception "Q2"
        string usualFlow "Q3"
        string[] usualComplaints "Q4"
        string[] conditions "Q5"
        timestamp completedAt
    }
    PERIOD {
        uuid id PK
        uuid userId FK
        date startDate
        date endDate "future = expected end"
        string source "onboarding or log"
    }
    DAILY_LOG {
        uuid id PK
        uuid userId FK
        date date UK "one per user per day"
        string[] moods "F-022 keys"
        string moodOther
        string[] symptoms "F-021 keys"
        string symptomOther
        string breakthroughBleeding
        string flow
        boolean ovulation
        boolean periodDay
        string food
    }
```

- **Estimates are calculated, never stored.** For now the app calculates them from the newest `PERIOD`
with an `endDate`; later the backend's `prediction` service calculates them, also using the onboarding
answers ([Decision 3](development-process.md#decision-3-estimates)).
- **The MVP uses** `CONSENT_RECORD`**,** `ONBOARDING_ANSWERS` **and** `PERIOD`, with a single local user.
`USER` and `DAILY_LOG` arrive with accounts and logging.

## MVP

### Types

```ts
type IsoDate = string;      // "2026-11-24"
type IsoTimestamp = string; // "2026-11-24T13:05:00Z"

// Consent, F-004
type ConsentRecord = {
  id: string;
  type: 'health_data';
  granted: boolean;
  policyVersion: string; // version of the privacy statement the user saw, e.g. "1.0"
  decidedAt: IsoTimestamp;
};
type ConsentInput = Pick<ConsentRecord, 'type' | 'granted' | 'policyVersion'>;

// Onboarding answers, Q1–Q5. null = skipped (Decision 6). Q4 and Q5 allow several answers (Decision 7).
type CycleRegularity = 'regular' | 'irregular' | 'unsure';
type HormonalContraception = 'yes' | 'no' | 'unsure';
type UsualFlow = 'light' | 'medium' | 'heavy' | 'varies';
type UsualComplaint =
  | 'cramps' | 'bloating' | 'headache' | 'acne' | 'backache'
  | 'tenderBreasts' | 'moodSwings' | 'fatigue' | 'appetiteChange' | 'none';
type Condition =
  | 'pcos' | 'endometriosis' | 'fibroids' | 'thyroid' | 'pmdd' | 'other' | 'none';

type OnboardingAnswers = {
  cycleRegularity: CycleRegularity | null;
  hormonalContraception: HormonalContraception | null;
  usualFlow: UsualFlow | null;
  usualComplaints: UsualComplaint[] | null;
  conditions: Condition[] | null;
  completedAt: IsoTimestamp;
};
type OnboardingAnswersInput = Omit<OnboardingAnswers, 'completedAt'>;

// Periods
type Period = {
  id: string;
  startDate: IsoDate;
  endDate: IsoDate | null; // a future date is the expected end of a period still going on (Decision 8);
                           // null means the end is unknown, only possible once logging exists
  source: 'onboarding' | 'log';
};
type PeriodInput = Omit<Period, 'id'>;

// Estimates: calculated per Decision 3, never stored
type CyclePhase = 'menstruation' | 'follicular' | 'fertile' | 'ovulation' | 'luteal';
type Estimate = {
  asOf: IsoDate;                    // the day the estimate is for
  cycleDay: number;                 // 1 = first day of the current cycle
  phase: CyclePhase;
  cycleLength: number;              // 28 in the MVP
  periodLength: number;             // from the newest period
  cycleStartIsCalculated: boolean;  // false: the current cycle began with the period the user entered;
                                    // true: the app calculated when it began (Decision 23)
  currentPeriodEnd: IsoDate | null; // set only while menstruating
  nextPeriodStart: IsoDate;
  nextPeriodEnd: IsoDate;
  nextOvulation: IsoDate;           // first ovulation on or after asOf
  fertileWindowStart: IsoDate;      // fertile window around nextOvulation
  fertileWindowEnd: IsoDate;        // equals nextOvulation
};
```

### Endpoints

```
GET  /api/consent                  → 200 ConsentRecord | 404 NOT_FOUND
PUT  /api/consent                  ← ConsentInput
                                   → 200 ConsentRecord | 400 VALIDATION_FAILED

GET  /api/onboarding               → 200 OnboardingAnswers | 403 CONSENT_REQUIRED | 404 NOT_FOUND
PUT  /api/onboarding               ← OnboardingAnswersInput
                                   → 200 OnboardingAnswers | 400 VALIDATION_FAILED | 403 CONSENT_REQUIRED

GET  /api/periods                  → 200 Period[] (newest first) | 403 CONSENT_REQUIRED
POST /api/periods                  ← PeriodInput
                                   → 201 Period | 400 VALIDATION_FAILED | 403 CONSENT_REQUIRED

GET  /api/estimates?date=IsoDate   → 200 Estimate | 400 VALIDATION_FAILED | 403 CONSENT_REQUIRED
                                   | 404 NO_PERIOD_DATA
```

`date` is required on `/api/estimates`: it is the user's local today, which a server cannot know
from its own clock.

`POST /api/periods` adds a period, but a period from onboarding (`source: "onboarding"`) replaces the
earlier one from onboarding: the onboarding asks for one last period, so correcting its dates, or
saving it twice, still leaves one. `GET /api/periods` lists the latest `startDate` first, and of two
periods with the same `startDate`, the one saved last.

### How Home uses the estimate response

| Response | Home shows |
|---|---|
| `200 Estimate` | The estimates: circle, week strip, Cyclusdag (Cycle day) and Ovulatie (Ovulation) cards |
| `403 CONSENT_REQUIRED` | "Onbekend" (Unknown) with the "Toestemming geven" (Give consent) card ([Decision 15](development-process.md#decision-15-consent)) |
| `404 NO_PERIOD_DATA` | "Onbekend" (Unknown) with a button to enter the last period ([Decision 6](development-process.md#decision-6-skipping)) |

### Consent rules

- Every `PUT /api/consent` adds a new record, and `GET` returns the newest one. The history proves when
consent was given and for which version of the privacy statement (GDPR article 7; see
[Decision 15](development-process.md#decision-15-consent)).
- Onboarding answers, periods, estimates and logs need the newest record to have `granted: true`.
Otherwise they return `403 CONSENT_REQUIRED`.
- Withdrawing consent (`granted: false` after `true`) deletes the onboarding answers, periods and logs
straight away (the privacy statement promises within 30 days).

### Validation rules (`400 VALIDATION_FAILED`)

- **Consent:** `policyVersion` is not empty.
- **Onboarding:** every answer is one of its listed keys, or `null` when skipped. `usualComplaints` and
`conditions` are each `null` or a non-empty list without duplicates, and `none` cannot be combined
with other options in the same list ([Decision 7](development-process.md#decision-7-multi-choice-questions)).
- **Periods:** `startDate` is not in the future, `endDate` is on or after `startDate`, and `endDate` is
at most 14 days after `startDate` (15 days in all). So `endDate` can only be in the future while that period is still going on, as
its expected end ([Decision 8](development-process.md#decision-8-ongoing-period)). A period from onboarding always has an `endDate`.
- **Estimates:** `date` is a valid `IsoDate`.

## Later

### Endpoints

Login, registration, password reset and logout have no endpoints here: Keycloak handles them (see
[Authentication](#authentication)).

```
GET    /api/me                                                  → 200 User
GET    /api/me/export                                           → 200 all of the user's data (GDPR article 20)
DELETE /api/me                                                  → 204 account (in Keycloak too) and all data deleted (GDPR article 17)

GET    /api/logs?from=IsoDate&to=IsoDate                        → 200 DailyLog[] | 403
PUT    /api/logs/:date             ← DailyLogInput              → 200 DailyLog | 400 | 403
DELETE /api/logs/:date                                          → 204 | 403 | 404

PATCH  /api/periods/:id            ← Partial<PeriodInput>       → 200 Period | 400 | 403 | 404
DELETE /api/periods/:id                                         → 204 | 403 | 404

GET    /api/stats/cycles?limit=12                               → 200 CycleStats | 403      (F-009)
GET    /api/articles                                            → 200 Article[]             (F-010, Lotties website feed)
GET    /api/export/cycles.pdf                                   → 200 application/pdf | 403 (F-011)
GET    /api/recommendations                                     → 200 ProductRecommendation[] | 403 (F-012)
```

Notifications ([F-005](requirements.md#f-005)) need no endpoint: reminders are scheduled on the phone from
the estimates.

### Types

```ts
type User = { id: string; name: string; email: string; locale: 'nl' | 'en'; createdAt: IsoTimestamp }; // id = Keycloak user id

// F-022, exact Dutch texts in the translation file
type MoodKey =
  | 'happy'        // Blij
  | 'calm'         // Rustig
  | 'energetic'    // Energiek
  | 'confident'    // Zelfverzekerd
  | 'irritable'    // Prikkelbaar
  | 'anxious'      // Angstig / onrustig
  | 'sad'          // Somber
  | 'lowMood'      // Neerslachtig
  | 'depressed'    // Depressief
  | 'overwhelmed'  // Overweldigd
  | 'moodSwings'   // Stemmingswisselingen
  | 'emotional'    // Emotioneel
  | 'cryingSpells' // Huilbuien
  | 'unmotivated'  // Ongemotiveerd
  | 'brainFog'     // Hersenmist
  | 'other';       // Anders, namelijk: (+ moodOther)

// F-021, exact Dutch texts in the translation file
type SymptomKey =
  | 'fine'           // Alles is oké
  | 'cramps'         // Buikkrampen
  | 'tenderBreasts'  // Gevoelige borsten
  | 'headache'       // Hoofdpijn
  | 'acne'           // Acne
  | 'backache'       // Rugpijn
  | 'fatigue'        // Vermoeidheid
  | 'hotFlashes'     // Opvliegers
  | 'nightSweats'    // Nachtelijk zweten
  | 'jointPain'      // Gewrichtspijn
  | 'cravings'       // Eetbuien / trek
  | 'insomnia'       // Slapeloosheid
  | 'abdominalPain'  // Buikpijn
  | 'vaginalItching' // Vaginale jeuk
  | 'vaginalDryness' // Vaginale droogheid
  | 'painDuringSex'  // Pijn bij seks
  | 'other';         // Anders, namelijk: (+ symptomOther)

type DailyLog = {
  date: IsoDate;
  moods: MoodKey[];
  moodOther: string | null;    // required when moods includes 'other', max 100 characters
  symptoms: SymptomKey[];
  symptomOther: string | null; // required when symptoms includes 'other', max 100 characters
  breakthroughBleeding: 'none' | 'light' | 'heavy' | null;
  flow: 'light' | 'medium' | 'heavy' | null;
  ovulation: boolean | null;
  periodDay: boolean | null;
  food: string | null;         // free text, max 500 characters
};
type DailyLogInput = Omit<DailyLog, 'date'>; // the date is in the URL

type CycleStats = {
  averageCycleLength: number | null;
  averagePeriodLength: number | null;
  cycles: { start: IsoDate; end: IsoDate; cycleLength: number; periodLength: number }[]; // last 12
};
```

`Article` and `ProductRecommendation` are defined once the backend's specs are known.

## Open points

**Backend**

- **Specs:** the services' documentation is offline, so this contract has not been checked against the
backend. Needed: their OpenAPI files or the backend repository, kept in `docs/backend/` so they cannot
disappear again.
- **Running services:** it is unclear whether the services still run. Until they do, or can be run
locally, the app keeps its data on the phone.
- **Consent records:** it is unknown whether the backend stores consent with its history, as GDPR
article 7 requires. If not, consent stays on the phone or the backend needs a change.
- **Login on the phone:** the Keycloak client was set up for a web app. The app's redirect URI must be
added to it, which needs admin access to Keycloak.
- **Prediction:** which onboarding answers the `prediction` service uses, and in what format. Until that
is known, the app calculates the estimates itself, and the answers do not change them yet
([Decision 3](development-process.md#decision-3-estimates)).

**App**

- **Under 16:** the privacy statement asks for a parent's consent, but nothing asks the user's age yet.
- **Cycle length:** onboarding does not ask for it, so the MVP assumes 28 days
([Decision 3](development-process.md#decision-3-estimates)). Logged cycles can replace that assumption later.
