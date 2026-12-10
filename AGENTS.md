This is an Expo/React Native mobile application. Prioritize mobile-first patterns, performance, and cross-platform compatibility.

## Expo has changed — do not trust your training data

Expo ships breaking changes every SDK release. APIs you remember are likely renamed, moved, or removed. Before writing any code that touches an Expo, EAS, or React Native API:

1. Read the major version of the `expo` package in `package.json`.
2. Fetch the matching versioned docs: `https://docs.expo.dev/versions/v<major>.0.0/`
3. For anything else, fetch https://docs.expo.dev/llms.txt — an index of all Expo docs with corrections to common LLM misconceptions. Follow its links to the specific page you need; never answer from memory.

## Commands

Use `bunx` instead of `npx` if the project uses bun (`bun.lock` present).

```bash
npx expo install <package>  # ALWAYS use instead of npm/yarn/pnpm/bun add — resolves SDK-compatible versions
npx expo start              # start the dev server
npx expo lint               # lint
npx tsc --noEmit            # typecheck
npx expo-doctor             # diagnose dependency and config issues
npx expo install --fix      # fix incompatible package versions
```

Run lint and typecheck before declaring any task done.

## Navigation & Routing

- Use **Expo Router** for all navigation. Routes live in `src/app/` — every file there is a screen, `_layout.tsx` files define navigators. Keep non-route code (components, hooks, utils) outside `src/app/`.
- Import `Link`, `router`, and `useLocalSearchParams` from `expo-router`.
- Docs: https://docs.expo.dev/router/introduction.md

## Building with EAS

Use EAS to build, sign, and submit the app in the cloud (`eas build`, `eas submit`) and to ship over-the-air updates (`eas update`) — no local Xcode or Android Studio required. Run EAS CLI as `bunx eas-cli <command>` in Bun projects, or `npx eas-cli@latest <command>` otherwise; substitute that for bare `eas` in docs examples.
Docs: https://docs.expo.dev/eas/index.md

## Rules

- If `ios/` and `android/` directories do not exist, they are generated (Continuous Native Generation). Never create or edit them by hand — configure native behavior in `app.json` and config plugins.
- Expo Go only includes its bundled native modules. After adding a library with native code, the app needs a development build: `npx expo run:ios|android` locally, or `eas build --profile development`.
- Prefer recommended Expo modules over third-party libraries, and check your available skills before adding dependencies. Docs: https://docs.expo.dev/versions/latest/index.md

---

# Project: Lotties

A cycle-tracking app for Lotties (Underwear Innovations B.V.), built by a one-person team for Inholland's
ADD minor. Everything users see is in Dutch. Code, comments, commits, issues and pull requests are in
English. When you quote a Dutch text in them, add the English translation in parentheses, for example
"Toestemming geven" (Give consent).

## Before you start a task

1. Read the issue: what to build, its acceptance criteria, and the requirements, decisions, API contract
   sections and Figma frames it links to.
2. Read the decision index at the top of [`docs/development-process.md`](docs/development-process.md):
   one line per recorded decision.
3. Read the full text of everything the issue links to in [`docs/requirements.md`](docs/requirements.md),
   `docs/development-process.md` and [`docs/api-contract.md`](docs/api-contract.md). Open other
   decisions only when the index shows they apply to the task.

If the issue and these documents leave a question open, or disagree with each other, say so in your plan
instead of guessing.

## Folder structure

The app lives at the repository root ([Decision 12](docs/development-process.md#decision-12-app-layers)).

```
src/app/          Expo Router routes only: thin files that render a screen and handle navigation
src/screens/      one component per screen; data and callbacks come in through props, no router calls
src/components/   reusable UI: one component per Figma component, with the Figma name
src/services/     the API contract: one async function per endpoint; for now the data is kept in SecureStore
src/domain/       pure logic without React: estimates, date wording, validation
src/i18n/         nl.ts with every text users see, and the t() helper
src/theme/        design tokens from Figma: colours, typography, spacing
__tests__/        Jest and React Native Testing Library tests
__mocks__/        stand-ins Jest uses for native packages, such as an in-memory SecureStore
docs/             development-process.md, requirements.md, api-contract.md
```

## Project commands

```bash
npm run lint         # ESLint with the Expo config
npm run typecheck    # generates the route types (expo customize tsconfig.json), then tsc --noEmit
npm test             # Jest + React Native Testing Library
npx expo start       # run the app on the phone in Expo Go
```

## How we work

1. Every change starts from a GitHub issue. Work on a branch from an up-to-date `main`, named
   `feature/<issue>-<short-name>` or `bugfix/<issue>-<short-name>`.
2. Before writing code, post your plan as a comment on the issue (`gh issue comment <number>`): what you
   will change, which decisions it follows and how you will test it. Then wait for Manol's "go".
3. If the task needs a choice that no decision records, or would change one, propose a new decision in
   the plan: the choice, why, and what you considered instead. Once Manol approves it, add it to
   `docs/development-process.md` in the same pull request: a section in the format of the others, a row
   in the index and, if it replaces a decision, that decision's status changed to replaced.
4. Keep each change small enough to review in 10 minutes. If it is bigger, propose splitting the issue.
5. Open a pull request with a title in the Conventional Commits format (`feat:`, `fix:`, `test:`, `docs:`,
   `ci:`, `refactor:`, `chore:`), `Closes #<number>` in the description, and the pull request template
   filled in.
6. Manol reviews every pull request and merges it himself. When he corrects something, add the
   correction to this file as a rule, in the same pull request.

A task is done when `npm run lint`, `npm run typecheck` and `npm test` pass, the acceptance criteria are
covered by tests, and the pull request template is filled in. Manol then checks the change on his phone
before merging.

## Design

- Figma: https://www.figma.com/design/S4MGs55TP5ueydPZy7Aa4D/-LOCAL--Underwear-Innovations-B.V.
  Screens are on the page "Design"; components, variables and text styles are on "Components". Read the
  frames an issue lists through the Figma MCP server before building them.
- Where the design and the requirements disagree, the requirement wins
  ([Decision 4](docs/development-process.md#decision-4-requirements-over-design)).
- The MVP screens and their frames ([Decision 1](docs/development-process.md#decision-1-mvp-scope)):

| Screen | Figma frames (node id) | Differences in the MVP |
|---|---|---|
| Welcome | Welcome (41:72) | "Begin nu" (Start now) leads straight to consent, not to sign-up ([Decision 2](docs/development-process.md#decision-2-accounts)) |
| Consent | Onboarding - Consent (1034:10708) | — |
| Privacy statement | Onboarding - Privacy statement (1034:10632) | — |
| Intro | Onboarding intro (59:116); with large text: Onboarding intro – Large text (1082:10946) | The new skip text ([Decision 6](docs/development-process.md#decision-6-skipping)) |
| Last period | Empty (201:2429, 201:2604), Start picked (201:2825, 201:3103), Range picked (201:2956, 201:3225) | — |
| Questions | Q1 (75:204, 121:693), Q2 (155:2225, 155:2261), Q3 (907:836, 907:877), Q4 (121:734), Q5 (121:1127) | — |
| Onboarding complete | Onboarding complete (201:3368) | — |
| Home | Not fertile (297:2251), Fertile (404:5181), In period (423:4279), No estimates (1034:11030) | No name in the greeting; no Logs or Toevoegen (Add) cards |
| Profile | Profile (423:6764) | No name and no settings rows: only the Privacy and Over Lotties (About Lotties) links |
| Privacy | Privacy (1077:10921) | No tips switch |
| Over Lotties (About Lotties) | Over Lotties (1069:10899) | — |
| Bottom navigation | The "Bottom navigation" component | Only Home and Profiel (Profile) |

## Rules for screens

- Colours, fonts and spacing come only from `src/theme`, and text only through `t()` from `src/i18n`
  ([Decision 9](docs/development-process.md#decision-9-language),
  [Decision 13](docs/development-process.md#decision-13-design-system)).
- Build each Figma component once in `src/components`, with its Figma name, and reuse it on every screen.
- Build every screen inside `ScreenTemplate`, which handles the safe areas, the scrolling and the
  background ([Decision 27](docs/development-process.md#decision-27-screen-template-and-header)).
- Every interactive element gets a `role`, an accessible name (its visible text or `aria-label`) and a
  `testID` ([Decision 10](docs/development-process.md#decision-10-accessibility)).
- Touch targets are at least 44 × 44 points. Small controls, such as text links, get a larger touch area
  through `hitSlop` from `useTouchArea`, without changing how they look.
- A `TextLink` is a "link" when it opens another page or website, and a "button" when it does something
  on the screen ([Decision 28](docs/development-process.md#decision-28-button-and-text-link)).
- Text contrast is at least 4.5:1, and meaning is never carried by colour alone.
- Text follows the phone's text size: never turn font scaling off or fix a text size, and let layouts
  grow with the text.
- No animations in the MVP.
- Dates come only from the date wording in `src/domain`
  ([Decision 5](docs/development-process.md#decision-5-dates)). Never show "over X dagen" (in X days),
  never shrink or cut off a date, and make sure screen readers always hear the full words.
- Screens get data and callbacks through props, so tests can render them without the router.

## Rules for data and security

- Health data (consent, answers, periods and, later, logs) only goes through `src/services` and is stored
  with `expo-secure-store` ([Decision 14](docs/development-process.md#decision-14-data-storage)).
- Every health-data function checks consent first and returns `CONSENT_REQUIRED` without it.
- Every consent choice is saved as a new record with the privacy statement's version, and withdrawing
  consent deletes the answers and periods straight away
  ([Decision 15](docs/development-process.md#decision-15-consent)).
- Input is validated with the rules in `docs/api-contract.md`.
- Health data is never written to `console.log`.

## Rules for tests

- Every function in `src/domain` has unit tests, including the edge cases: today, tomorrow, exactly
  7 days ahead, a last period more than 28 days ago, a period that is still going on, and skipped answers
  ([Decision 17](docs/development-process.md#decision-17-testing)).
- Every screen has at least one component test of its main behaviour, finding elements by role or label
  the way a user would.
- Tests check real behaviour. Never loosen an assertion or mock the code under test to make a test pass.
- `jest.setup.ts` gives every test an empty in-memory SecureStore, and fails any test that writes to the
  console ([Decision 25](docs/development-process.md#decision-25-onboarding-answers-and-periods)).

## Never

- Never commit or push to `main`, and never merge a pull request.
- Never add a package without asking first; when allowed, add it with `npx expo install` only.
- Never put secrets, tokens or API keys in code, config or `EXPO_PUBLIC_` variables, and never read
  `.env` files.
- Never store health data or tokens in AsyncStorage.
- Never hard-code text users see, or colours.
- Never fake data or screens: no hard-coded estimates, no screens that only look right.
- Never build outside the MVP scope ([Decision 1](docs/development-process.md#decision-1-mvp-scope))
  unless the issue asks for it.
- Never change `docs/requirements.md` unless the issue asks for it.
- Never work around a licence, terms of use or GDPR question silently: raise it in your plan.
- Never add a `CLAUDE.md` or `CLAUDE.local.md`: Claude Code would read it instead of this file.
- Never silence the checks with `eslint-disable`, `@ts-ignore` or `any` without asking.
- Never weaken or delete a failing test to make it pass.
