<!-- Title: Conventional Commits, for example "feat: add consent screen". -->

## What and why

<!-- What this pull request changes and why, in a few sentences. When you quote a Dutch text, add the
English translation in parentheses, for example "Toestemming geven" (Give consent). -->

Closes #

## How it was tested

<!-- The tests you added or changed, and what you tried by hand: on which phone, and which unhappy paths. -->

## Screenshots

<!-- For screen changes: a screenshot from the phone. Delete this section otherwise. -->

## Checklist

<!-- Tick an item only when it is done, or when it does not apply. -->

**It works**

- [ ] `npm run lint`, `npm run typecheck` and `npm test` pass
- [ ] Tried on a real phone in Expo Go (Manol, before merging)
- [ ] The unhappy paths work too: empty input, no or slow network, a long text, a large font, a small screen

**Tests**

- [ ] The issue's acceptance criteria are met and covered by tests
- [ ] The tests check real behaviour: no loosened assertions, no mocks of the code under test

**Security and privacy**

- [ ] No secrets, tokens or keys in the code, the config, `EXPO_PUBLIC_` variables or git
- [ ] Health data and tokens go only through `src/services` into SecureStore, after the consent check, and are never logged
- [ ] Every `package.json` change is checked: each new package was approved, really exists, fits the Expo SDK and was added with `npx expo install`

**Accessibility**

- [ ] Every control has a role, an accessible name, a `testID` and a touch area of at least 44 × 44 points
- [ ] Text contrast is at least 4.5:1, large text still fits, and no meaning depends on colour alone

**Fits the project and the design**

- [ ] The code is in the right folders and reuses `src/components`, `src/theme` and `src/i18n`
- [ ] It follows the API contract, including its validation rules
- [ ] No duplicate code, needless re-renders, outdated Expo patterns or files that should be split up
- [ ] Next to the Figma frames in the issue, spacing, colours and states match, except where a decision says otherwise (such as the dates in Decision 5)

**Rules and process**

- [ ] Licences, terms of use and GDPR are respected, and new icons, fonts or images are credited
- [ ] Any new choice is recorded in `docs/development-process.md`, and any correction from the review is added to `AGENTS.md` as a rule
- [ ] Small enough to review in 10 minutes, and Manol can explain every line (before merging)
